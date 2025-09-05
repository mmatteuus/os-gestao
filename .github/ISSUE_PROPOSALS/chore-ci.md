# chore(ci): Pipeline GitHub Actions para backend e frontend

Descrição

Adicionar workflows que executem lint, testes e build, e façam deploy para plataformas cloud (Render/Railway para backend; Netlify para frontend).

Jobs sugeridos

Backend (`.github/workflows/backend-ci.yml`)
- checkout
- setup-python (3.11)
- install (pip install -r requirements.txt)
- lint (ruff)
- tests (pytest)
- build (coleção de staticfiles se aplicável)
- deploy (opcional, via secrets)

Frontend (`.github/workflows/frontend-ci.yml`)
- checkout
- setup-node
- install
- lint (ESLint)
- build (vite)
- deploy (Netlify via action ou upload)

Tarefas

- [ ] Criar workflows e documentar variáveis de ambiente (secrets)
- [ ] Adicionar badge de pipeline no `README.md`

Labels: ci, devops
Estimativa: 1–2 dias
