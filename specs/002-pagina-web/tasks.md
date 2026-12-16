---
description: "Tarefas da entrega: página web do painel"
---

# Tasks: Página web do painel

**Input**: documentos em `specs/002-pagina-web/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: obrigatórios (FR-009 e princípio III da constituição). Cada teste é escrito antes e visto falhar.

**Organization**: por história de usuário, na ordem de prioridade da especificação.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: pode ser feita em paralelo, em arquivos diferentes e sem depender de tarefa incompleta da mesma fase
- **[Story]**: história da especificação

## Phase 1: Setup

- [X] T001 Criar tests/apoio/tsx.ts, que converte `.tsx` com o TypeScript já instalado, e carregá-lo com `--import` no script `test` de package.json, conforme research.md (item 5); os 54 testes atuais continuam passando

---

## Phase 2: Foundational

**⚠️ Bloqueia todas as histórias.** A saída de terminal não pode mudar.

- [X] T002 [P] Mover o processamento de `COLETAS` de scripts/saida-dia-2.ts para uma função em src/containers/painel.ts, usada pelo script; tests/cenario/cenario.test.ts continua passando sem alteração
- [X] T003 [P] Exportar de src/common/utils/formatacao.ts o nome da série e o texto do status, sem mudar `formatarPainel`, com verificação em tests/textos/formatacao.test.ts

**Checkpoint**: `npm run saida` imprime o mesmo texto de antes.

---

## Phase 3: User Story 1 - Consultar o painel no navegador (Priority: P1) 🎯 MVP

**Goal**: a página mostra a mesma consulta do terminal no fim do dia 2.

**Independent Test**: abrir `/` e comparar com `npm run saida`.

- [X] T004 [US1] Escrever tests/paginas/pagina.test.ts e confirmar que falha: com o painel do cenário, o conteúdo tem todos os campos de contracts/pagina.md e os textos são os das funções do terminal; 10 consultas não chamam a fonte de novo nem alteram observações
- [X] T005 [US1] Implementar src/containers/painel-web.ts, conforme research.md (item 2): preparar recebe como criar o painel, para ser testável, e só a consulta é exposta à página
- [X] T006 [US1] Implementar src/components/cartao-serie.tsx e src/components/situacao-atual.tsx com `SituacaoSerie.indicador`, `SituacaoSerie.ultima`, `SituacaoSerie.status`, `SituacaoSerie.motivo` e a orientação (data-model.md) e a estrutura de contracts/pagina.md
- [X] T007 [US1] Implementar src/instrumentation.ts, que prepara o cenário uma vez quando o servidor inicia
- [X] T008 [US1] Implementar src/app/page.tsx: título, aviso, data e as séries dentro de `<Suspense>`, com `connection()`, conforme research.md (item 3)
- [X] T009 [US1] Escrever tests/paginas/servidor.e2e.ts, que inicia o servidor do build em uma porta livre, faz 10 visitas, confere os campos e uma única preparação, e encerra o servidor mesmo se falhar; criar o script `test:pagina` em package.json e executá-lo depois do build em .github/workflows/ci.yml

**Checkpoint**: página funcionando com os dados do cenário.

---

## Phase 4: User Story 2 - Entender o status em qualquer dispositivo (Priority: P2)

**Goal**: o atraso é percebido sem depender de cor, tela ou visão.

**Independent Test**: abrir em 360 px e em escala de cinza, e rodar a avaliação de acessibilidade.

- [X] T010 [US2] Acrescentar a tests/paginas/pagina.test.ts e confirmar que falha: um `h1`, um `h2` por série, seção identificada pelo `h2`, rótulos e valores em `dl` e status escrito
- [X] T011 [US2] Ajustar a estrutura em src/components/cartao-serie.tsx e escrever os estilos em src/common/styles/globals.css, com contraste mínimo de 4,5:1
- [X] T012 [US2] Verificar no Chrome, conforme specs/002-pagina-web/quickstart.md (cenários 4 a 6): 360 px sem rolagem horizontal, escala de cinza e Lighthouse sem erros de acessibilidade

---

## Phase 5: User Story 3 - Não ser enganado por uma falha (Priority: P2)

**Goal**: na falha, a página avisa e não mostra valores.

**Independent Test**: simular a falha da consulta e uma série sem observações, com dados criados por nós.

- [X] T013 [US3] Acrescentar a tests/paginas/pagina.test.ts e confirmar que falham: consulta com erro, preparação com erro, série sem dados ao lado de uma com dados, outro motivo de atraso e recuperação ao consultar de novo; nenhum detalhe técnico aparece
- [X] T014 [US3] Implementar src/components/consulta-indisponivel.tsx e o tratamento do erro em src/components/situacao-atual.tsx, com registro no log
- [X] T015 [US3] Tratar a falha da preparação em src/instrumentation.ts, conforme research.md (item 4), e conferir no servidor real que a página mostra a mensagem em vez do erro 500

---

## Phase 6: Polish & Cross-Cutting Concerns

- [X] T016 [P] Atualizar README.md: como abrir a página, `npm run test:pagina`, `src/components` na estrutura e retirada de "provisória"
- [X] T017 [P] Atualizar docs/notas-de-decisoes.md com as decisões da página
- [X] T018 Executar specs/002-pagina-web/quickstart.md em uma cópia limpa do repositório

---

## Phase 7: Explicação do status vigente

**Goal**: deixar claro para a equipe comercial o que "vigente" significa (FR-010, US1/AC2). Pedido do autor na revisão.

- [X] T019 [US1] Acrescentar a explicação esperada em tests/paginas/pagina.test.ts, só para a série vigente, e confirmar que falha
- [X] T020 [US1] Mostrar a explicação em src/components/cartao-serie.tsx, com estilo em src/common/styles/globals.css, sem mudar a saída de terminal

---

## Dependencies & Execution Order

- Phase 1 → Phase 2 → US1 → US2 e US3 → Polish
- T004 depende de T001 a T003; T005 a T008 são sequenciais e fazem T004 passar
- T009 depende de T005 a T008
- US2 e US3 alteram tests/paginas/pagina.test.ts, então são feitas em sequência
- Paralelo possível: T002 com T003 e T016 com T017

## Execução

Sem divisão entre agentes: são poucos arquivos, e quase todas as tarefas dependem da anterior. O ganho não compensaria a integração. O orquestrador implementa e valida.

## Implementation Strategy

1. **MVP**: fases 1 a 3. A página já mostra a consulta.
2. **Confiabilidade**: US2 e US3.
3. **Fechamento**: documentos, cópia limpa e convergência com a especificação.
