# Feature Specification: Visual escuro do painel

**Feature Branch**: `feat/visual-escuro`

**Created**: 2026-12-16

**Status**: Aprovada pelo autor em 2026-12-16

**Input**: User description: "Aplicar ao restante do sistema o visual do protótipo da página de demonstração e simular a operação recebendo o alerta."

**Origem**: extra (P3) deste projeto, pedido pelo autor depois de ver um protótipo. O case não avalia design visual, e nenhum requisito exigido depende desta entrega. Regras, dados e textos são os das especificações [003](../003-visoes-comercial-operacao/spec.md) e [005](../005-pagina-demonstracao/spec.md), salvo os dois textos citados aqui.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Reconhecer a situação de longe (Priority: P1)

Em uma reunião ou projeção, a pessoa identifica o valor, a situação de cada série e se há alerta antes de ler os detalhes.

**Why this priority**: é o ganho que justifica a mudança. Um visual novo que não ajuda a ler seria só enfeite.

**Independent Test**: abrir as três páginas em 1366 × 768 e conferir se valor, situação e alerta têm destaque e se a mesma cor tem sempre o mesmo significado.

**Acceptance Scenarios**:

1. **Dado** o fim do dia 2, **Quando** a visão do comercial é aberta, **Então** cada série aparece em um cartão com a situação em uma etiqueta no canto e o valor em destaque.
2. **Dado** o fim do dia 2, **Quando** a visão da operação é aberta, **Então** o alerta do CDI aparece com a etiqueta "ALERTA ABERTO", antes da lista de coletas.
3. **Dado** qualquer página, **Quando** uma cor de situação é usada, **Então** ela tem um único significado, vigente, atrasado ou alerta, e vem sempre com o texto.
4. **Dado** que uma série não tem dados ou que a consulta falhou, **Quando** a página é aberta, **Então** a mensagem é tão legível quanto as demais e não usa a cor de vigente.

---

### User Story 2 - Acompanhar a queda da fonte na linha do tempo (Priority: P1)

Na demonstração, a pessoa vê ao mesmo tempo o momento atual, o que já aconteceu e o que o comercial e a operação veem.

**Why this priority**: é a página usada na apresentação.

**Independent Test**: percorrer os sete momentos em 1366 × 768, sem rolar a página.

**Acceptance Scenarios**:

1. **Dado** qualquer momento, **Quando** ele é mostrado em 1366 × 768, **Então** o aviso, os dois cartões, a linha do tempo e os controles cabem na tela.
2. **Dado** que a fonte falhou, **Quando** o momento é mostrado, **Então** três marcas indicam quantas falhas seguidas houve, até o limite de 3, junto do texto.
3. **Dado** o trecho em que a fonte esteve fora do ar, **Quando** a linha do tempo é mostrada, **Então** ele aparece tracejado, com legenda.
4. **Dado** que a série está atrasada, **Quando** o cartão do comercial é mostrado, **Então** a orientação para informar a data de referência continua visível.

---

### User Story 3 - Avançar com as setas do teclado (Priority: P2)

O autor troca de momento com as setas, sem precisar acertar o botão.

**Why this priority**: facilita a apresentação, mas os links já permitem percorrer tudo.

**Independent Test**: abrir a demonstração e percorrer os momentos só com as setas.

**Acceptance Scenarios**:

1. **Dado** um momento intermediário, **Quando** a pessoa aperta a seta para a direita ou para a esquerda, **Então** vai ao momento seguinte ou ao anterior, e o endereço acompanha.
2. **Dado** o primeiro ou o último momento, **Quando** a seta aponta para fora da sequência, **Então** nada muda.
3. **Dado** que a tecla é usada com Alt, Ctrl, Shift ou Meta, **Quando** a pessoa aciona um atalho do navegador, **Então** a página não interfere.

### User Story 4 - Ver a operação ser avisada (Priority: P1)

Na demonstração, a pessoa vê a notificação chegar à operação e o registro que a gerou, e percebe que um alerta aberto não gera um novo aviso a cada falha.

**Why this priority**: a página mostra o alerta aberto, mas não mostra alguém sendo avisado.

**Independent Test**: percorrer os sete momentos e conferir em quais há notificação.

**Acceptance Scenarios**:

1. **Dado** o momento das 19:00 de 11/06, **Quando** ele é mostrado, **Então** há um botão de notificação, com ícone de sino, data e hora, acima do alerta aberto.
2. **Dado** o momento das 19:30, **Quando** ele é mostrado, **Então** o alerta continua aberto e não há notificação.
3. **Dado** o momento de 12/06, **Quando** ele é mostrado, **Então** há uma notificação do valor divergente.
4. **Dado** os demais momentos, **Quando** são mostrados, **Então** não há notificação.
5. **Dado** uma notificação fechada, **Quando** a pessoa aciona o botão, **Então** a mensagem se abre, com o problema e o aviso de envio simulado.
6. **Dado** uma notificação aberta, **Quando** a pessoa pede para ver o registro, **Então** aparece a linha que o sistema escreveria para aquele alerta.
7. **Dado** o fim do dia 2, **Quando** a visão da operação é aberta, **Então** a barra do topo mostra o sino com "CDI de 11/06/2026 não foi recebido", e o alerta aberto continua na página.

