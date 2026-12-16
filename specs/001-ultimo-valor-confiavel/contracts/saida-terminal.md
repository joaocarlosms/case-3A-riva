# Contrato: saída no terminal

**Comando**: `npm run saida`

**Código de saída**: `0` quando a consulta é exibida, mesmo com série atrasada. Diferente de `0` só em erro do programa.

## Fim do dia 2

```text
Painel de indicadores (dados fictícios do case)
Situação no fim do dia 11/06/2026

CDI (diário)
  Valor:      0,040%
  Referência: 10/06/2026
  Status:     ATRASADO (fonte indisponível em 11/06/2026)
  Orientação: A atualização de 11/06/2026 não chegou. Ao usar este valor, informe a data de referência.

IPCA (mensal)
  Valor:      0,35%
  Referência: 05/2026
  Status:     VIGENTE
```

## Textos do motivo

| Motivo | Texto |
|---|---|
| `fonte_indisponivel` | fonte indisponível em DD/MM/AAAA |
| `erro_requisicao` | erro na chamada à fonte em DD/MM/AAAA |
| `resposta_invalida` | resposta da fonte fora do contrato em DD/MM/AAAA |
| `conflito_de_valores` | valores divergentes recebidos em DD/MM/AAAA |
| `coleta_nao_executada` | coleta não executada |
| `referencia_nao_publicada` | referência não publicada pela fonte |

## Série sem dados

```text
CDI (diário)
  Valor:      sem valor confiável
  Referência: -
  Status:     SEM DADOS (fonte indisponível em 11/06/2026)
  Orientação: Não há valor confiável para informar ao cliente.
```
