# Feature Specification: Demonstração da falha persistente

**Feature Branch**: `feat/demonstracao-falha-persistente`

**Created**: 2026-12-16

**Status**: Aprovada pelo autor em 2026-12-16

**Input**: User description: "Alertar a falha persistente sem esperar o fim do dia e demonstrar isso localmente ao pessoal."

**Origem**: extra (P3) deste projeto, proposto pelo autor. Nenhum requisito exigido pelo case depende desta entrega. As regras de alerta são as do [system design](../../docs/system-design/README.md#alertas).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Saber da queda longa antes do fim do dia (Priority: P1)

A fonte cai no começo da janela de coleta. A operação é avisada quando a falha persiste, e não a cada tentativa nem só no fim do dia.

**Why this priority**: é a regra que a demonstração mostra. Sem ela, uma queda longa só seria conhecida no fim do dia.

**Independent Test**: processar execuções seguidas com a fonte indisponível e conferir em qual delas o alerta aparece.

**Acceptance Scenarios**:

1. **Dado** que a fonte falhou em uma ou duas execuções seguidas, **Quando** a execução termina, **Então** a falha é registrada e não há alerta.
2. **Dado** que a fonte falhou em duas execuções seguidas, **Quando** a terceira também falha, **Então** há um alerta com o problema, o impacto, o motivo e a próxima ação.
3. **Dado** que o alerta já foi gerado, **Quando** a fonte continua falhando, **Então** ele não se repete.
4. **Dado** que o alerta está aberto, **Quando** o dado que faltava chega, **Então** a série fica vigente e o alerta deixa de estar aberto.
5. **Dado** que a fonte falhou duas vezes e depois respondeu, **Quando** ela falha de novo, **Então** a contagem recomeça em 1.

---

### User Story 2 - Mostrar o comportamento à banca (Priority: P1)

O autor executa um comando e mostra, em poucos segundos, como o sistema reage a uma queda longa, à volta da fonte e a um valor divergente.

**Why this priority**: o cenário do case tem uma única falha, então ele não mostra a falha persistente.

**Independent Test**: executar o comando em uma cópia nova do repositório e comparar a saída com a tabela abaixo.

**Acceptance Scenarios**:

1. **Dado** que o CDI de 10/06/2026 está gravado, com 0,040%, **Quando** o comando é executado, **Então** mostra estas execuções, nesta ordem:

   | Data e hora simuladas | O que a fonte faz | O que a demonstração mostra |
   |---|---|---|
   | 11/06/2026 18:00 | Indisponível | Falha 1 de 3: só registra |
   | 11/06/2026 18:30 | Indisponível | Falha 2 de 3: só registra |
   | 11/06/2026 19:00 | Indisponível | Falha 3 de 3: alerta, com impacto, motivo e ação |
   | 11/06/2026 19:30 | Indisponível | Continua falhando: já avisado, não repete |
   | 11/06/2026 20:00 | Envia 11/06 com 0,041% | CDI vigente, com 0,041%; alerta encerrado |
   | 12/06/2026 18:00 | Envia 12/06 com 0,042% e, de novo, 11/06, agora com 0,045% | CDI vigente, com 0,042%; alerta de conflito na hora; 11/06 continua com 0,041% |

2. **Dado** que a demonstração começou, **Quando** a saída aparece, **Então** a primeira linha avisa que os horários, as falhas e os valores depois de 10/06/2026 foram criados por nós e não fazem parte do case.
3. **Dado** que a fonte está fora do ar, **Quando** cada execução é mostrada, **Então** o CDI exibido continua 0,040%, referência 10/06/2026, como atrasado.

### Edge Cases

- A janela termina com o alerta de falha persistente já gerado: não há um segundo alerta para a mesma referência.
- A janela termina com menos de três falhas seguidas e sem o dado: vale a regra que já existe, com o alerta no fim do dia.
- A fonte responde, mas sem a referência esperada: não conta como falha e interrompe a sequência. O fim da janela cobre esse caso.
- A chamada é recusada ou a resposta vem fora do contrato: alerta na hora, sem esperar três execuções.
- A fonte passa de indisponível a recusar a chamada depois de o alerta já ter sido gerado: não há outro alerta, porque falta o mesmo dado. A visão da operação mostra o motivo e a ação atuais.
- O dado que faltava chega com valores divergentes: nada é gravado, e o alerta de conflito substitui o de ausência, sem dizer que o dado chegou.
- Uma série falha e a outra não: cada uma tem a própria contagem.
- O comando é executado várias vezes: o resultado é sempre o mesmo, porque nada fica guardado entre execuções.

## Requirements *(mandatory)*

### Functional Requirements

Todos são extras deste projeto.

- **FR-001**: O sistema DEVE gerar o alerta de referência ausente na terceira execução seguida com a fonte indisponível, contada por série e por referência esperada.
- **FR-002**: Uma falha isolada ou duas seguidas DEVEM ser registradas e NÃO PODEM gerar alerta antes do fim da janela.
- **FR-003**: Cada problema DEVE gerar um único alerta, mesmo que a falha continue ou que a janela termine depois.
- **FR-004**: Conflito de valores, chamada recusada e resposta fora do contrato DEVEM alertar na própria execução em que aparecem, exceto quando a falta do mesmo dado já foi avisada (FR-003).
- **FR-005**: Quando o dado que faltava chega, o alerta DEVE deixar de estar aberto.
- **FR-006**: Um comando separado DEVE mostrar a sequência da User Story 2, com data e hora, resultado, situação do CDI e alerta, quando houver.
- **FR-007**: A demonstração DEVE usar a mesma coleta, as mesmas regras e o mesmo armazenamento do painel. Só a fonte e o horário são simulados.
- **FR-008**: A demonstração DEVE identificar os dados criados por nós, que ficam separados dos exemplos do anexo.
- **FR-009**: A saída de terminal exigida pelo case, as páginas e os registros do servidor NÃO PODEM mudar.
- **FR-010**: A entrega DEVE incluir verificações automatizadas da contagem de falhas, da não repetição do alerta, da recuperação e da sequência completa.

### Key Entities

- **Execução simulada**: data, hora e resposta da fonte em um passo da demonstração. Existe só na demonstração.
- **Sequência de falhas**: quantas execuções seguidas terminaram com a fonte indisponível, por série e referência esperada. É calculada a partir das coletas gravadas.
- **Alerta**: já existe. Passa a poder surgir antes do fim da janela.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A demonstração mostra as 6 execuções e exatamente 2 alertas: um de falha persistente e um de conflito.
- **SC-002**: O primeiro alerta aparece na terceira falha, 1 hora simulada depois da primeira.
- **SC-003**: A demonstração termina em menos de 10 segundos, sem rede nem credenciais.
- **SC-004**: Dez execuções do comando produzem saídas idênticas.
- **SC-005**: A saída exigida pelo case continua idêntica, e a visão da operação continua com 1 alerta e 3 coletas.

## Assumptions

- O limite de 3 execuções e o intervalo de 30 minutos são premissas nossas, registradas no system design.
- A partir das 18:00, horário escolhido para a demonstração, o CDI do dia já é esperado. Por isso ele aparece como atrasado desde a primeira falha, embora o alerta só venha na terceira.
- O conflito acontece na coleta do dia seguinte porque, com o dado do dia já gravado, o coletor não chama mais a fonte. Uma revisão só é percebida quando a fonte reenvia uma referência já gravada.
- O ponto de partida é a resposta do CDI de 10/06/2026 do anexo. O que vem depois foi criado por nós.
- Cada execução simulada representa o resultado final dela, já depois das tentativas com espera curta.
- Ficam fora: envio por e-mail ou chat, aviso de normalização enviado à operação, agendador real, tentativas com espera dentro da mesma execução, tentativa da manhã seguinte, demonstração nas páginas e publicação no GCP.
