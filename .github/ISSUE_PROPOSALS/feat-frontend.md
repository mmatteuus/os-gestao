# feat(front): Refatorar frontend estático para consumir a API

Descrição

Transformar o frontend atual em uma SPA/MPA estática que consome as APIs do backend Django. Padronizar tema, separar assets, implementar checkout e carrinho.

Objetivos

- Tema unificado (dark + cores: `#FF8C00` laranja e `#FFD700` dourado).
- Refatorar assets para:
  - `/assets/css`
  - `/assets/js`
  - `/assets/img`
- Criar `assets/js/api.js` central para chamadas ao backend (baseURL via env `ENV_API_BASE`).
- Páginas principais:
  - `index.html` (hero + busca)
  - `explore.html` (grid com filtros)
  - `event.html` (page pública de evento)
  - `dashboard/*` (upload, minhas fotos, meus eventos, vendas, saldo)
- Carrinho em localStorage com integração de checkout para Stripe (cartão) e Mercado Pago (PIX).
- Mobile-first e responsividade; usar Bootstrap 5 como base utilitária.

Critérios de aceitação

- `api.js` implementado e consumido por listagens e checkout.
- Carrinho funcional (add/remove/checkout)
- Assets organizados e migrados

Tarefas

- [ ] Criar `/assets` e mover CSS/JS/IMG
- [ ] Implementar `assets/js/api.js` com token JWT
- [ ] Refatorar páginas para consumir endpoints (photos, events, orders)
- [ ] Implementar fluxo de checkout com endpoints `POST /api/orders/create` e `POST /api/orders/confirm`

Código exemplo (`assets/js/api.js`):

```js
const API_BASE = window.ENV_API_BASE;
const token = () => localStorage.getItem("jwt");

async function getPhotos(params) {
  const q = new URLSearchParams(params);
  const r = await fetch(`${API_BASE}/api/photos?${q}`, {
    headers: token() ? { Authorization: `Bearer ${token()}` } : {}
  });
  if (!r.ok) throw new Error("Erro ao buscar fotos");
  return r.json();
}

export { API_BASE, token, getPhotos };
```

Labels: frontend, assets, ux
Estimativa: 2–5 dias (MVP)
