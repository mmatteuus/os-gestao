# Exemplos de commits & diffs iniciais

Commit inicial backend

```bash
django-admin startproject core backend
cd backend
python manage.py startapp accounts
python manage.py startapp photos
python manage.py startapp events
python manage.py startapp orders
```

Exemplo de diff (adicionar em `core/settings.py`):

```diff
+ INSTALLED_APPS = [
+   ...,
+   "rest_framework",
+   "corsheaders",
+   "storages",
+   "accounts","photos","events","orders",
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

Exemplo de diff para `assets/js/api.js` (frontend):

```diff
+ const API_BASE = window.ENV_API_BASE;
+ const token = () => localStorage.getItem("jwt");
+
+ async function getPhotos(params) {
+  const q = new URLSearchParams(params);
+  const r = await fetch(`${API_BASE}/api/photos?${q}`, {
+    headers: token() ? { Authorization: `Bearer ${token()}` } : {}
+  });
+  if (!r.ok) throw new Error("Erro ao buscar fotos");
+  return r.json();
+ }
+
+ export { API_BASE, token, getPhotos };
+
```

Observação: esses são exemplos mínimos; cada mudança deve ter testes e migrações correspondentes.
