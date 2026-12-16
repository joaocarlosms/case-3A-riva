# Contrato: `GET /api/saude`

| Situação | Código | Corpo |
|---|---|---|
| Os dados gravados foram lidos, mesmo com série atrasada ou sem dados | 200 | `{"status":"ok"}` |
| A leitura falhou ou o cenário não foi preparado | 503 | `{"status":"indisponivel"}` |

A resposta leva `Cache-Control: no-store`. O detalhe do erro fica só no registro do servidor.

## Como interpretar depois de uma publicação

| Saúde | Série no painel | Suspeita |
|---|---|---|
| 200 | Vigente | Nenhuma |
| 200 | Atrasada | Coleta ou fonte: ver a visão da operação |
| 503 | Indisponível | Nova versão ou banco: avaliar a volta à versão anterior |
