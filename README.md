# OS Gestão

Sistema web para administrar clientes, serviços, produtos, prestadores, despesas e ordens de serviço em uma única interface.

O projeto combina um frontend responsivo em React com funções serverless e banco PostgreSQL, incluindo relatórios, painel operacional e rotinas de teste.

## Funcionalidades

- dashboard com indicadores da operação;
- cadastro e gerenciamento de clientes;
- catálogo de produtos e serviços;
- controle de prestadores e colaboradores;
- criação e acompanhamento de ordens de serviço;
- registro e acompanhamento de gastos;
- configurações da empresa;
- painel público de acompanhamento;
- relatórios com exportação em PDF;
- telas de login e proteção de rotas;
- migrações e saneamento do banco por scripts.

## Tecnologias

### Frontend

- React 18
- TypeScript
- Vite
- React Router
- TanStack Query
- Tailwind CSS e componentes Radix UI
- React Hook Form e Zod
- Recharts

### Backend e dados

- Netlify Functions
- Node.js
- PostgreSQL/Neon
- Supabase
- autenticação baseada em sessão/JWT

### Qualidade

- ESLint
- Vitest
- Testing Library
- Jest para funções serverless
- Playwright para testes de interface

## Executando localmente

```bash
git clone https://github.com/mmatteuus/os-gestao.git
cd os-gestao
npm install
cp .env.example .env.local
npm run dev
```

A aplicação ficará disponível no endereço informado pelo Vite.

Para executar frontend e funções Netlify localmente:

```bash
npm run dev:netlify
```

## Variáveis de ambiente

Use `.env.example` como referência. Não versione arquivos com valores reais.

Frontend:

```env
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```

Backend/Netlify:

```env
DATABASE_URL=
API_ROUTE_KEY=
ENFORCE_API_ROUTE_KEY=true
```

`DATABASE_URL` e chaves privadas devem existir somente no ambiente do servidor.

## Banco de dados

Verificar a conexão:

```bash
DATABASE_URL="postgresql://..." node scripts/check-neon.mjs
```

Aplicar migrações:

```bash
DATABASE_URL="postgresql://..." npm run db:migrate
```

## Testes e qualidade

```bash
npm run lint
npm run test:run
npm run test:functions
npm run build
```

Os testes E2E podem ser executados com a configuração presente em `playwright.config.ts`.

## Túnel público opcional

Os comandos `dev:public:cf` e `dev:public:cf:netlify` utilizam o executável `cloudflared` instalado no sistema e disponível no `PATH`. O binário não é armazenado no repositório.

## Estrutura principal

```text
src/pages/             módulos e telas da aplicação
src/components/        componentes reutilizáveis
src/integrations/      integrações do frontend
netlify/functions/     endpoints serverless
db/ e supabase/        esquema e migrações
scripts/               operações auxiliares do banco
tests/                 testes automatizados
```

---

Projeto de portfólio desenvolvido por Mateus Ferreira Lopes.
