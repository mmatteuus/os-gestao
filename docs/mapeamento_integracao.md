# Mapeamento Serviço → Página → Integração

| Serviço | Rota Django | Integração/API | Notas |
| --- | --- | --- | --- |
| Consulta IPTU por CPF/CNPJ | `/servicos/iptu/consulta` | SIG `imovelController/pesquisarImoveis` (token + HMAC + módulo + origin) | Chamada POST assinada via `PRODATA_SIG_AUTH_TOKEN` + HMAC (`PRODATA_SIG_HMAC_SECRET`). |
| Débitos IPTU por inscrição | `/servicos/iptu/debitos` | REST `arrecadacao-resource/obterDadosImobiliarioUsingGET` | Requer `PRODATA_API_TOKEN`; retorna débitos e situação cadastral. |
| Simular parcelamento IPTU | `/servicos/iptu/parcelamento` | REST `parcelamento-resource/simularRepactuacaoUsingPOST` | Payload inclui tipo devedor, DUAM, entrada; respeitar limite de 48 parcelas. |
| Emitir guia/DUAM IPTU | `/servicos/iptu/emissao` | REST `arrecadacao-resource/gerarDuamUsingPOST` ou equivalente | Retorno esperado: PDF ou linha digitável; armazenar comprovante com hash. |
| Taxa de Lixo | `/servicos/taxa-lixo` | REST `arrecadacao-resource/obterTaxasLixoUsingGET` (ou endpoint municipal confirmado) | Mesmo conjunto de credenciais do IPTU. |
| Certidão negativa – emitir | `/servicos/certidao-negativa` | REST `certidao-resource/emitirCertidaoNegativaUsingPOST` | Gerar PDF com código verificador; registrar emissão em banco local. |
| Certidão negativa – validar | `/servicos/certidao-negativa/validar` | REST `certidao-resource/validarCertidaoUsingGET?codigo=` | Exibir situação (válida/expirada) e metadados. |
| Guia de Alvará | `/servicos/alvara` | REST `alvara-resource/emitirGuiaUsingPOST` | Entrada: CNPJ/Inscrição Municipal; retorno PDF/linha digitável. |
| Validar cartão de Alvará | `/servicos/alvara/validar` | REST `alvara-resource/validarCartaoUsingGET?codigo=` | Retornar vigência, atividade e endereço. |
| Validar NFS-e | `/servicos/nfse/validar` | WebISS validação (`/validador?codigo=`) ou webservice SOAP/REST próprio | Se API indisponível, redirecionar com querystring. |
| Emitir NFS-e | `/servicos/nfse` | WebISS | Exibir instruções + iframe/redirect autenticado. |
| Consulta de Processos | `/servicos/processos` | REST `protocolo-resource/consultarProcessoUsingGET` | Entrada: número + ano; listar movimentações. |
| Protocolo do Servidor | `/servidor/protocolo` | Mesmo endpoint (com autenticação) ou link SIG | Se API exigir login externo, manter link até migração. |
| Agendamento Fazenda | `/servicos/agendamento-fazenda` | REST `agenda-resource/*` (se existir) ou módulo interno Django | Fallback: modelos `AgendaSlot` e `Agendamento` + confirmação por e-mail/SMS. |
| Contra-cheque | `/servidor/contra-cheque` | SIG folha (`folha-resource/emitirContraChequeUsingPOST`) | Implementar login CPF+senha com sessão; PDF retorno. |
| Contra-cheque IMPAR | `/servidor/contra-cheque-impar` | Link `impar.selfcloud.com.br` | Apenas redirecionar com aviso de serviço externo. |
| Consignações | `/servidor/consignacoes` | Link `saec.consiglog.com.br` | Incluir guia de acesso e contatos. |
| Requerimento desconto IPTU | `/servicos/iptu/desconto` | Registro interno (modelo `SolicitacaoDesconto`) + workflow manual | Enviar notificação à Secretaria da Fazenda. |
| Crédito Educativo | `/servicos/credito-educativo` | Registro interno (modelo `InscricaoCreditoEducativo`) ou link para formulário oficial | Prevê upload de documentos e envio de e-mail. |
| VTN | `/servicos/vtn` | Arquivo estático (`/static/docs/vtn.pdf`) | Atualização anual via painel/admin. |
| Códigos, Leis e Planos | `/servicos/{codigo-posturas,codigo-edificacoes,leis-decretos,arborizacao,gestao-residuos,pmae}` | Arquivos estáticos | Disponibilizar download + metadados (vigência, responsável). |
| Medidores (estudos e endereços) | `/servicos/medidores/{estudos,enderecos}` | Arquivos estáticos ou planilha municipal | Considerar uso opcional de Google Maps com `GOOGLE_MAPS_KEY`. |
| Transparência | `/transparencia` | Link `https://transparencia.araguaina.to.gov.br/` | Abrir em nova aba com aviso. |
| Diário Oficial | `/diario-oficial` | Link `https://diariooficial.araguaina.to.gov.br/` | Idem. |
| Ouvidoria | `/ouvidoria` | Link `https://araguaina.1doc.com.br/` | Incluir orientações e SLA. |
| Infrações de trânsito | `/servicos/infracoes-transito` | Link (DETAN-TO ou sistema municipal) | Avaliar integração futura via API estadual. |
