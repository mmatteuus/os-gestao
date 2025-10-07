# Gap analysis – repositório `araguaina2`

## Visão geral atual
- Projeto Vite + React descrito em `README.md:1` como “Sistema de Gestão Empresarial”, com foco em clientes, produtos, serviços e ordens de serviço.
- Páginas principais (`src/pages/Clientes.tsx`, `src/pages/OrdensServico.tsx`, etc.) tratam de gestão interna; não há rotas relacionadas a serviços públicos municipais.
- Acessibilidade limitada a ajustes básicos de layout; não existe barra de contraste, VLibras ou controles de fonte.
- Integração backend feita via Netlify Functions (`netlify/functions/`), sem ligação com APIs Prodata ou serviços municipais.

## Lacunas críticas (prioridade P0)
- **Contexto incorreto:** Nenhuma das rotas atuais cobre IPTU, taxas, certidões, alvarás ou protocolos. O app precisa ser refeito para o domínio “Portal de Serviços de Araguaína”.
- **Stack desalinhada:** Target do projeto é Django + Bootstrap; repositório usa React + Tailwind. Necessário criar novo backend e migrar conteúdo.
- **Ausência de integrações fiscais:** Não há código para consumir `sigintegracaorest` ou `SIG`. Tokens requeridos não são utilizados.
- **Acessibilidade institucional:** Falta VLibras, contraste alto, persistência de tamanho de fonte, e semântica ARIA adequada para conteúdo governamental.
- **Mapa de serviços inexistente:** Não existe catálogo centralizado de serviços ou estrutura por público (Cidadão/Empresa/Servidor).

## Lacunas importantes (prioridade P1)
- **Identidade visual municipal:** Layout atual não reflete branding da prefeitura; precisa de novo tema Bootstrap com cores oficiais.
- **Navegação por públicos/temas:** Falta organização em categorias equivalentes à carta de serviços.
- **Conteúdo informativo:** Não há páginas para VTN, códigos, planos, formulários RH, etc.
- **Fallbacks e monitoramento:** Não existem mecanismos de logs estruturados, métricas ou fallback RPA.

## Lacunas secundárias (prioridade P2)
- **Automação de deploy:** Pipeline atual orientado a Netlify; novo portal demandará deploy server-side (Gunicorn/Nginx) e scripts próprios.
- **Testes E2E/Acessibilidade:** Apenas testes unitários básicos (`tests/functions.test.js`); ausentes cenários Playwright/axe.
- **Documentação operacional:** README não cobre tokens Prodata, renovação de credenciais ou troubleshooting.

## Recomendações
1. Arquivar este frontend como legado e iniciar novo repositório Django conforme missão.
2. Aproveitar somente assets úteis (textos, ícones) após validação com stakeholders.
3. Priorizar elaboração do catálogo de serviços e mapeamento de integrações antes de desenvolvimento.
4. Planejar migração incremental: primeiro núcleo tributário (IPTU/taxas/certidões), depois serviços complementares.
