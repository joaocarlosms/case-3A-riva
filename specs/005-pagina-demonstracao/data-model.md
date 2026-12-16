# Data Model: Página de demonstração

Nenhuma tabela muda.

## ResultadoExecucao (da entrega 004)

| Campo novo | Significado |
|---|---|
| `abertos` | Alertas que exigem ação depois da coleta, novos ou não |

## Momento

| Campo | Significado |
|---|---|
| `hora` | Texto do roteiro, como "18:00"; `null` no ponto de partida |
| `resultado` | O `ResultadoExecucao` daquela execução |

Há sempre 7 momentos, na ordem do roteiro. No endereço, eles vão de 1 a 7. Ausente, repetido, fora do intervalo ou que não seja um número inteiro: vale 1.
