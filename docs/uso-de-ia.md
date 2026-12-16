# Uso de IA

A IA (Claude Code, e Codex na revisão de segurança) participou das regras, dos documentos e do código. O autor aprovou cada etapa antes da próxima.

## Episódio principal: o alerta que chegava tarde

- **Contexto dado:** o enunciado, o system design e a ideia de uma visão para a operação.
- **Sugestão da IA:** com a fonte fora do ar, só registrar cada falha e avisar no fim do dia, para não gerar alertas demais.
- **Decisão:** o autor questionou: a operação só saberia de uma queda no fim do dia, o que não era viável. A IA propôs um meio-termo, e o autor aprovou: avisar na **terceira falha seguida**, cerca de 1 hora. Conflitos e erros de contrato avisam na hora.
- **Verificação:** `npm run demonstracao` simula a queda, com dados criados para isso. As falhas das 18:00 e 18:30 só são registradas, a das 19:00 alerta, e a das 19:30 não repete o aviso. Os testes estão em `tests/cenario/execucao.test.ts`.

## Outros dois episódios

| | Nove registros bons descartados | Dois valores para a mesma referência |
|---|---|---|
| **Contexto** | Revisão do código de validação | Protótipo das regras, gerado com IA |
| **Sugestão** | Com 1 item errado em 10, descartar os 10 | Gravar o primeiro valor |
| **Decisão** | O autor pediu para aproveitar os 9 e registrar o rejeitado | Não gravar nenhum: não há como saber qual é o certo. O erro apareceu na comparação com a especificação, e o autor aprovou a correção |
| **Verificação** | Teste com 9 itens válidos e 1 inválido, em `tests/regras/coleta.test.ts` | Teste com seis combinações, em `tests/regras/coleta.test.ts` |

## O que ficou

As sugestões chegavam com cara de prontas. O que melhorou o resultado foi questionar cada uma pensando em quem usa o painel e em quem recebe o alerta.
