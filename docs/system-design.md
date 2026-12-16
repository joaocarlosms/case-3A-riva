# System design

O painel mostra à equipe comercial o último valor confiável de CDI e IPCA e avisa quando ele está atrasado. A coleta e a consulta são separadas: se a fonte cair, o painel continua no ar com o último valor válido.

## Diagrama

![Diagrama: a equipe comercial consulta o painel, que só lê o banco. O agendador inicia o coletor, que chama a API da fonte, grava no banco e alerta a operação em caso de falha persistente, conflito ou erro de contrato.](system-design.png)

O arquivo editável é `system-design.excalidraw`; abra em [excalidraw.com](https://excalidraw.com).

O painel não tem ligação com a fonte. Essa ausência é intencional.

O agendador é um cron: só decide quando o coletor roda. É o coletor que verifica no banco o que falta e encerra se não houver nada a buscar, inclusive em feriados.

## Responsabilidades

| Etapa | O que faz | O que fica fora, de propósito |
|---|---|---|
| Coleta | Descobre quais referências faltam, chama a fonte e registra o resultado | Decidir se o dado está atrasado: cabe à consulta |
| Validação | Confere formato da referência, valor numérico e unidade; separa observação nova, repetida e em conflito | Corrigir ou completar dados: o que é inválido é rejeitado e gera alerta |
| Armazenamento | Guarda as observações e o histórico das coletas; garante uma observação por referência | Guardar o status: a consulta calcula na hora, para ele não ficar desatualizado |
| Consulta | Busca a última observação válida e calcula o status e o motivo do atraso | Chamar a fonte: cabe à coleta |

### Dados armazenados

| Tabela | Campos principais | Chave |
|---|---|---|
| `observacoes` | indicador, referencia, valor, unidade, recebida_em | `(indicador, referencia)` |
| `coletas` | indicador, data_coleta, executada_em, resultado, detalhe | identificador próprio |

### O que acontece com cada observação recebida

| Situação | Ação |
|---|---|
| Referência nova | Grava |
| Mesma referência, valor e unidade | Ignora |
| Referência já gravada, com valor ou unidade diferente | Mantém a atual, registra o conflito e alerta |
| Referência nova com dois valores diferentes na mesma resposta | Não grava nenhum e alerta: não há como saber qual é o correto |

## Quando cada série é atualizada

| Série | Quando coletar | Referência esperada |
|---|---|---|
| CDI | Dias úteis, após o horário de publicação da fonte | O próprio dia útil |
| IPCA | Nas datas do calendário de divulgação do IBGE | O mês anterior à divulgação |

A referência só passa a ser esperada depois do horário previsto. Antes dele, o CDI do dia útil anterior continua vigente.

O status compara a última referência gravada com a esperada, e não a idade do dado:

- **Vigente:** a última referência é a esperada.
- **Atrasado:** a referência esperada ainda não foi gravada. O valor anterior continua visível, com aviso.
- **Sem dados:** nenhuma observação válida foi gravada.

## Retomada após falhas

1. **Na mesma execução:** até 3 tentativas com espera crescente, para instabilidades rápidas.
2. **Nas execuções seguintes:** o agendador inicia o coletor a cada 30 minutos dentro da janela do dia. Se não falta nada, ele encerra sem chamar a fonte.
3. **Fim da janela:** se a referência não chegou, a última execução do dia gera um alerta.
4. **Quando a fonte volta:** o coletor busca todas as referências que faltam, não só a do dia.

| Resposta | Ação |
|---|---|
| 503, 429 ou timeout | Tenta de novo |
| 400 ou 404 | Não repete e alerta: a chamada pode estar errada |
| 200 fora do contrato | Não grava e alerta |

O intervalo de 30 minutos é uma premissa: como o dado é diário, tentar com mais frequência só aumentaria as chamadas a uma fonte que já está com problema.

## Alertas

São dois públicos, com necessidades diferentes:

- **Equipe comercial:** vê o aviso no painel, com a referência e o motivo do atraso. Não recebe alerta.
- **Operação:** recebe um e-mail quando alguém precisa agir.

| Alerta | Quando dispara | O que a operação faz |
|---|---|---|
| Falha persistente | A janela do dia terminou e a referência esperada não chegou | Verifica a situação da fonte; a coleta é retomada sozinha na próxima janela |
| Conflito | A fonte enviou outro valor para uma referência já gravada, ou dois valores para a mesma referência | Confere na publicação oficial e decide qual valor vale |
| Chamada ou contrato | 400, 404 ou resposta 200 fora do contrato | Verifica a última versão publicada e se o contrato da fonte mudou |
| Coletor com erro | A execução terminou sem concluir o trabalho | Consulta os logs da execução |

Um 503 isolado **não** gera alerta, só registro: a próxima tentativa costuma resolver, e avisos demais fazem a equipe ignorar os importantes.

**Como funciona:** o coletor escreve um log estruturado com o tipo do evento, e o serviço de monitoramento transforma esse log em e-mail. Assim, o coletor não precisa saber quem recebe nem por qual canal. O monitoramento limita a repetição, para que o mesmo problema não gere um e-mail a cada 30 minutos.

Exemplo de falha persistente:

```text
[Indicadores] CDI de 11/06/2026 não foi recebido
Motivo: fonte indisponível (503)
Painel: mostra 0,040%, ref. 10/06/2026, como atrasado
Ação: verificar a fonte. A próxima janela tenta de novo.
```

**Como um conflito é resolvido:** o valor gravado continua no painel até alguém decidir. Se o novo for o correto, a correção é manual e fica registrada com o valor anterior, o motivo e o responsável.

**Limites conhecidos:**

- O coletor só busca o que falta, então uma revisão só é percebida se a fonte reenviar uma referência já gravada.
- Se o agendador parar, nenhuma execução existe para gerar alerta. O painel ainda mostra o atraso, com o motivo "coleta não executada".

## O cenário do case

| Momento | O que acontece | O que o painel mostra |
|---|---|---|
| Dia 1, CDI | Chegam dois registros iguais; um é gravado e o outro, ignorado | 0,040%, ref. 10/06/2026, vigente |
| Dia 1, IPCA | O registro é gravado | 0,35%, ref. 05/2026, vigente |
| Dia 2, CDI | A fonte responde 503; só a falha é registrada | 0,040%, ref. 10/06/2026, **atrasado** |
| Dia 2, IPCA | Não há coleta prevista | 0,35%, ref. 05/2026, vigente |

## Decisões de arquitetura

### 1. O painel lê apenas do banco

**Motivo:** uma falha da fonte afeta a atualização do dado, mas não a disponibilidade do painel. É o que permite mostrar o CDI de 10/06 no dia 2.

**Alternativa descartada:** consultar a fonte a cada acesso, com cache. O painel dependeria da fonte, e o último valor poderia expirar durante uma falha longa.

**Custo:** o valor pode ficar defasado entre uma coleta e outra. Por isso a referência e o status aparecem sempre junto do valor.

### 2. Gravação idempotente por `(indicador, referencia)`

**Motivo:** qualquer coleta pode ser repetida sem duplicar dados. Isso resolve o registro repetido do dia 1 e torna segura a retomada após falhas.

**Como é garantida:** o código compara o valor recebido com o gravado, para separar repetição de conflito. O banco tem uma restrição `UNIQUE (indicador, referencia)`, que impede a duplicata mesmo se duas execuções gravarem ao mesmo tempo.

**Alternativa descartada:** incluir a data da coleta na chave. A mesma referência recebida em dois dias viraria duas observações.

**Custo:** uma revisão legítima da fonte não entra sozinha; ela aparece como conflito e precisa de análise.

## Fora do escopo

Fila, Redis e circuit breaker foram avaliados e descartados pelo volume: duas séries e poucas coletas. Eles voltariam à discussão com centenas de séries ou muitos acessos simultâneos.

Como evolução, o painel poderia sinalizar um valor em conferência durante um conflito e mostrar qual valor estava disponível em uma data passada, o que é útil para responder a questionamentos de clientes.
