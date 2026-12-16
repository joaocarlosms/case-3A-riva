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
| `coletas` | indicador, data_coleta, executada_em, resultado, novas, repetidas, conflitos, rejeitados | identificador próprio |

O banco é Postgres nos dois ambientes:

| | Local | GCP |
|---|---|---|
| Banco | Postgres embutido no Node.js (PGlite) | Postgres no Cloud SQL |
| Dados | Em memória, recriados a cada execução | Permanentes |
| Pré-requisito | Só `npm ci` | Serviço gerenciado |

A execução local não comprova a persistência nem as coletas simultâneas. Essas partes serão testadas com um Postgres completo na etapa do GCP.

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
3. **Falha persistente:** na terceira execução seguida com falha, cerca de 1 hora depois da primeira, o coletor gera um alerta, sem esperar o fim da janela. Se a janela terminar sem a referência e sem esse alerta, a última execução do dia o gera. Isso cobre a fonte que responde, mas ainda não publicou.
4. **Na manhã seguinte:** uma tentativa extra antes do expediente (por exemplo, às 7h). Se a fonte voltou durante a noite, o painel já abre atualizado; se não, o alerta sobe de urgência.
5. **Quando a fonte volta:** o coletor busca todas as referências que faltam, não só a do dia.

| Resposta | Ação |
|---|---|
| 503, 429 ou timeout | Tenta de novo |
| 400 ou 404 | Não repete e alerta: a chamada pode estar errada |
| 200 com itens fora do contrato | Grava os válidos, descarta os demais e alerta |
| 200 sem nenhum item válido | Não grava e alerta |

O limite de 3 execuções também é uma premissa: evita avisar sobre falhas que passam sozinhas, sem deixar uma queda longa para o fim do dia.

O intervalo de 30 minutos é uma premissa: como o dado é diário, tentar com mais frequência só aumentaria as chamadas a uma fonte que já está com problema.

## Alertas

São dois públicos, com necessidades diferentes:

- **Equipe comercial:** vê o aviso no painel, com a referência e o motivo do atraso, e copia um texto para o cliente que já leva a ressalva. Não recebe alerta.
- **Operação:** recebe um alerta quando alguém precisa agir. A visão da operação mostra os alertas abertos e as coletas.

### Regras para o alerta não ser ignorado

1. **Só alerta o que exige ação.** Um 503 isolado fica apenas registrado, porque a próxima tentativa costuma resolver.
2. **Um aviso por problema,** e não um a cada tentativa. Quem já foi avisado da falha persistente não recebe outro aviso no fim da janela.
3. **Cada alerta tem um responsável definido.**
4. **A mensagem traz o impacto e o próximo passo,** com link para os logs.
5. **A normalização também é avisada,** para ninguém investigar o que já foi resolvido.

### Quando e por onde avisar

A urgência depende do risco de alguém falar com um cliente usando um dado atrasado ou incorreto.

| Situação | Quando avisar | O que a operação faz |
|---|---|---|
| 3 execuções seguidas falharam com 503, 429 ou timeout | Na terceira falha | Verifica a fonte; o coletor continua tentando |
| A janela do dia terminou sem a referência esperada e sem alerta anterior | No fim da janela | Verifica a fonte; ainda há uma tentativa antes do expediente |
| A referência continua faltando após a tentativa da manhã | Na manhã seguinte, com urgência maior e o responsável marcado | Contata a fonte e avisa a equipe comercial |
| Conflito: a fonte enviou valores diferentes para a mesma referência | Na hora | Confere na publicação oficial e decide qual valor vale |
| 400, 404 ou resposta 200 com itens fora do contrato | Na hora | Verifica a última versão publicada e se o contrato da fonte mudou |
| O coletor terminou com erro | Na hora | Consulta os logs da execução |
| A referência que faltava chegou | Quando chega, no mesmo canal do alerta | Nada: o problema está encerrado |

O canal é uma configuração do monitoramento, e não do coletor: e-mail, chat da equipe, Telegram, WhatsApp ou outro. Deve ser um que a operação já acompanhe, porque um canal novo seria mais um lugar para ninguém olhar. Este projeto começa pelo e-mail, o mais simples de configurar. Telegram e WhatsApp precisam de uma integração a mais.

Exemplo de alerta na manhã seguinte:

```text
[Indicadores] CDI de 11/06/2026 ainda não foi recebido
Impacto: o painel mostra 0,040%, ref. 10/06/2026, como atrasado
Motivo: fonte indisponível (503)
Ação: contatar a fonte e avisar a equipe comercial
Responsável: plantão de dados
Logs: <link>
```

### Como é enviado

O coletor escreve um log estruturado com o tipo do evento, e o serviço de monitoramento transforma esse log em uma mensagem no canal escolhido. Assim, o coletor não precisa saber quem recebe nem por qual canal. O monitoramento também limita a repetição. O registro de coletas e alertas já existe na execução local, e `npm run demonstracao` e a página `/demonstracao` mostram a regra das 3 falhas com dados criados por nós. A página também mostra a notificação e o log que a gerou; só o envio é simulado. O envio real entra com o ambiente no GCP.

Cada alerta é disparado de propósito em homologação antes de ir para produção, porque um alerta nunca testado não é confiável.

### Como um conflito é resolvido

O valor gravado continua no painel até alguém decidir. Se o novo for o correto, a correção é manual e fica registrada com o valor anterior, o motivo e o responsável.

### Escopo

| Neste projeto | Documentado como evolução |
|---|---|
| Falha persistente e conflito, por e-mail, quando houver ambiente no GCP | Outros canais, aviso de normalização e alerta por ausência de execução |

### Limites conhecidos

- O coletor só busca o que falta, então uma revisão só é percebida se a fonte reenviar uma referência já gravada.
- Se o agendador parar, nenhuma execução existe para gerar alerta. O painel ainda mostra o atraso, com o motivo "coleta não executada". A evolução é alertar pela ausência de uma execução concluída, considerando fins de semana e feriados.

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
