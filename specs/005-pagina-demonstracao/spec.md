# Feature Specification: Página de demonstração

**Feature Branch**: `feat/pagina-demonstracao`

**Created**: 2026-12-16

**Status**: Aprovada pelo autor em 2026-12-16

**Input**: User description: "Integrar ao painel a demonstração da falha persistente."

**Origem**: extra (P3) deste projeto, pedido pelo autor. Nenhum requisito exigido pelo case depende desta entrega. O roteiro e as regras são os da [especificação 004](../004-demonstracao-falha-persistente/spec.md). Esta entrega muda a decisão dela de demonstrar só no terminal.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Ver as duas visões no mesmo momento (Priority: P1)

O autor apresenta a queda da fonte à banca. Em cada momento, a página mostra lado a lado o que o comercial vê e o que a operação vê.

**Why this priority**: o ponto principal é a diferença entre os dois públicos. O comercial vê o atraso desde a primeira falha, e a operação só é chamada na terceira.

**Independent Test**: abrir cada momento e comparar com a tabela abaixo.

**Acceptance Scenarios**:

1. **Dado** o roteiro da demonstração, **Quando** cada momento é aberto, **Então** a página mostra:

   | Momento | O que aconteceu | O comercial vê | A operação vê |
   |---|---|---|---|
   | Início | O CDI de 10/06/2026 está gravado | CDI 0,040%, 10/06/2026, vigente | Nenhum problema exige ação |
   | 11/06 18:00 | Falha 1 de 3: só registra | CDI 0,040%, 10/06/2026, atrasado | Nenhum problema exige ação |
   | 11/06 18:30 | Falha 2 de 3: só registra | CDI 0,040%, 10/06/2026, atrasado | Nenhum problema exige ação |
   | 11/06 19:00 | Falha 3 de 3: alerta para a operação | CDI 0,040%, 10/06/2026, atrasado | CDI de 11/06/2026 não foi recebido |
   | 11/06 19:30 | Continua falhando: já avisado, não repete | CDI 0,040%, 10/06/2026, atrasado | O mesmo alerta, ainda aberto |
   | 11/06 20:00 | Alerta encerrado: o CDI de 11/06/2026 chegou | CDI 0,041%, 11/06/2026, vigente | Nenhum problema exige ação |
   | 12/06 18:00 | O CDI de 12/06/2026 chegou. A fonte também reenviou o de 11/06/2026 com outro valor: alerta na hora | CDI 0,042%, 12/06/2026, vigente | CDI de 11/06/2026 tem valores divergentes; gravado 0,041% mantido |

2. **Dado** que há um alerta aberto, **Quando** o momento é mostrado, **Então** o alerta traz impacto, motivo e ação, com os mesmos textos da visão da operação.
3. **Dado** que a página é aberta, **Quando** ela aparece, **Então** o aviso de que os dados foram criados por nós vem antes de qualquer valor.

---

### User Story 2 - Conduzir a apresentação no próprio ritmo (Priority: P1)

O autor avança, volta ou vai direto a um momento, sem esperar e sem perder o ponto em que estava.

**Why this priority**: perguntas da banca podem pedir um passo anterior. Um avanço automático atrapalharia a explicação.

**Independent Test**: percorrer os sete momentos para a frente e para trás, só com o teclado, e recarregar a página no meio.

**Acceptance Scenarios**:

1. **Dado** um momento intermediário, **Quando** a pessoa avança ou volta, **Então** vê o momento seguinte ou o anterior.
2. **Dado** qualquer momento, **Quando** a pessoa escolhe outro na linha do tempo, **Então** vai direto a ele.
3. **Dado** o primeiro ou o último momento, **Quando** ele é mostrado, **Então** a opção de voltar ou de avançar, respectivamente, aparece desativada, e quem usa o teclado não perde o ponto em que estava.
4. **Dado** um momento aberto, **Quando** a página é recarregada ou o endereço é compartilhado, **Então** o mesmo momento aparece.

### Edge Cases

- O endereço pede um momento que não existe: a página mostra o início.
- A preparação da demonstração falha: só esta página avisa que está indisponível. As visões do comercial e da operação e o endereço de saúde continuam funcionando.
- A preparação do cenário do case falha: a demonstração não mostra dados no lugar dele nem esconde a falha nas outras páginas.
- Várias pessoas abrem a página ao mesmo tempo: cada uma navega no próprio ritmo.

## Requirements *(mandatory)*

### Functional Requirements

Todos são extras deste projeto.

- **FR-001**: O painel DEVE ter uma página própria para a demonstração, com acesso pela navegação e separada das visões do comercial e da operação.
- **FR-002**: A página DEVE avisar, antes de qualquer valor, que os horários, as falhas e os valores depois de 10/06/2026 foram criados por nós e não fazem parte do case.
- **FR-003**: A página DEVE mostrar os sete momentos em uma linha do tempo e indicar qual está aberto.
- **FR-004**: A pessoa DEVE poder avançar, voltar e escolher qualquer momento. Cada momento DEVE ter endereço próprio.
- **FR-005**: Cada momento DEVE mostrar o que aconteceu na execução, o que o comercial vê e os alertas abertos para a operação.
- **FR-006**: Os resultados DEVEM vir do mesmo roteiro do comando de terminal e das mesmas regras, coleta e armazenamento do painel. Eles NÃO PODEM ser escritos à mão na página.
- **FR-007**: Abrir a página ou navegar nela NÃO PODE iniciar coleta nem gravar dados.
- **FR-008**: Os dados da demonstração NÃO PODEM aparecer nas visões do comercial e da operação, nos registros do servidor nem na saída do case.
- **FR-009**: O texto para o cliente DEVE aparecer sem botão de copiar, para que um valor criado por nós não seja levado adiante.
- **FR-010**: Uma falha na demonstração NÃO PODE afetar as outras páginas nem o endereço de saúde.
- **FR-011**: A página DEVE ser legível a partir de 360 px de largura, utilizável por teclado e leitor de tela, e não depender só da cor.
- **FR-012**: O comando de terminal da demonstração DEVE continuar com a mesma saída.
- **FR-013**: A entrega DEVE incluir verificações automatizadas dos sete momentos, da navegação e do isolamento dos dados do case.

### Key Entities

- **Momento**: ponto da linha do tempo, com data e hora simuladas, o que aconteceu na execução, a situação da série e os alertas abertos. É calculado quando o servidor inicia.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Os 7 momentos mostram exatamente o que está na tabela da User Story 1.
- **SC-002**: A pessoa percorre a demonstração do início ao fim com 6 ações de avançar, e vai a qualquer momento com 1 ação.
- **SC-003**: Depois de percorrer os 7 momentos 10 vezes, a visão da operação continua com 1 alerta e 3 coletas, e o servidor, com 3 registros de coleta e 1 de alerta.
- **SC-004**: A avaliação automática de acessibilidade não aponta erros, e não há rolagem horizontal da página em 360 px.
- **SC-005**: As saídas dos dois comandos de terminal continuam idênticas.

## Assumptions

- A demonstração trata só do CDI, como no roteiro da entrega 004.
- Em telas estreitas, as duas visões aparecem uma abaixo da outra.
- Nenhum alerta é enviado por e-mail ou chat nesta entrega, e a página informa isso.
- A página serve à apresentação. Em uso real, ela não seria publicada em produção.
- Ficam fora: avanço automático, editar o roteiro pela tela, mais cenários, lista de coletas da demonstração, envio de alerta e publicação no GCP.
