# Feature Specification: Visões do comercial e da operação

**Feature Branch**: `feat/visoes-comercial-operacao`

**Created**: 2026-12-16

**Status**: Aprovada pelo autor em 2026-12-16

**Input**: User description: "Um painel com a visão do comercial, com texto pronto para o cliente, e outro com a visão da operação, com alertas que dizem o que fazer e o registro das coletas."

**Origem**: extra (P3) deste projeto, proposto pelo autor. Nenhum requisito exigido pelo case depende desta entrega. As regras de coleta e de status são as da [especificação 001](../001-ultimo-valor-confiavel/spec.md), e as de alerta são as do [system design](../../docs/system-design/README.md#alertas).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Informar o cliente sem esquecer a ressalva (Priority: P1)

Uma pessoa da equipe comercial vai enviar o CDI a um cliente. Ela copia um texto pronto, que já traz o valor, a referência e, se o dado está atrasado, a ressalva.

**Why this priority**: hoje a página pede que a pessoa informe a data de referência. Com o texto pronto, a data vai junto, e cai o risco de citar um dado antigo como atual.

**Independent Test**: abrir a visão do comercial no fim do dia 2, copiar o texto de cada série e comparar com os cenários abaixo.

**Acceptance Scenarios**:

1. **Dado** que o CDI está atrasado, **Quando** a pessoa copia o texto, **Então** recebe: "CDI diário: 0,040%, referência 10/06/2026. A atualização de 11/06/2026 ainda não está disponível. (Dados fictícios)"
2. **Dado** que o IPCA está vigente, **Quando** a pessoa copia o texto, **Então** recebe: "IPCA mensal: 0,35%, referência 05/2026. (Dados fictícios)"
3. **Dado** que o texto foi copiado, **Quando** a cópia termina, **Então** a página confirma, de forma visível e por leitor de tela.
4. **Dado** que uma série não tem valor confiável, **Quando** a página é aberta, **Então** não há texto nem botão de copiar para ela.

---

### User Story 2 - Saber se é preciso agir (Priority: P1)

Uma pessoa da operação abre a visão dela e vê os problemas que exigem ação, com o impacto, o motivo e o próximo passo.

**Why this priority**: um aviso que só diz "erro" obriga a investigar do zero. O impacto e a ação dizem se é urgente e por onde começar.

**Independent Test**: abrir a visão da operação no fim do dia 2 e encontrar exatamente um alerta, o do CDI de 11/06/2026.

**Acceptance Scenarios**:

1. **Dado** o cenário do fim do dia 2, **Quando** a visão é aberta, **Então** há um único alerta: o CDI de 11/06/2026 não foi recebido; o painel mostra 0,040%, referência 10/06/2026, como atrasado; a fonte estava indisponível; a ação é verificar a fonte e, se a falha continuar, avisar a equipe comercial.
2. **Dado** que a fonte enviou outro valor para uma referência já gravada, **Quando** a visão é aberta, **Então** o alerta mostra o valor gravado, o recebido, que o gravado foi mantido e que é preciso conferir na publicação oficial.
3. **Dado** que a fonte recusou a chamada ou enviou itens fora do contrato, **Quando** a visão é aberta, **Então** o alerta pede para verificar a última versão publicada e se o contrato da fonte mudou.
4. **Dado** que a referência que faltava chegou, **Quando** a visão é aberta, **Então** o alerta dela não aparece mais.
5. **Dado** que não há problema que exija ação, **Quando** a visão é aberta, **Então** ela diz isso claramente.

---

### User Story 3 - Entender o que aconteceu nas coletas (Priority: P2)

A operação vê cada coleta feita e o que foi aproveitado dela, e encontra os mesmos fatos no registro do sistema.

**Why this priority**: comprova na tela as duas exigências do case: o repetido não duplica, e a falha não apaga o último valor.

**Independent Test**: abrir a visão da operação no fim do dia 2 e comparar as três coletas com a tabela abaixo e com o registro do sistema.

**Acceptance Scenarios**:

1. **Dado** o cenário do fim do dia 2, **Quando** a visão é aberta, **Então** as coletas aparecem da mais recente para a mais antiga:

   | Data | Série | Resultado | Novas | Repetidas | Conflitos | Rejeitadas |
   |---|---|---|---|---|---|---|
   | 11/06/2026 | CDI | Fonte indisponível | 0 | 0 | 0 | 0 |
   | 10/06/2026 | IPCA | Sucesso | 1 | 0 | 0 | 0 |
   | 10/06/2026 | CDI | Sucesso | 1 | 1 | 0 | 0 |

2. **Dado** que uma coleta terminou, **Quando** o registro do sistema é consultado, **Então** há uma entrada com a série, a data, o resultado e as mesmas quantidades da tela.
3. **Dado** que há um alerta no fim do dia, **Quando** o registro do sistema é consultado, **Então** há uma única entrada para ele, com o impacto e a ação.

---

### User Story 4 - Separar problema do painel de problema da fonte (Priority: P2)

Quem publica ou monitora o painel consulta um endereço de saúde e sabe se o painel consegue ler os dados, sem depender do que aparece na tela.

**Why this priority**: a página responde com sucesso mesmo quando a consulta falha, então uma checagem automática não percebe o problema. O case também pede para separar falha da fonte de problema na versão publicada.

**Independent Test**: consultar o endereço com os dados disponíveis, com o CDI atrasado e com a consulta falhando.

**Acceptance Scenarios**:

1. **Dado** o fim do dia 2, com o CDI atrasado por falha da fonte, **Quando** o endereço é consultado, **Então** ele responde que o painel está saudável.
2. **Dado** que os dados gravados não podem ser lidos, **Quando** o endereço é consultado, **Então** ele responde com código de indisponível, sem detalhes técnicos.

### Edge Cases

- A cópia é bloqueada pelo navegador: o texto continua visível para ser selecionado, e a página avisa.
- Uma única falha da fonte, antes do fim do dia: aparece na lista de coletas, mas não gera alerta.
- A referência esperada não foi gravada porque veio com valores divergentes: há um alerta só, o do conflito.
- O mesmo conflito chega em várias coletas: há um alerta só.
- A consulta falha: a visão da operação mostra a mesma mensagem da visão do comercial, e nunca "nenhum problema".

## Requirements *(mandatory)*

### Functional Requirements

Todos são extras deste projeto.

- **FR-001**: O painel DEVE ter uma visão do comercial, na página inicial, e uma da operação, em página própria, com navegação entre as duas.
- **FR-002**: A visão do comercial DEVE oferecer, para cada série com valor, um texto visível e um botão que o copia.
- **FR-003**: O texto DEVE conter série, valor, unidade, referência, o aviso de dados fictícios e, se a série estiver atrasada, a ressalva com a referência que falta. Ele NÃO PODE citar o motivo interno da falha.
- **FR-004**: Uma série sem valor confiável NÃO PODE ter texto para copiar.
- **FR-005**: A visão da operação DEVE mostrar um alerta por problema que exige ação: referência esperada que não chegou até o fim do dia, conflito de valores, chamada recusada e itens fora do contrato.
- **FR-006**: Cada alerta DEVE trazer o problema, o impacto no painel, o motivo e a próxima ação.
- **FR-007**: A visão da operação DEVE listar as coletas com data, série, resultado e quantidades de observações novas, repetidas, em conflito e rejeitadas.
- **FR-008**: O sistema DEVE registrar cada coleta e cada alerta do fim do dia em formato estruturado, com os mesmos dados da tela.
- **FR-009**: Abrir ou recarregar qualquer visão NÃO PODE iniciar coleta, gravar dados nem repetir registros de alerta.
- **FR-010**: As telas DEVEM mostrar só dados do cenário do case, com o aviso de dados fictícios. Conflitos e erros criados por nós ficam apenas nos testes.
- **FR-011**: As duas visões DEVEM ser legíveis a partir de 360 px de largura, por leitor de tela e sem depender só da cor.
- **FR-012**: A saída de terminal exigida pelo case NÃO PODE mudar.
- **FR-013**: A entrega DEVE incluir verificações automatizadas do texto para o cliente, de cada tipo de alerta e da lista de coletas.

- **FR-014**: O sistema DEVE ter um endereço de saúde que responde com sucesso quando os dados gravados podem ser lidos e com código de indisponível quando não podem. Uma série atrasada NÃO PODE ser tratada como painel indisponível.

### Key Entities

- **Coleta**: já existe. Passa a guardar também quantas observações foram novas e quantas repetidas.
- **Alerta**: problema que exige ação, com impacto, motivo e próximo passo. É calculado a partir dos dados gravados, como o status, e não fica gravado.
- **Texto para o cliente**: frase calculada a partir da situação da série.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: No fim do dia 2, os dois textos copiados são idênticos aos dos cenários de aceite.
- **SC-002**: A pessoa copia o texto de uma série com 1 clique.
- **SC-003**: No fim do dia 2, a visão da operação mostra exatamente 1 alerta e 3 coletas.
- **SC-004**: 100% dos alertas trazem impacto e próxima ação.
- **SC-005**: Abrir as duas visões 10 vezes não cria nenhuma coleta nem registro de alerta.
- **SC-006**: Nas duas visões, a avaliação automática de acessibilidade não aponta erros, e não há rolagem horizontal da página em 360 px.
- **SC-007**: O endereço de saúde acerta os 3 casos: série atrasada, dados disponíveis e consulta com falha.

## Assumptions

- O cenário representa o fim do dia 2, quando a janela de coleta já terminou. Por isso a falta do CDI de 11/06/2026 exige ação, e não é só uma falha isolada.
- A equipe comercial não recebe notificação: ela não pode resolver a falha. O painel a ajuda na hora de usar o número.
- As duas visões são abertas, sem login, porque os dados são fictícios. Em uso real, a da operação exigiria permissão.
- Um conflito fica em aberto, porque a correção é manual e está fora desta entrega.
- Ficam fora: envio por e-mail ou chat, aviso de normalização, histórico de alertas, resolver conflito pela tela, gráficos e publicação no GCP. O envio por e-mail continua no PRD (RF-17), na etapa do GCP, a partir dos registros desta entrega.
