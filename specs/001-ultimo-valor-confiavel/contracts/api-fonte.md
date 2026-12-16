# Contrato: API da fonte (simulada)

Definido pelo anexo do case. Nesta entrega, as respostas vêm de arquivos locais e nenhuma chamada HTTP é feita.

`GET /v1/series/{indicador}/observacoes?dataColeta=AAAA-MM-DD`

| Arquivo em `src/common/mocks` | Chamada que representa | Código |
|---|---|---|
| `cdi-2026-06-10.json` | CDI, coleta de 10/06/2026, com um registro repetido | 200 |
| `ipca-2026-06-10.json` | IPCA, coleta de 10/06/2026 | 200 |
| `cdi-2026-06-11.json` | CDI, coleta de 11/06/2026 | 503 |

Cada arquivo tem `statusHttp` e `corpo`. O `corpo` é igual ao do anexo; `statusHttp` foi acrescentado por nós para guardar o código HTTP.

Pedir uma coleta sem arquivo correspondente é erro de programação e interrompe a execução. Não é tratado como fonte indisponível.
