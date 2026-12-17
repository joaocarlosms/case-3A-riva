# Feature Specification: Página web do painel

**Feature Branch**: `feat/pagina-web`

**Created**: 2026-12-16

**Status**: Aprovada pelo autor em 2026-12-16

**Input**: User description: "Página web que mostra a mesma consulta da saída de terminal no fim do dia 2, com aviso de dados fictícios, legível no celular e sem depender só da cor."

**Origem**: [PRD](../../docs/prd/README.md), requisito RF-15 (extra, P3). Nenhum requisito exigido pelo case depende desta entrega. As regras de status, motivo e orientação são as da [especificação 001](../001-ultimo-valor-confiavel/spec.md) e não mudam aqui.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Consultar o painel no navegador (Priority: P1)

Antes de falar com um cliente, uma pessoa da equipe comercial abre a página e vê o último valor válido de CDI e IPCA, com unidade, referência e status. Se um dado está atrasado, ela vê o motivo e como usar o valor.

**Why this priority**: é o objetivo da página. A equipe comercial não usa o terminal.

**Independent Test**: abrir a página no cenário do fim do dia 2 e comparar cada campo com a saída de terminal.

**Acceptance Scenarios**:

1. **Dado** o cenário do fim do dia 2, **Quando** a página é aberta, **Então** o CDI (diário) aparece com 0,040%, referência 10/06/2026, atrasado por fonte indisponível em 11/06/2026, e com a orientação: "A atualização de 11/06/2026 não chegou. Ao usar este valor, informe a data de referência."
2. **Dado** o mesmo cenário, **Quando** a página é aberta, **Então** o IPCA (mensal) aparece com 0,35%, referência 05/2026, vigente, com a explicação: "Este é o dado mais recente esperado até agora."
3. **Dado** o mesmo cenário, **Quando** a página é aberta, **Então** aparecem o aviso de dados fictícios do case e a data da situação, 11/06/2026.
4. **Dado** que a página está aberta, **Quando** ela é recarregada, **Então** mostra os mesmos dados e nenhuma nova coleta é feita.

---

### User Story 2 - Entender o status em qualquer dispositivo (Priority: P2)

A pessoa identifica se o dado está em dia no computador ou no celular, mesmo que não distinga cores ou use um leitor de tela.

**Why this priority**: um aviso de atraso que passa despercebido leva a citar um dado antigo como atual.

**Independent Test**: abrir a página em uma tela estreita e em escala de cinza, e ler o conteúdo sem estilos visuais.

**Acceptance Scenarios**:

1. **Dado** que o CDI está atrasado, **Quando** a página é vista sem cores, **Então** o atraso continua claro pelo texto.
2. **Dado** uma tela de 360 px de largura, **Quando** a página é aberta, **Então** todo o conteúdo é lido sem rolagem horizontal.
3. **Dado** um leitor de tela, **Quando** ele percorre a página, **Então** cada valor é anunciado junto da sua série e do seu rótulo.

---

### User Story 3 - Não ser enganado por uma falha (Priority: P2)

Se a consulta falhar ou não houver dado, a página diz isso claramente, em vez de mostrar um valor que não pode confirmar.

**Why this priority**: segue o princípio I da constituição: um valor errado é pior do que nenhum valor.

**Independent Test**: simular a falha da consulta e uma série sem observações, com dados criados por nós e identificados como tal.

**Acceptance Scenarios**:

1. **Dado** que os dados gravados não podem ser lidos, **Quando** a página é aberta, **Então** aparece uma mensagem de que a consulta está indisponível, sem valores e sem detalhes técnicos.
2. **Dado** que uma série não tem observação válida, **Quando** a página é aberta, **Então** ela aparece como "sem dados", com a orientação de que não há valor para informar ao cliente, e a outra série continua visível.

### Edge Cases

- O dado está atrasado por outro motivo, como coleta não executada ou valores divergentes: a página mostra o motivo com o mesmo texto do terminal.
- Várias pessoas abrem a página ao mesmo tempo, inclusive logo após o início: todas veem os mesmos dados, e nada é duplicado.
- A consulta volta a funcionar depois de uma falha: recarregar a página mostra os dados, sem reiniciar o painel.
- A preparação do cenário falha quando o painel inicia: a página mostra a consulta indisponível, e é preciso reiniciar o painel. Só se aplica à execução local.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: A página DEVE mostrar, para cada série, nome, periodicidade, último valor válido, unidade, referência e status. (RF-15, extra)
- **FR-002**: Valores, referências, status, motivos e orientações DEVEM ser iguais aos da saída de terminal. (RF-15, extra)
- **FR-010**: Uma série vigente DEVE trazer, só na página, a explicação "Este é o dado mais recente esperado até agora." (premissa)
- **FR-003**: A página DEVE mostrar o aviso de que os dados são fictícios e a data da situação. (RF-15, extra)
- **FR-004**: Abrir ou recarregar a página DEVE apenas consultar os dados gravados, sem chamar a fonte nem gravar. (RNF-02, premissa)
- **FR-005**: O status DEVE ser identificado por texto, e não apenas por cor. (premissa)
- **FR-006**: A página DEVE ser legível a partir de 360 px de largura e por leitor de tela. (premissa)
- **FR-007**: Se a consulta falhar, a página DEVE mostrar uma mensagem clara, sem valores e sem detalhes técnicos. (premissa)
- **FR-008**: Uma série sem observação válida DEVE aparecer como sem dados, sem impedir a exibição da outra. (premissa)
- **FR-009**: A entrega DEVE incluir verificações automatizadas de que a página mostra o cenário do fim do dia 2 e trata a falha da consulta e a série sem dados. (premissa)

### Key Entities

- **Situação da série**: já definida na especificação 001. A página só a exibe e não cria entidades novas.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: No cenário do fim do dia 2, 100% dos campos da página coincidem com os da saída de terminal.
- **SC-002**: Abrir a página 10 vezes não provoca nenhuma coleta nova e não altera nenhuma observação.
- **SC-003**: Em 360 px de largura, não há rolagem horizontal.
- **SC-004**: Uma avaliação automática de acessibilidade não aponta erros, e os textos têm contraste mínimo de 4,5:1.
- **SC-005**: Com uma cópia nova do repositório, uma pessoa abre a página seguindo apenas o README, sem conta em nuvem.

## Assumptions

- A página mostra sempre o cenário fixo do fim do dia 2, e não a data de hoje.
- Na execução local, os dados ficam em memória. As três respostas do anexo são processadas uma única vez, na preparação do cenário, e não a cada visita. No GCP, a coleta será um processo separado.
- O acesso local não exige login. O acesso em uso real está descrito no PRD.
- A saída de terminal continua sendo a entrega exigida e não muda.
- Ficam fora: histórico, gráficos, filtros, login, atualização automática, botão de coletar e publicação no GCP.
