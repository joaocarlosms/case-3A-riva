# System design

O painel mostra o último valor confiável de CDI e IPCA e avisa quando ele está atrasado. A coleta e a consulta são separadas: se a fonte cair, o painel continua no ar.

![Diagrama: a equipe comercial consulta o painel, que só lê o banco. O agendador inicia o coletor, que chama a API da fonte, grava no banco e alerta a operação em caso de falha persistente, conflito ou erro de contrato.](system-design.png)

## Responsabilidades

| Etapa | O que faz |
|---|---|
| Coleta | Descobre o que falta, chama a fonte e registra o resultado |
| Validação | Confere referência, valor e unidade; separa novo, repetido e conflito |
| Armazenamento | Guarda observações e coletas; garante uma observação por série e referência |
| Consulta | Busca o último valor válido e calcula o status. Nunca chama a fonte |

| O que chega | O que acontece |
|---|---|
| Referência nova | Grava |
| Registro repetido | Ignora |
| Outro valor para uma referência já gravada | Mantém o atual e alerta |
| Dois valores diferentes para uma referência nova | Não grava nenhum e alerta |
| Item fora do contrato | Rejeita só esse item e alerta |

## Quando cada série é atualizada

| Série | Coleta | Referência esperada |
|---|---|---|
| CDI | Dias úteis, após o horário de publicação | O próprio dia |
| IPCA | Datas de divulgação do IBGE | O mês anterior |

O status compara a última referência gravada com a esperada, e não a idade do dado: **vigente**, **atrasado** ou **sem dados**. Por isso, no dia 2, o IPCA de maio segue vigente e o CDI de 10/06 fica atrasado.

## Retomada após falhas

1. **Na mesma execução:** até 3 tentativas, com espera crescente.
2. **Ao longo do dia:** nova execução a cada 30 minutos, até o dado chegar ou a janela acabar.
3. **Na manhã seguinte:** uma tentativa extra antes do expediente.
4. **Quando a fonte volta:** busca todas as referências que faltam.

Este é o desenho para uso real. **No ar hoje**, em homologação, estão o passo 1 e uma execução por dia útil, às 19:00; os outros passos precisam de uma fonte com dados novos.

503, 429 e timeout são repetidos. 400 e 404 não, porque a chamada pode estar errada. Na execução local não há novas tentativas: ela registra a falha e conserva o último valor.

## Alertas

O comercial vê o aviso no painel. A operação recebe um alerta **só quando precisa agir**, sem repetir o aviso a cada falha:

| Situação | Quando avisa |
|---|---|
| Fonte fora do ar | Na terceira execução seguida com falha, cerca de 1 hora |
| Janela do dia terminou sem o dado | No fim da janela, se ainda não houve alerta |
| Dado ainda ausente após a tentativa da manhã | Na manhã seguinte, com mais urgência |
| Valores em conflito ou resposta fora do contrato | Na hora |

O coletor só escreve um log. O monitoramento o transforma em mensagem, então o canal (e-mail, chat, Telegram, WhatsApp) muda sem alterar o coletor. O envio ainda não existe: na página de demonstração, ele é simulado.

## Duas decisões de arquitetura

### 1. O painel lê apenas do banco

- **Por quê:** uma falha da fonte atrasa o dado, mas não derruba o painel.
- **Descartado:** consultar a fonte a cada acesso, com cache. O último valor poderia expirar durante uma queda longa.
- **Custo:** o valor pode ficar defasado. Por isso a referência e o status aparecem sempre junto.

### 2. Gravação idempotente por série e referência

- **Por quê:** repetir uma coleta nunca duplica dados. O banco garante isso com uma chave única.
- **Descartado:** incluir a data da coleta na chave. O mesmo registro recebido em dois dias viraria dois.
- **Custo:** uma revisão legítima da fonte vira conflito e precisa de análise.

## Limites conhecidos

- Uma revisão só é percebida se a fonte reenviar a referência.
- Se o agendador parar, não há alerta, mas o painel mostra o atraso.
- Fila, Redis e circuit breaker ficaram de fora: são duas séries e poucas coletas por dia.
