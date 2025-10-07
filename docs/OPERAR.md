# OPERAR – Portal de Serviços Araguaína

## Deploy
- **Repositório**: `araguaina-portal-django` (monorepo contendo apps `core`, `servicos`, `integracoes`, `agendamentos`, `tests`).
- **Pipeline sugerido**:
  1. CI (`main`): lint (`ruff`, `django-check`), testes unitários, Playwright headless (`tests/e2e`), relatório axe-core.
  2. Build container (`Dockerfile` com Python 3.12 + Poetry/Pip).
  3. Deploy em staging (`portal-hml.araguaina.to.gov.br`) via GitHub Actions → servidor (Kubernetes ou VM).
  4. Smoke test (`scripts/smoke.sh`) validando `/health`, `/servicos/iptu/consulta`, `/servicos/certidao-negativa`.
  5. Aprovação manual → produção (`portal.araguaina.to.gov.br`).
- **Infra mínima**: 2 pods Gunicorn (3 workers cada) + Redis opcional para cache de consultas. PostgreSQL gerenciado (RDS/Aurora ou equivalente).

## Renovação de tokens
- **PRODATA_SIG_AUTH_TOKEN / PRODATA_SIG_HMAC_SECRET**:
  - Responsável: TI/Prodata.
  - Frequência: trimestral ou quando revogado.
  - Procedimento: solicitar via chamado à Prodata; atualizar variáveis em `DJANGO_SETTINGS_MODULE` (vault/secret manager). Reiniciar serviços após atualização.
- **PRODATA_API_TOKEN**:
  - Responsável: Secretaria da Fazenda + TI.
  - Validar expiração (normalmente 6-12 meses). Registrar data no dashboard de operações.
- **WEBISS_TOKEN**:
  - Renovado pelo administrador do WebISS. Atualizar somente se integração direta estiver ativa.
- Documentar cada renovação em runbook interno: data, responsável, novo vencimento.

## Rotinas operacionais
- Monitorar dashboard (Grafana) com métricas de latência (`iptu_consulta_ms`, `certidao_emitir_ms`, `erro_taxa_lixo_total`).
- Revisar diariamente logs de erro (`ERROR` / `WARNING`). Notificações via Slack/Teams quando taxa de erro > 2% em 15 min.
- Backup de banco PostgreSQL diário + retenção 30 dias. Verificar restauração mensal (restore test).
- Atualizar documentos estáticos (VTN, códigos, planos) sempre que receber nova versão: subir arquivo para `core/static/docs/` e ajustar metadata via painel admin.
- Revisar fila de solicitações internas (ex.: desconto IPTU) semanalmente; exportar CSV para a secretaria responsável.

## Troubleshooting rápido
- **401/403 nas rotas Prodata**: verificar tokens (`/admin/system/config/`), validar horário do servidor (diferença de mais de 5min quebra HMAC). Se necessário, executar script `python manage.py check_prodata_credentials`.
- **Timeout 504**: confirmar disponibilidade `https://araguaina.prodataweb.inf.br`. Acionar Prodata. Enquanto indisponível, habilitar banner de contingência (`PortalConfig.toggle_contingencia=True`) e orientar usuários ao atendimento presencial/telefone.
- **Erro na emissão de certidão**: checar logs `certidao_emitir` para mensagem "débitos pendentes". Confirmar se serviço de emissão de DUAM está ativo; orientar contribuinte a quitar débitos.
- **Problemas com RPA**: rodar `npm install` em `fallback-rpa/` e `npx playwright test --project sig`. Atualizar credenciais robot se login mudar.
- **VLibras ou scripts de acessibilidade não carregam**: conferir bloqueio em Content-Security-Policy. Ajustar cabeçalhos no reverse proxy.

## Segurança e conformidade
- Manter `DJANGO_DEBUG=false` em produção.
- Revisar acessos administrativos trimestralmente (portal admin, servidor, banco).
- Configurar rotação automática de senhas Playwright e usuários de serviço.
- Ativar HTTPS com certificado válido (Let's Encrypt ou ICP-Brasil).
- Armazenar tokens em secret manager (AWS Secrets Manager, Azure KeyVault, Hashicorp Vault). Nunca em repositório.

## Planos de contingência
- **Indisponibilidade Prodata prolongada** (>4h): publicar aviso na home e ativar fallback RPA (processo em lote gerando PDFs a partir da UI antiga). Disponibilizar telefones e e-mail para atendimento manual.
- **Falha banco PostgreSQL**: acionar restore em standby; atualizar `DATABASE_URL` para instância secundária.
- **Ataque DDoS**: usar WAF/Cloudflare com regras para `/api/` (rate-limit por IP).
- **Perda de certificados**: manter cópia segura da identidade visual e scripts de HMAC para restaurar rápido.

## Contatos úteis
- TI Municipal: ti@araguaina.to.gov.br / (63) 3412-0000
- Secretaria da Fazenda: fazenda@araguaina.to.gov.br
- Prodata Suporte: suporte@prodata.com.br
- Desenvolvedores responsáveis: mateus@araguaina.to.gov.br / squad-portal@araguaina.to.gov.br
