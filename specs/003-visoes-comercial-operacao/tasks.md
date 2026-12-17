---
description: "Tarefas da entrega: visões do comercial e da operação"
---

# Tasks: Visões do comercial e da operação

**Input**: documentos em `specs/003-visoes-comercial-operacao/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: obrigatórios (FR-013 e princípio III da constituição). Cada teste é escrito antes e visto falhar.

**Organization**: por história de usuário, na ordem de prioridade da especificação.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: pode ser feita em paralelo, em arquivos diferentes e sem depender de tarefa incompleta da mesma fase
- **[Story]**: história da especificação

## Phase 1: Setup

Nada a fazer: sem dependência, configuração ou script novo.

---

## Phase 2: Foundational

**⚠️ Bloqueia as histórias 2 e 3.**

- [X] T001 Alterar tests/regras/coleta.test.ts, tests/servicos/repositorio.test.ts e tests/regras/situacao.test.ts para esperar as quantidades da coleta, com a soma igual aos itens recebidos, e a lista de coletas da mais recente para a mais antiga; confirmar que falham
- [X] T002 Implementar `Coleta.novas` e `Coleta.repetidas` (data-model.md) em src/domain/tipos.ts, src/domain/coleta.ts e src/services/repositorio-pglite.ts, e a operação `listarColetas` no repositório

**Checkpoint**: `npm run saida` imprime o mesmo texto de antes.

---

## Phase 3: User Story 1 - Informar o cliente sem esquecer a ressalva (Priority: P1) 🎯 MVP

**Goal**: copiar um texto que já leva a referência e a ressalva.

**Independent Test**: copiar os textos de CDI e IPCA no fim do dia 2 e comparar com a especificação.

- [X] T003 [US1] Escrever tests/textos/texto-cliente.test.ts (vigente, atrasado, sem dados e sem citar o motivo interno) e acrescentar a tests/paginas/pagina.test.ts o texto e o botão por série; confirmar que falham
- [X] T004 [US1] Implementar src/common/utils/texto-cliente.ts conforme "Texto para o cliente" de data-model.md
- [X] T005 [US1] Implementar src/components/copiar-texto.tsx, conforme research.md (item 6), e incluí-lo em src/components/cartao-serie.tsx, com estilos em src/common/styles/globals.css
- [X] T006 [US1] Verificar no Chrome a cópia com 1 clique, o conteúdo copiado, a confirmação e a cópia bloqueada, conforme specs/003-visoes-comercial-operacao/quickstart.md (cenários 1 e 2)

**Checkpoint**: a visão do comercial está completa.

---

## Phase 4: User Story 2 - Saber se é preciso agir (Priority: P1)

**Goal**: a operação vê cada problema com impacto, motivo e ação.

**Independent Test**: abrir `/operacao` no fim do dia 2 e encontrar só o alerta do CDI de 11/06/2026.

- [X] T007 [US2] Escrever tests/regras/alertas.test.ts com os tipos, os motivos e as regras de não repetição de research.md (item 2), inclusive o alerta que some quando a referência chega; confirmar que falha
- [X] T008 [US2] Definir `Alerta` em src/domain/tipos.ts e implementar src/domain/alertas.ts, com `Alerta.tipo`, `Alerta.indicador`, `Alerta.referencia`, `Alerta.situacao`, `Alerta.gravada`, `Alerta.recebidas` e `Alerta.coleta` (data-model.md)
- [X] T009 [US2] Implementar src/common/utils/texto-alerta.ts com problema, impacto, motivo e ação, conforme data-model.md e contracts/paginas.md, com os textos verificados em tests/regras/alertas.test.ts
- [X] T010 [US2] Escrever tests/paginas/operacao.test.ts para os alertas: cenário, nenhum problema e consulta com falha, que não pode dizer "nenhum problema"; confirmar que falha
- [X] T011 [US2] Implementar src/services/consulta-operacao.ts, a consulta em src/containers/painel-web.ts, src/components/lista-alertas.tsx e src/components/visao-operacao.tsx
- [X] T012 [US2] Implementar src/components/navegacao.tsx e src/app/operacao/page.tsx, e incluir a navegação em src/app/page.tsx

**Checkpoint**: as duas visões abrem no navegador.

---

## Phase 5: User Story 3 - Entender o que aconteceu nas coletas (Priority: P2)

**Goal**: lista de coletas na tela e os mesmos fatos no registro.

**Independent Test**: comparar a tabela com a da especificação e com as linhas do registro.

- [X] T013 [US3] Acrescentar a tests/paginas/operacao.test.ts a tabela do cenário e escrever tests/servicos/registro.test.ts conforme contracts/registro.md: campos, `severity`, uma linha por evento, nenhum conteúdo rejeitado e nada escrito sem registrador; confirmar que falham
- [X] T014 [US3] Implementar src/components/tabela-coletas.tsx e os nomes de resultado em src/common/utils/formatacao.ts, e incluir a tabela em src/components/visao-operacao.tsx
- [X] T015 [US3] Implementar src/services/registro.ts e usá-lo em src/services/coletor.ts e src/containers/painel.ts, de forma opcional
- [X] T016 [US3] Registrar os alertas uma vez no fim da preparação, em src/containers/painel-web.ts, conforme research.md (item 5)

---

## Phase 6: User Story 4 - Separar problema do painel de problema da fonte (Priority: P2)

**Goal**: o monitoramento distingue painel indisponível de série atrasada.

**Independent Test**: consultar `/api/saude` nos três casos da especificação.

- [X] T017 [US4] Escrever tests/servicos/saude.test.ts conforme contracts/saude.md: 200 com o CDI atrasado, 503 com falha e sem detalhe técnico no corpo; confirmar que falha
- [X] T018 [US4] Implementar src/services/saude.ts e src/app/api/saude/route.ts

---

## Phase 7: Polish & Cross-Cutting Concerns

- [X] T019 Ampliar tests/paginas/servidor.e2e.ts: as duas páginas, `/api/saude` com 200, três registros de coleta e um de alerta depois de 10 visitas a cada página
- [X] T020 Verificar no Chrome as duas páginas: 360 px sem rolagem horizontal da página, tabela alcançável pelo teclado, escala de cinza e Lighthouse sem erros de acessibilidade
- [X] T021 [P] Atualizar README.md: as duas visões, o registro e o endereço de saúde
- [X] T022 [P] Atualizar docs/decisoes/README.md e docs/system-design/README.md com o que passou a existir
- [X] T023 Executar specs/003-visoes-comercial-operacao/quickstart.md em uma cópia limpa do repositório

---

## Dependencies & Execution Order

- Phase 2 → US2 e US3. US1 e US4 não dependem dela
- US2 → US3: a tabela entra na visão criada na US2
- T008 depende de T007; T009 de T008; T011 de T009 e T010; T012 de T011
- T016 depende de T009 e T015
- Paralelo possível: T021 com T022

## Execução

Sem divisão entre agentes: US1 e US4 são independentes, mas pequenas, e US2 e US3 alteram os mesmos arquivos. O orquestrador implementa e valida.

## Implementation Strategy

1. **MVP**: US1, que já entrega valor ao comercial.
2. **Operação**: base, US2 e US3.
3. **Monitoramento**: US4.
4. **Fechamento**: servidor real, acessibilidade, documentos, cópia limpa e convergência.
