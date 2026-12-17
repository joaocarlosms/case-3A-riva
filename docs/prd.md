# PRD: painel de indicadores CDI e IPCA

## Problema e objetivo

A equipe comercial consulta CDI e IPCA antes de falar com clientes. A fonte pode falhar ou repetir registros, e um valor antigo pode parecer atual. O painel mostra o último valor confiável, com unidade, referência e um aviso quando ele está atrasado.

| Usuário | O que precisa |
|---|---|
| Equipe comercial | Saber o valor e se pode citá-lo como atual |
| Operação (premissa nossa) | Saber quando precisa agir e o que fazer |

## Saída esperada no fim do dia 2

| Série | Valor | Referência | Status |
|---|---|---|---|
| CDI (diário) | 0,040% | 10/06/2026 | Atrasado (fonte indisponível em 11/06/2026) |
| IPCA (mensal) | 0,35% | 05/2026 | Vigente |

## Requisitos

**P1** é exigido pelo case, **P2** é premissa nossa que sustenta o P1 e **P3** é extra.

| ID | Requisito | Prioridade | Origem | Situação |
|---|---|---|---|---|
| RF-01 | Usar as três respostas do anexo como entradas locais | P1 | Case | Pronto |
| RF-02 | Ler `valor` na unidade informada: `0.04` é 0,040% | P1 | Case | Pronto |
| RF-03 | Identificar o registro repetido e não duplicá-lo | P1 | Case | Pronto |
| RF-04 | Registrar a falha da fonte sem alterar o que está gravado | P1 | Case | Pronto |
| RF-05 | Mostrar valor, unidade, referência e status de cada série | P1 | Case | Pronto |
| RF-06 | Calcular o status pela referência esperada, e não pela idade do dado | P1 | Case | Pronto |
| RF-07 | Definir a referência esperada de cada série | P2 | Premissa | Pronto |
| RF-08 | Informar o motivo do atraso | P2 | Premissa | Pronto |
| RF-09 | Mostrar a periodicidade de cada série | P2 | Premissa | Pronto |
| RF-10 | Validar referência, valor e unidade; aproveitar os itens válidos | P2 | Premissa | Pronto |
| RF-11 | Em conflito, manter o valor gravado, registrar e alertar | P2 | Premissa | Pronto |
| RF-12 | Dois valores para uma referência nova: não gravar nenhum e alertar | P2 | Premissa | Pronto |
| RF-13 | Teste: o registro repetido não duplica a observação | P1 | Case | Pronto |
| RF-14 | Teste: a falha conserva o CDI como atrasado, e o IPCA segue vigente | P1 | Case | Pronto |
| RF-15 | Página web com a mesma consulta do terminal | P3 | Extra | Pronto |
| RF-16 | Publicação no GCP, com fonte simulada | P3 | Extra | Em parte: painel e banco no ar; faltam o coletor e a fonte simulada |
| RF-17 | Envio do alerta à operação | P3 | Extra | Planejado |
| RF-18 | Orientar o comercial quando o dado estiver atrasado | P2 | Premissa | Pronto |
| RF-19 | Teste: quando a fonte volta, o CDI fica vigente sem duplicar | P2 | Premissa | Pronto |
| RF-20 | Diagnóstico que compara a versão com o resultado conhecido | P3 | Extra | Em parte: pronto para o painel, falta o coletor |
| RF-21 | Texto pronto para o cliente, com botão de copiar | P3 | Extra | Pronto |
| RF-22 | Visão da operação, com alertas e coletas | P3 | Extra | Pronto |
| RF-23 | Registro em JSON de cada coleta e alerta | P3 | Extra | Pronto |
| RF-24 | Endereço de saúde do painel | P3 | Extra | Pronto |
| RF-25 | Alerta na terceira falha seguida, com demonstração no terminal | P3 | Extra | Pronto |
| RF-26 | Página de demonstração da falha persistente | P3 | Extra | Pronto |
| RF-27 | Visual escuro, com a notificação simulada | P3 | Extra | Pronto |

| ID | Requisito não funcional |
|---|---|
| RNF-01 | A execução exigida é local, sem depender da nuvem |
| RNF-02 | A consulta nunca chama a fonte |
| RNF-03 | As regras não dependem do Next.js nem do banco |
| RNF-04 | Valores e datas no formato brasileiro |
| RNF-05 | O CI roda lint, tipos, testes e build em cada PR |

Os critérios de aceite de cada entrega estão nas especificações, em [`specs`](../specs).

## Premissas

- O "fim do dia 2" é depois do horário em que o CDI de 11/06/2026 deveria ter saído.
- O case não trata de valores em conflito. Manter o gravado e alertar é escolha nossa.
- A única unidade aceita é `%`, a que aparece no contrato.

## Riscos

- **Revisão legítima da fonte vira conflito** e depende de análise manual.
- **Calendário errado gera status errado,** por exemplo em um feriado.
- **Sem agendador, não há alerta,** embora o painel mostre o atraso.
