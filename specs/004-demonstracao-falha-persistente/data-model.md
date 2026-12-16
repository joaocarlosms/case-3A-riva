# Data Model: Demonstração da falha persistente

Nenhuma tabela muda. Tudo abaixo é calculado ou existe só na demonstração.

## Alerta na janela (calculado)

Parte dos alertas de `src/domain/alertas.ts` e mantém só os que já exigem ação:

| Alerta | Exige ação durante a janela |
|---|---|
| `conflito` | Sempre |
| `erro_de_contrato` | Sempre |
| `referencia_ausente` | Se, nas coletas da data prevista, houve 3 falhas seguidas da fonte, uma chamada recusada ou uma resposta fora do contrato |

Na última execução da janela, todos os alertas de `src/domain/alertas.ts` exigem ação.

Identidade de um alerta: `indicador`, `tipo` e `referencia`. O motivo não faz parte dela.

## ResultadoExecucao (retorno de cada execução)

| Campo | Significado |
|---|---|
| `coleta` | O `RegistroColeta` gravado nesta execução |
| `situacao` | A `SituacaoSerie` depois da coleta |
| `falhasSeguidas` | Sequência atual de falhas da fonte; 0 se esta execução não falhou |
| `novos` | Alertas que passaram a exigir ação |
| `encerrados` | Alertas que deixaram de exigir ação, exceto a ausência substituída por um conflito na mesma referência |

## PassoDemonstracao (só no roteiro)

| Campo | Significado |
|---|---|
| `hora` | Texto, como "18:00"; usado só na saída |
| `esperada` | A `Expectativa` do momento: série, referência e data da coleta |
| `resposta` | A `RespostaFonte` criada por nós |

| Passo | Data e hora | Esperada | Resposta |
|---|---|---|---|
| Ponto de partida | 10/06/2026, sem hora | CDI de 10/06/2026 | A do anexo, sem alteração |
| 1 a 4 | 11/06/2026 18:00, 18:30, 19:00 e 19:30 | CDI de 11/06/2026 | 503 |
| 5 | 11/06/2026 20:00 | CDI de 11/06/2026 | 200: 11/06 com 0,041% |
| 6 | 12/06/2026 18:00 | CDI de 12/06/2026 | 200: 12/06 com 0,042% e 11/06 com 0,045% |
