# Sistema de Gestão Empresarial

Aplicação web para controlar clientes, produtos, serviços e ordens de serviço de forma simples.

## Tecnologias

- Vite
- React
- TypeScript
- Tailwind CSS
- shadcn-ui

## Desenvolvimento

### Pré-requisitos

- Node.js e npm instalados

### Instalação

```bash
npm install
```

### Ambiente de desenvolvimento

Opções:

```bash
# Vite somente
npm run dev

# Vite com túnel público Cloudflare (Quick Tunnel)
npm run dev:public:cf

# Netlify Dev (frontend + functions locais) e túnel público
npm run dev:public:cf:netlify
```

### Variáveis de ambiente

Crie um arquivo `.env.local` na raiz do projeto (use `.env.example` como base):

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `VITE_API_ROUTE_KEY` (opcional, se ativar proteção nos endpoints das Functions)

No Netlify (produção/preview), configure:
- `DATABASE_URL` (Neon)
- `API_ROUTE_KEY` (se usar header `X-API-Key`)

Não versione `.env.local` com chaves reais.

### Banco de dados (Neon)

Aplicar migrações do schema (tabelas relacionais de clientes, produtos, serviços, OS, itens e despesas):

```bash
# Use sua URL do Neon (pooler) ao rodar localmente
DATABASE_URL="postgresql://...-pooler.../neondb?sslmode=require&channel_binding=require" npm run db:migrate
```

O pipeline de PR (GitHub Actions) já suporta criar branchs no Neon.

### Testes

```bash
# Ambiente interativo
npm run test

# Execução única (CI)
npm run test:run
```

### Build de produção

```bash
npm run build
```

### Lint

```bash
npm run lint
```

## Licença

Desenvolvido por MtsFerreira


