# Gap analysis – repositório `iptu2`

## Cobertura atual
- Aplicação Vite/React dedicada a dois fluxos: pesquisa de imóveis no SIG (`src/pages/Pesquisa.tsx`) e simulação de parcelamento (`src/pages/Simulacao.tsx`), conforme `README.md:1`.
- Proxies serverless em `api/pesquisar-imoveis.ts` e `api/simular-repactuacao.ts` consomem `PRODATA_SIG_*` e `PRODATA_API_TOKEN`.
- Barra de acessibilidade, máscaras de CPF/CNPJ e exportação de simulação para PDF/CSV já implementadas.

## Lacunas críticas (prioridade P0)
- **Escopo restrito:** Apenas contempla consulta e simulação. Faltam emissão de guias/DUAM, taxa de lixo, certidões, alvarás, protocolos e demais serviços previstos na missão.
- **Ausência de backend Django:** Toda a lógica está em proxies serverless TypeScript; não atende à arquitetura alvo Python/Django.
- **Persistência inexistente:** Não há banco ou modelos para armazenar solicitações (ex.: pedidos de desconto IPTU, logs de certidões).
- **Validação/ emissão de documentos:** Nenhum fluxo gera PDF oficial de certidão ou boleto; interface limita-se a simulações.

## Lacunas importantes (prioridade P1)
- **Integração completa com `sigintegracaorest`:** Apenas o endpoint de parcelamento está coberto; falta `arrecadacao/duam`, `arrecadacao/imobiliario`, certidão, alvará.
- **Fallback RPA:** Não há automação via Playwright para contingência quando a API negar acesso.
- **Observabilidade:** Falta logging estruturado, métricas de latência e tratamento consolidado de erros.
- **Testes automatizados:** Não existem suites Playwright/axe nem testes para os proxies (`api/`).

## Lacunas secundárias (prioridade P2)
- **Internacionalização e conteúdo institucional:** Textos focados em IPTU; não contempla linguagem padrão da prefeitura para outros serviços.
- **Modularização para reuso:** Componentes úteis (acessibilidade, máscaras, tabelas) precisam ser migrados ou reimplementados em Django/Bootstrap.
- **Documentação operacional:** README cobre apenas uso local; faltam instruções de renovação de tokens, monitoramento e fallback manual.

## Aproveitamento recomendado
1. Reutilizar conhecimento dos proxies (`api/pesquisar-imoveis.ts`, `api/simular-repactuacao.ts`) para implementar clientes Python em `integracoes/prodata.py`.
2. Migrar copy e fluxos de UX (passo a passo de simulação, mensagens de erro) para templates Django.
3. Aproveitar design da barra de acessibilidade como referência para versão em Bootstrap nativo.
