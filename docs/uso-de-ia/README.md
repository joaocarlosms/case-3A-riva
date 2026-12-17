# Uso de IA

A IA participou das regras, dos documentos e do código. O Claude Code foi a ferramenta principal, e o Codex fez a revisão de segurança. O desenvolvimento seguiu o SDD (desenvolvimento guiado por especificação), com o [Spec Kit](https://github.com/github/spec-kit).

## Como o trabalho foi conduzido

Cada uma das nove entregas, em [`specs`](../../specs), passou pelas mesmas etapas. O autor aprovou a especificação, o plano e as tarefas antes do código.

| Etapa | O que define |
|---|---|
| Especificação | O que fazer e como saber que está certo |
| Plano | Como fazer |
| Tarefas | Passos pequenos, com os testes antes do código |
| Análise | Contradições e lacunas entre os três documentos |
| Implementação | Código e testes |
| Convergência | Se o código cumpre o que foi especificado |

## Vários agentes na mesma entrega

Na primeira entrega, as regras eram independentes entre si. Um agente **orquestrador** definiu os tipos e as interfaces, e três agentes trabalharam em paralelo, cada um com arquivos que só ele alterava:

| Agente | Tarefa |
|---|---|
| Orquestrador | Preparar a base, revisar, integrar, validar e registrar os commits |
| A | Validação e identificação de repetidos e conflitos |
| B | Banco de dados |
| C | Status de cada série e texto da saída |
| Codex, só leitura | Revisão de segurança do resultado |

- **Por que funcionou:** as interfaces foram definidas antes, e ninguém editava o mesmo arquivo. Nenhum dos três fazia commit.
- **O que a revisão encontrou:** uma resposta com 200 mil registros interrompia a coleta. O erro foi corrigido e ganhou um teste.
- **Quando não dividir:** nas outras oito entregas, as tarefas eram poucas ou mexiam nos mesmos arquivos. O orquestrador implementou sozinho, porque integrar custaria mais do que o tempo ganho.

A divisão está em [`specs/001-ultimo-valor-confiavel/tasks.md`](../../specs/001-ultimo-valor-confiavel/tasks.md), na seção "Execução com agentes".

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
