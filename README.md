# Sistema de Gestão Empresarial

Aplicação web para controlar clientes, produtos, serviços e ordens de serviço.

## Tecnologias

- Vite + React + TypeScript
- Tailwind CSS (shadcn-ui)
- Netlify Functions (Node 20)
- Banco: Postgres (Neon)

## Desenvolvimento

### Pré‑requisitos
- Node.js e npm instalados

### Instalação
```bash
npm install
```

### Ambiente de desenvolvimento
Opções:
```bash
# Vite
npm run dev

# Vite + túnel público Cloudflare (Quick Tunnel)
npm run dev:public:cf

# Netlify Dev (frontend + functions locais) com túnel público
npm run dev:public:cf:netlify
```

### Variáveis de ambiente
Crie um arquivo `.env.local` na raiz do projeto (use `.env.example` como base):
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

No Netlify (produção/preview), configure:
- `DATABASE_URL` (Neon – use a URL com pooler)
- `API_ROUTE_KEY` (opcional; protege as rotas da API via header X-API-Key)
- `ENFORCE_API_ROUTE_KEY=true` (para exigir a chave em todas as rotas)

Observações:
- O cliente não usa mais `VITE_API_ROUTE_KEY` (removido). Chaves de rota devem viver apenas no servidor.
- Não versione `.env.local` com chaves reais.

## Autenticação (server-side)
As rotas de API podem ser protegidas via `API_ROUTE_KEY`. Para autenticação de usuários, sugere‑se um fluxo server‑side com sessão/JWT + cookies HttpOnly.

Fluxo recomendado (resumo):
- `netlify/functions/auth-login.ts` (POST): valida credenciais, emite JWT e seta cookie `session`.
- `netlify/functions/auth-logout.ts` (POST): expira o cookie de sessão.
- `netlify/functions/_session.ts`: valida cookie e expõe `user` aos handlers.

## Banco de dados (Neon)

Testar conexão (não altera dados):
```bash
DATABASE_URL="postgresql://..." node scripts/check-neon.mjs
```

Aplicar migrações (cria tabelas se não existirem):
```bash
DATABASE_URL="postgresql://...-pooler.../neondb?sslmode=require&channel_binding=require" npm run db:migrate
```

## Relatórios (PDF)
- Na tela Relatórios, o botão Exportar PDF gera um arquivo com cabeçalho, descrição e tabela de resumo via jsPDF + autoTable.

## Testes
```bash
npm run test       # ambiente interativo
npm run test:run   # execução única (CI)
```

## Build
```bash
npm run build
```

## Notas
- `netlify/functions/_auth.ts` centraliza a checagem de `API_ROUTE_KEY` e respeita `ENFORCE_API_ROUTE_KEY`.
- O link de navegação "Colaboradores" aponta para `/prestadores`.
 
_Nota de deploy_: este arquivo foi atualizado para disparar um novo build no Netlify.
