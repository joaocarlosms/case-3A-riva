---
description: "Tarefas da entrega: visual escuro do painel"
---

# Tasks: Visual escuro do painel

**Input**: documentos em `specs/006-visual-escuro/`

**Prerequisites**: plan.md, spec.md, research.md, contracts/

**Tests**: obrigatórios (FR-013). Cada teste é escrito antes e visto falhar. O visual é conferido no Chrome.

**Organization**: por história de usuário. A US4 vem antes da US3, que tem prioridade menor.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: pode ser feita em paralelo, em arquivos diferentes e sem depender de tarefa incompleta da mesma fase
- **[Story]**: história da especificação

## Phase 1: Setup

Nada a fazer: sem dependência ou configuração nova.

---

## Phase 2: Foundational

- [X] T001 Escrever tests/paginas/contraste.test.ts, que lê as cores de src/common/styles/globals.css e confere os valores de contracts/visual.md e o FR-010; confirmar que falha
- [X] T002 Trocar as cores e os estilos gerais em src/common/styles/globals.css: página, navegação, foco, botões e tabela

---

## Phase 3: User Story 1 - Reconhecer a situação de longe (Priority: P1) 🎯 MVP

**Goal**: valor, situação e alerta visíveis antes dos detalhes.

**Independent Test**: abrir as visões do comercial e da operação em 1366 × 768.

- [X] T003 [US1] Acrescentar a tests/paginas/operacao.test.ts a etiqueta "ALERTA ABERTO", ausente quando não há alerta, e a tests/paginas/servidor.e2e.ts o novo aviso nas duas visões; confirmar que falham
- [X] T004 [US1] Alterar src/components/lista-alertas.tsx e os estilos de cartão de série, alerta, série sem dados e consulta indisponível em src/common/styles/globals.css, conforme contracts/visual.md
- [X] T005 [US1] Trocar o aviso e tirar a navegação de dentro do conteúdo em src/app/page.tsx, src/app/operacao/page.tsx e src/app/demonstracao/page.tsx

**Checkpoint**: as duas visões têm o novo visual, com os mesmos dados.

---

## Phase 4: User Story 2 - Acompanhar a queda da fonte na linha do tempo (Priority: P1)

**Goal**: momento, sequência e as duas visões na mesma tela.

**Independent Test**: percorrer os sete momentos em 1366 × 768.

- [X] T006 [US2] Alterar tests/paginas/demonstracao-web.test.ts: resumos, marca de cada momento, trecho tracejado e três marcas de falha, conforme contracts/visual.md; confirmar que falha
- [X] T007 [US2] Acrescentar o resumo curto a src/common/utils/texto-demonstracao.ts e alterar src/components/linha-do-tempo.tsx e src/components/visao-demonstracao.tsx
- [X] T008 [US2] Montar as duas colunas em src/common/styles/globals.css, com o aviso antes da linha do tempo em telas estreitas

---

## Phase 5: User Story 4 - Ver a operação ser avisada (Priority: P1)

**Goal**: a notificação aparece só quando o alerta é novo.

**Independent Test**: percorrer os sete momentos e encontrar duas notificações.

- [X] T009 [US4] Acrescentar a tests/paginas/demonstracao-web.test.ts os momentos com e sem notificação, o texto "Envio simulado" e o registro igual ao do sistema, e a tests/paginas/operacao.test.ts que a visão da operação não tem notificação; confirmar que o primeiro falha
- [X] T010 [US4] Implementar src/components/notificacao-simulada.tsx e incluí-la em src/components/visao-demonstracao.tsx, com estilos em src/common/styles/globals.css

---

## Phase 6: User Story 3 - Avançar com as setas do teclado (Priority: P2)

**Goal**: trocar de momento com as setas.

**Independent Test**: ir do início ao fim com seis toques.

- [X] T011 [US3] Implementar src/components/setas-do-teclado.tsx, que aciona os links existentes, e incluí-lo em src/components/linha-do-tempo.tsx
- [X] T012 [US3] Verificar no Chrome as setas, os extremos, Alt com seta e os toques seguidos

---

## Phase 7: Polish & Cross-Cutting Concerns

- [X] T013 Verificar no Chrome as três páginas: 1366 × 768, 360 px, escala de cinza, série sem dados, consulta indisponível, pedidos de rede e Lighthouse
- [X] T014 [P] Atualizar README.md e docs/system-design/README.md com a notificação simulada
- [X] T015 Executar specs/006-visual-escuro/quickstart.md em uma cópia limpa do repositório
- [X] T016 [US4] Trocar a notificação por um botão com ícone de sino em src/components/notificacao-simulada.tsx, com teste em tests/paginas/demonstracao-web.test.ts (pedido do autor depois de ver a tela)
- [X] T017 [US4] Mostrar o sino com a mensagem na barra do topo da visão da operação: src/components/notificacoes-no-topo.tsx, src/components/navegacao.tsx e src/app/operacao/page.tsx, com testes em tests/paginas/operacao.test.ts e tests/paginas/servidor.e2e.ts (pedido do autor)

---

## Dependencies & Execution Order

- Phase 2 → US1 → US2 → US4 → US3
- T002 depende de T001; T004 e T005 de T003; T007 de T006; T008 de T007; T010 de T009; T012 de T011
- T013 e T015 dependem de todas as histórias
- As histórias alteram a mesma folha de estilos, então são feitas em sequência

## Execução

Sem divisão entre agentes: quase tudo passa por `globals.css`. O orquestrador implementa e valida.

## Implementation Strategy

1. **MVP**: cores e US1, com as duas visões do case.
2. **Demonstração**: US2, US4 e US3.
3. **Fechamento**: Chrome, documentos, cópia limpa e convergência.