### Edge Cases

- Celular de 360 px: tudo fica em uma coluna, e o aviso de dados criados por nós vem antes da linha do tempo.
- Vários alertas ao mesmo tempo: cada um tem o próprio cartão.
- Tabela de coletas maior que a tela: só a tabela rola, como hoje.
- Sem JavaScript no navegador: só o título, o menu e "Consultando os dados..." aparecem, como já acontecia antes desta entrega. O painel precisa de JavaScript.
- Projetor com pouco contraste: o texto principal e os valores têm contraste acima do mínimo.

## Requirements *(mandatory)*

### Functional Requirements

Todos são extras deste projeto.

- **FR-001**: As visões do comercial, da operação e da demonstração DEVEM usar o mesmo visual escuro, com a mesma navegação.
- **FR-002**: Cada cor de situação DEVE ter um único significado em todas as páginas e vir sempre acompanhada de texto.
- **FR-003**: Cada cartão de série DEVE mostrar a situação em uma etiqueta e o valor com maior destaque que os demais textos.
- **FR-004**: Cada alerta DEVE aparecer em um cartão identificado como alerta aberto, com a ação destacada. A ausência de alertas DEVE ser dita por escrito.
- **FR-005**: A demonstração DEVE ter uma linha do tempo vertical, com data, hora e um resumo de cada momento. O resumo DEVE ser calculado a partir do resultado, e não escrito à mão para cada passo.
- **FR-006**: A demonstração DEVE permitir trocar de momento com as setas do teclado, sem interferir nos atalhos do navegador.
- **FR-007**: O visual NÃO PODE incluir gráfico, medidor, animação decorativa ou controle sem função, nem dados que não existam no sistema.
- **FR-008**: O aviso das visões do comercial e da operação DEVE passar a ser "Dados fictícios do case, apenas para demonstração.", porque "Não use com clientes" contradiz o texto para o cliente.
- **FR-009**: Regras, valores, textos que já existem, registros, endereços e saídas de terminal NÃO PODEM mudar.
- **FR-010**: O texto principal e os valores DEVEM ter contraste de pelo menos 7:1, e os demais textos, de pelo menos 4,5:1.
- **FR-011**: As três páginas DEVEM ser legíveis a partir de 360 px, utilizáveis por teclado e leitor de tela, e não depender só da cor.
- **FR-012**: As fontes DEVEM ser as do próprio sistema da pessoa, sem carregar arquivos de terceiros.
- **FR-013**: A entrega DEVE incluir verificações automatizadas das etiquetas, da contagem de falhas, dos resumos da linha do tempo, das notificações e do novo aviso.
- **FR-014**: A demonstração DEVE mostrar uma notificação só nos momentos em que um alerta é novo, em um botão com ícone de sino que abre e fecha a mensagem. A mensagem DEVE ter o texto do próprio alerta e ser identificada como simulada. O alerta aberto NÃO PODE depender desse botão para ser visto.
- **FR-015**: Cada notificação DEVE permitir ver o registro estruturado do alerta, igual ao que o sistema escreveria. Ele aparece só na página e NÃO PODE ir para os registros do servidor.
- **FR-016**: A visão da operação DEVE mostrar, na barra do topo, um botão com ícone de sino e o problema de cada alerta que o sistema registrou no cenário do case. Ao ser acionado, ele abre a mensagem e o registro, identificados como envio simulado. Sem alertas, ou com a consulta indisponível, o botão NÃO PODE aparecer.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: As três páginas mostram os mesmos valores, situações, alertas e coletas de antes.
- **SC-002**: Em 1366 × 768, os sete momentos da demonstração cabem na tela sem rolagem, com a notificação fechada.
- **SC-003**: A pessoa percorre a demonstração com 6 toques na seta para a direita.
- **SC-004**: A avaliação automática de acessibilidade não aponta erros nas três páginas, e o contraste medido atende ao FR-010.
- **SC-005**: Não há rolagem horizontal da página em 360 px.
- **SC-006**: As saídas dos dois comandos de terminal continuam idênticas.
- **SC-007**: Nos 7 momentos, há exatamente 2 notificações: às 19:00 de 11/06 e às 18:00 de 12/06.

## Assumptions

- O protótipo aprovado é a referência visual. As correções combinadas são: trazer de volta a orientação ao comercial e mostrar o aviso antes da linha do tempo no celular.
- O tema escuro é o único. Alternar entre claro e escuro fica fora.
- O autor vai conferir o visual no projetor ou na tela da apresentação, porque o contraste real depende do equipamento.
- No GCP, o monitoramento transformará o registro em mensagem no canal configurado, começando pelo e-mail (RF-17). Pode ser também chat, Telegram ou WhatsApp, por isso a tela não cita um canal fixo. Aqui, só o envio é simulado.
- Ficam fora: envio real, notificação do navegador, logotipo, biblioteca de componentes, gráficos, alternância de tema e mudanças nas regras.
