# Contrato: registro estruturado

Uma linha JSON por evento, na saída padrão do servidor. O comando `npm run saida` não escreve nenhuma.

## Coleta

```json
{"severity":"WARNING","message":"Coleta do CDI de 11/06/2026: fonte indisponível","evento":"coleta","indicador":"cdi","dataColeta":"2026-06-11","resultado":"fonte_indisponivel","novas":0,"repetidas":0,"conflitos":0,"rejeitados":0}
```

`severity` é `INFO` quando o resultado é sucesso, sem conflitos nem rejeitados. Nos demais casos é `WARNING`.

## Alerta

```json
{"severity":"ERROR","message":"CDI de 11/06/2026 não foi recebido","evento":"alerta","tipo":"referencia_ausente","indicador":"cdi","referencia":"2026-06-11","impacto":"O painel mostra 0,040%, referência 10/06/2026, como atrasado.","motivo":"fonte indisponível em 11/06/2026","acao":"Verificar a fonte e, se a falha continuar, avisar a equipe comercial."}
```

No fim do dia 2 há três linhas de coleta e uma de alerta. Itens rejeitados aparecem só como quantidade, e nunca com o conteúdo recebido.
