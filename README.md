# Sistema de Gestão Empresarial

Aplicação web para controlar clientes, produtos, serviços e ordens de serviço de forma simples.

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

# Netlify Dev (frontend + functions locais) e túnel público
npm run dev:public:cf:netlify
```

### Variáveis de ambiente
Crie um arquivo `.env.local` na raiz do projeto (use `.env.example` como base):
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

No Netlify (produção/preview), configure:
- `DATABASE_URL` (Neon — use a URL com pooler)
- `API_ROUTE_KEY` (opcional; protege as rotas da API via header X-API-Key)
- `ENFORCE_API_ROUTE_KEY=true` (para exigir a chave em todas as rotas quando desejar)

Observações:
- O cliente NÃO usa mais `VITE_API_ROUTE_KEY` (removido). Chaves de rota devem viver apenas no servidor.
- Não versione `.env.local` com chaves reais.

## Autenticação (server‑side)
Atualmente as rotas de API podem ser protegidas via `API_ROUTE_KEY` (servidor). Para uma autenticação robusta de usuários, recomenda‑se um fluxo server‑side baseado em sessão/JWT com cookies HttpOnly.

Proposta de fluxo (resumo):
- `netlify/functions/auth-login.ts` (POST): recebe credenciais, valida (ex.: em tabela `users`), emite JWT assinado, seta cookie `session` (HttpOnly, Secure, SameSite=Lax) e retorna 200.
- `netlify/functions/auth-logout.ts` (POST): invalida cookie (expira) e retorna 204.
- `netlify/functions/_session.ts` (helper): valida cookie, decodifica JWT e expõe `user` para handlers.
- Rotas de dados (ex.: `clients.ts`, `products.ts`): verificam usuário via `_session.ts` ou chave de rota (em ambientes privados). Para endpoints públicos (ex.: busca pública), não validam.

Benefícios:
- Nenhuma chave sensível no cliente.
- Cookies HttpOnly protegem contra XSS.
- Permite RBAC no servidor (ex.: `role` embutido no token).

Obs.: Caso prefira um serviço pronto, o Netlify Identity ou terceiros (Clerk/Auth0/Supabase Auth) podem ser integrados mantendo o mesmo padrão de checagem por sessão.

## Banco de dados (Neon)
Aplicar migrações (schema de clientes, produtos, serviços, OS, itens e despesas):
```bash
DATABASE_URL="postgresql://...-pooler.../neondb?sslmode=require&channel_binding=require" npm run db:migrate
```

## Testes
```bash
npm run test       # ambiente interativo
npm run test:run   # execução única (CI)
```

## Build
```bash
npm run build
```

## Lint
```bash
npm run lint
```

## Notas
- Arquivo `netlify/functions/_auth.ts` centraliza a checagem de `API_ROUTE_KEY` e respeita `ENFORCE_API_ROUTE_KEY`.
- O cliente removeu o uso de `VITE_API_ROUTE_KEY`.
- O arquivo `cloudflared.exe` e `.env` estão ignorados no Git.

