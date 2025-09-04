param(
  [Parameter(Mandatory = $true)][string]$Domain,
  [string]$Sub = "gestaodeos"
)

Write-Host "== Cloudflare Named Tunnel Setup ==" -ForegroundColor Cyan
Write-Host "Dominio: $Domain" -ForegroundColor Cyan
Write-Host "Subdominio: $Sub" -ForegroundColor Cyan

$hostname = "$Sub.$Domain"
$repoPath = (Get-Location).Path
$cfPath = Join-Path $repoPath 'cloudflared.exe'

if (-not (Test-Path $cfPath)) {
  Write-Host "Baixando cloudflared.exe..." -ForegroundColor Yellow
  [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
  $arch = $env:PROCESSOR_ARCHITECTURE
  if ($arch -eq 'ARM64') { $url = 'https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-windows-arm64.exe' }
  else { $url = 'https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-windows-amd64.exe' }
  Invoke-WebRequest -UseBasicParsing -Uri $url -OutFile $cfPath -ErrorAction Stop
}

# 1) Login (abre o navegador e pede autenticação na sua conta Cloudflare)
Write-Host "Abrindo login do Cloudflare (uma janela do navegador será aberta)..." -ForegroundColor Yellow
& $cfPath login
if ($LASTEXITCODE -ne 0) { throw "Falha no login do cloudflared (ExitCode=$LASTEXITCODE)" }

# 2) Criar túnel nomeado
$tunnelName = "gestaodeos"
Write-Host "Criando túnel nomeado '$tunnelName'..." -ForegroundColor Yellow
$createOut = (& $cfPath tunnel create $tunnelName 2>&1) | Out-String
Write-Host $createOut

$tunnelId = $null
if ($createOut -match 'Created tunnel .*? with id ([0-9a-f-]{36})') { $tunnelId = $Matches[1] }
elseif ($createOut -match 'credentials .*?([0-9a-f-]{36})\.json') { $tunnelId = $Matches[1] }
if (-not $tunnelId) { throw "Não consegui identificar o Tunnel ID. Saída:\n$createOut" }
Write-Host "Tunnel ID: $tunnelId" -ForegroundColor Green

$credPath = Join-Path $env:USERPROFILE ".cloudflared\$tunnelId.json"
if (-not (Test-Path $credPath)) { throw "Arquivo de credenciais não encontrado em: $credPath" }

# 3) Criar rota DNS para o subdomínio desejado
Write-Host "Criando rota DNS: $hostname -> túnel '$tunnelName'..." -ForegroundColor Yellow
& $cfPath tunnel route dns $tunnelName $hostname
if ($LASTEXITCODE -ne 0) { throw "Falha ao criar rota DNS (ExitCode=$LASTEXITCODE)" }

# 4) Gerar config.yml apontando para o Vite na 5173
$cfgDir = Join-Path $repoPath ".cloudflared"
if (-not (Test-Path $cfgDir)) { New-Item -ItemType Directory -Path $cfgDir | Out-Null }
$cfgPath = Join-Path $cfgDir "config.yml"
$yaml = @"
tunnel: $tunnelName
credentials-file: "$credPath"
ingress:
  - hostname: $hostname
    service: http://127.0.0.1:5173
  - service: http_status:404
"@
$yaml | Set-Content -Path $cfgPath -Encoding UTF8
Write-Host "Config gerada em: $cfgPath" -ForegroundColor Green

Write-Host "Tudo pronto!" -ForegroundColor Green
Write-Host "1) Inicie o Vite:   npm run dev" -ForegroundColor Gray
Write-Host "2) Em outro terminal: .\\cloudflared.exe tunnel --config .\\.cloudflared\\config.yml run $tunnelName" -ForegroundColor Gray
Write-Host "URL final: https://$hostname" -ForegroundColor Cyan

