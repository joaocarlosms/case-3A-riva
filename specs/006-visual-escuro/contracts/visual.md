# Contrato visual

## Cores

| Nome | Valor | Uso |
|---|---|---|
| `--fundo` | `#101318` | Fundo da página |
| `--papel` | `#161a21` | Cartões e tabela |
| `--destaque` | `#222934` | Momento aberto na linha do tempo |
| `--linha` | `#303845` | Divisões |
| `--texto` | `#eef2f6` | Texto principal, botões, foco e página atual |
| `--texto-suave` | `#adb7c4` | Rótulos e textos de apoio |
| `--vigente` | `#56d6df` | Só série vigente |
| `--atrasado` | `#f3bd5b` | Só série atrasada |
| `--alerta` | `#ff8f70` | Só alerta |

Sem dados e consulta indisponível usam texto branco e linha cinza, sem cor de situação.

## Cartões

- **Série**: etiqueta no canto (VIGENTE, ATRASADO ou SEM DADOS), nome, valor grande, referência, motivo, orientação e texto para o cliente. As bordas usam a cor da situação.
- **Alerta**: etiqueta ALERTA ABERTO, problema, impacto, motivo e ação, separada por uma linha.
- **Sem alertas**: "Nenhum problema exige ação agora.", sem etiqueta de alerta.

## Notificação

Na demonstração, aparece acima do alerta aberto, só quando ele é novo:

```text
[sino] NOTIFICAÇÃO RECEBIDA  11/06 19:00  (botão: abre e fecha a mensagem; começa fechado)
Envio simulado. O canal é configurável: e-mail, chat, Telegram, WhatsApp.
[Indicadores] CDI de 11/06/2026 não foi recebido
Ver o log que gerou o aviso        (abre a linha JSON do alerta)
```

| Momento | Notificação |
|---|---|
| 4 | [Indicadores] CDI de 11/06/2026 não foi recebido |
| 7 | [Indicadores] CDI de 11/06/2026 tem valores divergentes |
| Demais | Nenhuma |

A etiqueta da notificação é branca, porque o coral identifica o alerta aberto.

Na visão da operação, fica à direita na barra do topo, com o problema no próprio botão. A mensagem abre por cima da página:

```text
Comercial  Operação  Demonstração        [sino] CDI de 11/06/2026 não foi recebido
```

## Linha do tempo

| Momento | Resumo | Marca |
|---|---|---|
| 1 | Resposta do anexo | Vigente |
| 2 | Falha 1 de 3 | Atrasado |
| 3 | Falha 2 de 3 | Atrasado |
| 4 | Falha 3 de 3: alerta | Alerta, preenchida |
| 5 | Continua falhando | Atrasado |
| 6 | O CDI de 11/06 chegou | Vigente |
| 7 | Valor divergente: alerta | Alerta, preenchida |

- Do momento 2 ao 6, a linha é tracejada. Legenda: "Linha tracejada: fonte fora do ar."
- Três marcas acompanham "Falha n de 3"; elas são ignoradas pelo leitor de tela, porque o texto já diz o mesmo.

## Avisos

- Comercial e operação: "Dados fictícios do case, apenas para demonstração."
- Demonstração: o da entrega 005, sem mudança.
