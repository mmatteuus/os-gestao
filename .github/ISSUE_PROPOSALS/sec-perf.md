# sec/perf: Segurança e Performance

Descrição

Medidas iniciais de segurança e performance para um SaaS que entrega imagens pagas.

Checklist

- CORS restrito ao domínio do frontend (Netlify). Use `CORS_ALLOWED_ORIGINS`.
- Rate-limit em endpoints sensíveis (login, upload). Sugestão: `django-ratelimit` ou middleware NGINX.
- Sanitização de inputs: validar e higienizar campos (DRF serializers + validators).
- Índices DB: indexar `Photo(category)` e criar FTS em `title`, `description`, `tags` (Postgres `GIN` + `tsvector`).
- Cache de listagens públicas (Redis) com TTL e invalidation on write.
- Entrega de full images via URL assinada (S3 presigned URLs) e watermark público.
- Auditoria: registrar uploads, downloads e compras (event log).

Tarefas

- [ ] Implementar S3 presigned URLs
- [ ] Adicionar rate-limit middleware
- [ ] Criar migrations para índices e FTS
- [ ] Documentar políticas de segurança no `README` ou `SECURITY.md`

Labels: security, perf, infra
Estimativa: 2–4 dias
