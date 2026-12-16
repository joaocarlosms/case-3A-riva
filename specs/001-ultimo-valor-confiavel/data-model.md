# Data Model: Último valor confiável

## Observação (tabela `observacoes`)

| Campo | Tipo | Regra |
|---|---|---|
| `indicador` | texto | `cdi` ou `ipca` |
| `referencia` | texto | CDI: `AAAA-MM-DD`, data existente. IPCA: `AAAA-MM`. Não pode ser posterior à data da coleta |
| `valor` | numeric | Número finito, já na unidade informada |
| `unidade` | texto | `%` |
| `recebida_em` | data e hora | Preenchida pelo banco, só para auditoria; nenhuma regra depende dela |

**Identidade**: `UNIQUE (indicador, referencia)`. Depois de gravada, não é alterada pelo coletor.

## Coleta (tabela `coletas`)

| Campo | Tipo | Regra |
|---|---|---|
| `id` | número | Gerado pelo banco |
| `indicador` | texto | `cdi` ou `ipca` |
| `data_coleta` | texto | `AAAA-MM-DD` |
| `resultado` | texto | Ver abaixo |
| `conflitos` | JSON | Observações recebidas que divergem; lista vazia se não houver |
| `rejeitados` | número | Quantidade de itens fora do contrato; zero se não houver |
| `executada_em` | data e hora | Preenchida pelo banco, só para auditoria |

| Resultado | Quando |
|---|---|
| `sucesso` | 200 com ao menos um item válido ou lista vazia, mesmo com repetidos, conflitos ou rejeitados |
| `fonte_indisponivel` | 5xx ou 429 |
| `erro_requisicao` | Outros códigos diferentes de 200 |
| `resposta_invalida` | 200 com corpo que não é uma lista, ou sem nenhum item válido |

Cada execução gera um registro novo. Se houver mais de uma no mesmo dia, a consulta usa a mais recente (maior `id`).

## Classificação de um registro recebido

| Situação | Ação |
|---|---|
| Referência nova, com um único valor na resposta | Grava |
| Referência nova, com valores diferentes na resposta | Não grava nenhum; registra todos como conflito |
| Referência já gravada, mesmo valor e unidade | Ignora |
| Referência já gravada, valor ou unidade diferente | Mantém a gravada; registra o conflito |

## Situação da série (calculada, não gravada)

| Campo | Conteúdo |
|---|---|
| `indicador` | Série consultada |
| `ultima` | Observação com a maior referência, ou nenhuma |
| `referenciaEsperada` | Definida pelo cenário |
| `status` | `vigente`, `atrasado` ou `sem_dados` |
| `motivo` | Preenchido quando não está vigente |

| Condição | Status |
|---|---|
| Nenhuma observação | `sem_dados` |
| Última referência menor que a esperada | `atrasado` |
| Última referência igual à esperada ou maior | `vigente` |

| Coleta prevista para a referência esperada | Motivo |
|---|---|
| Não existe | `coleta_nao_executada` |
| Terminou com falha | O próprio resultado da coleta |
| Teve conflito na referência esperada | `conflito_de_valores` |
| Terminou com sucesso, sem a referência esperada e com itens rejeitados | `resposta_invalida` |
| Terminou com sucesso, sem a referência esperada | `referencia_nao_publicada` |
