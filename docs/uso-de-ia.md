# Uso de IA

A IA participou do projeto inteiro: da discussão das regras à documentação e ao código. A ferramenta principal foi o Claude Code. O Codex fez uma revisão de segurança.

Para nada ser aceito no automático, o trabalho seguiu um processo com o Spec Kit: especificação, plano, tarefas e só depois o código. O autor aprovou cada etapa antes da próxima.

Aqui estão três episódios. O primeiro é o principal, porque a sugestão parecia boa e o autor discordou.

## Episódio 1: o alerta que chegava tarde

**Contexto dado.** O enunciado do case, o system design e a ideia de ter uma visão para a equipe de operação. O coletor tentaria de novo a cada 30 minutos.

**Sugestão da IA.** Com a fonte fora do ar, só registrar cada falha e avisar a operação no fim da janela do dia. O argumento era bom: um 503 costuma passar sozinho, e alerta demais acaba ignorado.

**Decisão.** Ao ler a proposta, o autor perguntou se o alerta não deveria sair na hora. Se a fonte caísse de verdade, a operação só ficaria sabendo no fim do dia, e isso não era viável.

Avisar em toda falha também não resolvia, porque traria de volta o excesso de avisos. A IA então propôs um meio-termo, que o autor aprovou: **avisar na terceira falha seguida**, cerca de 1 hora depois da primeira. Valores divergentes e erros de contrato avisam na hora, porque não se resolvem sozinhos.

**Verificação.** O case só tem uma falha, então foi criada uma demonstração de uma queda longa, com horários e valores que não fazem parte do enunciado. Ela roda com `npm run demonstracao` ou na página `/demonstracao`:

| Horário | Resultado |
|---|---|
| 18:00 e 18:30 | Só registra |
| 19:00 | Alerta |
| 19:30 | Continua falhando, mas não avisa de novo |
| 20:00 | O dado chega, e o alerta é encerrado |

Os testes em `tests/execucao.test.ts` e `tests/alertas-janela.test.ts` conferem a mesma regra.

**O que ficou.** A sugestão não estava errada, estava incompleta: cuidava do excesso de avisos, mas esquecia quem precisava agir.

## Episódio 2: nove registros bons descartados

**Contexto dado.** As regras de validação, já implementadas, durante a revisão do código.

**Sugestão da IA.** Se uma resposta viesse com 9 registros certos e 1 errado, descartar os 10. Era a opção mais cautelosa: se um item veio errado, desconfiar de todos.

**Decisão.** O autor pediu a mudança: um erro isolado não deve deixar o comercial sem os dados bons. Agora os 9 são gravados, e o errado fica registrado como rejeitado, para não passar em silêncio.

A escolha tem um custo: se a fonte mudar o formato só em parte dos itens, o painel continua usando o resto. Por isso um item rejeitado também gera alerta.

**Verificação.** Um teste em `tests/coleta.test.ts` envia exatamente 9 itens válidos e 1 com a unidade errada, e confere que 9 são aproveitados e 1 é rejeitado.

## Episódio 3: dois valores para a mesma referência

**Contexto dado.** O system design e um primeiro protótipo das regras, também gerado com IA.

**Sugestão da IA.** Se a mesma resposta trouxesse dois valores diferentes para uma referência nova, o protótipo gravava o primeiro.

**Decisão.** Não gravar nenhum e tratar como conflito. Não há como saber qual é o certo, e um valor errado é pior do que um atrasado, que pelo menos vem com aviso.

Desta vez, o problema não foi percebido pelo autor. Ele apareceu quando o protótipo foi comparado com a especificação, e o autor aprovou a correção. É um exemplo do valor de escrever a regra antes do código.

**Verificação.** Um teste em `tests/coleta.test.ts` envia seis combinações de valores e de ordem, e nenhuma gera observação.

## Em resumo

A IA acelerou o trabalho, mas suas sugestões chegavam com cara de prontas. O que melhorou o resultado foi questionar cada uma com a situação real em mente: quem usa o painel, quem recebe o alerta e o que acontece quando algo dá errado.
