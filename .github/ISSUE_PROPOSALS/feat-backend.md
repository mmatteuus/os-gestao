# feat(back): Implementar backend Django + DRF

Descrição

O repositório atual é apenas frontend estático. Precisamos adicionar um backend em Django com Django REST Framework para suportar autenticação, upload de fotos, eventos, ordens e integração com pagamentos.

Objetivos

- Criar a pasta `/backend` com um projeto Django `core`.
- Apps: `accounts`, `photos`, `events`, `orders`.
- Autenticação JWT com `djangorestframework-simplejwt` (login, register, refresh).
- Models iniciais:
  - User (campo `role`: photographer, buyer, admin)
  - Event (owner, title, date, location, category, description)
  - Photo (owner, event FK, watermark_url, full_url, price, tags, status)
  - Order (buyer, photo FK, amount, commission, status, stripe_charge_id)
- Upload de imagens: processamento server-side com Pillow para aplicar watermark e enviar para S3 (pasta `watermarked/` pública e `full/` privada).
- Endpoint de busca por face: `POST /api/photos/face-search` (aceita imagem; retorna embeddings/possíveis matches). Interface para plugar módulo `face-capture-events`.
- Endpoints CRUD para Events estilo Sympla, página pública de evento e endpoints privados para dashboard.

Critérios de aceitação

- Projeto Django inicializado em `/backend` com apps listados.
- Endpoints básicos documentados (OpenAPI/Swagger opcional).
- Upload que gera 2 objetos (watermarked público, original privado) e salva metadados em DB.

Tarefas

- [ ] Scaffold Django (`django-admin startproject core backend`)
- [ ] Criar apps `accounts`, `photos`, `events`, `orders`
- [ ] Configurar DRF e SimpleJWT
- [ ] Modelos e migrações iniciais
- [ ] Implementar upload + watermark + S3 (usando `django-storages`)
- [ ] Criar endpoint `face-search` (stub que retorna 501 até integração)

Labels: backend, api, django, infra
Estimativa: 3–6 dias (MVP)

Exemplo de diff para `core/settings.py` (adicionar):

```diff
+ INSTALLED_APPS = [
+   ...,
+   "rest_framework",
+   "corsheaders",
+   "storages",
+   "accounts",
+   "photos",
+   "events",
+   "orders",
+ ]
+ REST_FRAMEWORK = {
+   "DEFAULT_AUTHENTICATION_CLASSES": (
+     "rest_framework_simplejwt.authentication.JWTAuthentication",
+   ),
+   "DEFAULT_PAGINATION_CLASS": "rest_framework.pagination.PageNumberPagination",
+   "PAGE_SIZE": 24,
+ }
+ CORS_ALLOWED_ORIGINS = os.getenv("CORS_ALLOWED_ORIGINS","").split(",")
```
