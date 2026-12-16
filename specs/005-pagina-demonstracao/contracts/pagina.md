# Contrato: `/demonstracao`

## Endereço

`/demonstracao?momento=N`, com N de 1 a 7. Sem `momento`, ou com um valor inválido, mostra o 1.

## Estrutura

O visual e a posição da linha do tempo mudaram na [entrega 006](../../006-visual-escuro/contracts/visual.md). Endereços, textos e regras abaixo continuam valendo.

```text
Comercial   Operação   Demonstração

Demonstração: a fonte fica fora do ar
Os horários, as falhas e os valores depois de 10/06/2026 foram criados por nós
e não fazem parte do case. Nenhum alerta é enviado de verdade.

Início | 11/06 18:00 | 11/06 18:30 | [11/06 19:00] | 11/06 19:30 | 11/06 20:00 | 12/06 18:00
Anterior   Próximo

11/06/2026 19:00: fonte indisponível
Falha 3 de 3: alerta para a operação

O que o comercial vê              O que a operação vê
(cartão do CDI, sem o botão)      (alertas abertos)
```

## O que aconteceu

| Momento | Título | Frase |
|---|---|---|
| 1 | Início: resposta do anexo | O CDI de 10/06/2026 está gravado. |
| 2 | 11/06/2026 18:00: fonte indisponível | Falha 1 de 3: só registra |
| 3 | 11/06/2026 18:30: fonte indisponível | Falha 2 de 3: só registra |
| 4 | 11/06/2026 19:00: fonte indisponível | Falha 3 de 3: alerta para a operação |
| 5 | 11/06/2026 19:30: fonte indisponível | Continua falhando: já avisado, não repete |
| 6 | 11/06/2026 20:00: sucesso | Alerta encerrado: o CDI de 11/06/2026 chegou |
| 7 | 12/06/2026 18:00: sucesso | O CDI de 12/06/2026 chegou. A fonte também reenviou o de 11/06/2026 com outro valor: alerta na hora |

## Regras

- O momento aberto tem `aria-current="step"` e não é indicado só pela cor.
- "Anterior" e "Próximo" estão sempre visíveis. No primeiro e no último momento, o que não se aplica aparece desativado, com `aria-disabled`, e leva ao próprio momento. Assim, o foco do teclado não se perde.
- O título do momento é anunciado por leitor de tela quando muda.
- Em telas estreitas, a visão da operação fica abaixo da do comercial, e a linha do tempo quebra em mais linhas.
- Falha na preparação: a mesma mensagem de consulta indisponível das outras páginas, com o aviso mantido.
