# Data Model: Visões do comercial e da operação

## Coleta (tabela `coletas`, já existente)

Campos novos. Os demais estão em [001/data-model.md](../001-ultimo-valor-confiavel/data-model.md).

| Campo | Tipo | Regra |
|---|---|---|
| `novas` | número | Observações que a coleta separou para gravar; zero se não houver |
| `repetidas` | número | Registros iguais a uma observação gravada ou a outro da mesma resposta; zero se não houver |

Para cada coleta com lista válida: `novas + repetidas + conflitos + rejeitados` = itens recebidos.

## Alerta (calculado, não gravado)

| Campo | Conteúdo |
|---|---|
| `tipo` | `referencia_ausente`, `conflito` ou `erro_de_contrato` |
| `indicador` | Série |
| `referencia` | A que falta ou está em conflito; vazia em `erro_de_contrato` |
| `situacao` | Situação da série, usada no impacto e no motivo |
| `motivo` | O da situação da série, só em `referencia_ausente` |
| `gravada` | Observação mantida, só em `conflito`; vazia se nenhuma foi gravada |
| `recebidas` | Observações divergentes, sem repetição, só em `conflito` |
| `coleta` | Coleta de origem, só em `erro_de_contrato` |

| Tipo | Quando | Ação |
|---|---|---|
| `referencia_ausente` | Série atrasada ou sem dados, exceto por conflito na referência esperada | Conforme o motivo, abaixo |
| `conflito` | Há valor recebido diferente do gravado, ou valores diferentes para uma referência não gravada | "Conferir na publicação oficial qual valor está correto." |
| `erro_de_contrato` | A coleta mais recente da série foi recusada, inválida ou teve rejeitados, e isso não é o motivo de um `referencia_ausente` | "Verificar a última versão publicada e se o contrato da fonte mudou." |

| Motivo da ausência | Ação |
|---|---|
| `fonte_indisponivel` | "Verificar a fonte e, se a falha continuar, avisar a equipe comercial." |
| `erro_requisicao`, `resposta_invalida` | "Verificar a última versão publicada e se o contrato da fonte mudou." |
| `coleta_nao_executada` | "Verificar por que o coletor não rodou." |
| `referencia_nao_publicada` | "Confirmar com a fonte quando a referência será publicada e avisar a equipe comercial." |

## Texto para o cliente (calculado)

| Status | Texto |
|---|---|
| `vigente` | `{série}: {valor}, referência {referência}. (Dados fictícios)` |
| `atrasado` | `{série}: {valor}, referência {referência}. A atualização de {esperada} ainda não está disponível. (Dados fictícios)` |
| `sem_dados` | Não há |

`{série}` é "CDI diário" ou "IPCA mensal".
