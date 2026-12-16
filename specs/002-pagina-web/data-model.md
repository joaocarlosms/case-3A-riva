# Data Model: Página web do painel

Nenhuma entidade, tabela ou campo novo. A página recebe `SituacaoSerie[]`, definida em [001/data-model.md](../001-ultimo-valor-confiavel/data-model.md).

| Na página | Origem | Formatação |
|---|---|---|
| Nome e periodicidade | `SituacaoSerie.indicador` | a do terminal |
| Valor e unidade | `SituacaoSerie.ultima` | `formatarValor` |
| Referência | `SituacaoSerie.ultima` | `formatarReferencia` |
| Status | `SituacaoSerie.status` | a do terminal |
| Motivo | `SituacaoSerie.motivo` | `formatarMotivo` |
| Orientação | `SituacaoSerie` | `orientacao` |
| Explicação do vigente | `SituacaoSerie.status` | texto fixo, só na página |
| Data da situação | `FIM_DO_DIA_2.data` | `formatarData` |

## Estados da página

| Estado | Quando | O que aparece |
|---|---|---|
| Consultando | Enquanto a consulta não termina | Título, aviso e "Consultando os dados..." |
| Com dados | A consulta respondeu | Um cartão por série, inclusive as sem dados |
| Indisponível | A consulta falhou | Mensagem de falha, sem valores |
