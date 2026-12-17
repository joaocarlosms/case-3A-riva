---
description: "Tarefas da entrega: último valor confiável"
---

# Tasks: Último valor confiável

**Input**: documentos em `specs/001-ultimo-valor-confiavel/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: obrigatórios. FR-013 pede as duas verificações do case, e a constituição (III) exige o teste junto de cada regra.

**Organization**: por história de usuário. A US2 vem antes da US1, porque a consulta precisa de observações já coletadas e sem repetição. As duas são P1.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: pode ser feita em paralelo, em arquivos diferentes e sem depender de tarefa incompleta da mesma fase
- **[Story]**: história da especificação

## Phase 1: Setup

- [X] T001 Instalar `@electric-sql/pglite` na versão exata 0.6.3 e criar o script `saida` (`node scripts/saida-dia-2.ts`) em package.json
- [X] T002 [P] Habilitar `allowImportingTsExtensions` em tsconfig.json, conforme research.md (item 6)

---

## Phase 2: Foundational

**⚠️ Bloqueia todas as histórias.**

- [X] T003 [P] Criar as três respostas do anexo em src/common/mocks/cdi-2026-06-10.json, src/common/mocks/ipca-2026-06-10.json e src/common/mocks/cdi-2026-06-11.json, conforme contracts/api-fonte.md
- [X] T004 [P] Definir em src/domain/tipos.ts as entidades de data-model.md, inclusive os valores de `Coleta.resultado` e de `Situação da série.status` (data-model.md), e as interfaces `Fonte` (buscar uma resposta) e `Repositorio` (listar observações, buscar a coleta mais recente de uma série em uma data, gravar uma coleta com suas observações novas)
- [X] T005 Definir em src/configs/cenario.ts as coletas do dia 1 e do dia 2 e as referências esperadas no fim do dia 2, usando os tipos de T004
- [X] T006 Escrever tests/regras/validacao.test.ts e implementar src/domain/validacao.ts com as regras de `Observação.indicador`, `Observação.referencia`, `Observação.valor` e `Observação.unidade` (data-model.md)

**Checkpoint**: contrato da fonte, tipos e validação prontos.

---

## Phase 3: User Story 2 - Receber o mesmo registro sem duplicar (Priority: P1)

**Goal**: uma única observação por série e referência.

**Independent Test**: processar a resposta do CDI de 10/06/2026 uma e duas vezes e encontrar uma observação.

- [X] T007 [US2] Escrever tests/regras/coleta.test.ts com os três cenários da US2 e a classificação de 503, 429 e 400; confirmar que falha antes da implementação
- [X] T008 [US2] Implementar `processarColeta` em src/domain/coleta.ts: separar novas e repetidas e definir `Coleta.resultado` (data-model.md), sem gravar nada
- [X] T009 [P] [US2] Escrever tests/servicos/repositorio.test.ts: gravar a mesma observação duas vezes mantém uma linha, e o valor lido é número; confirmar que falha antes da implementação
- [X] T010 [US2] Implementar src/services/repositorio-pglite.ts com as tabelas de data-model.md, `UNIQUE` em `Observação.indicador` e `Observação.referencia` (data-model.md), os campos `Observação.recebida_em`, `Coleta.id`, `Coleta.indicador`, `Coleta.data_coleta` e `Coleta.executada_em` (data-model.md) e gravação da coleta em uma transação

**Checkpoint**: primeira verificação exigida pelo case atendida.

---

## Phase 4: User Story 1 - Consultar o último valor confiável (Priority: P1) 🎯 MVP

**Goal**: mostrar no terminal a situação do CDI e do IPCA no fim do dia 2.

**Independent Test**: `npm run saida` imprime o texto de contracts/saida-terminal.md.

- [X] T011 [P] [US1] Escrever tests/regras/situacao.test.ts (vigente, atrasado, sem dados, coleta não executada e referência não publicada) e implementar src/domain/situacao.ts conforme a "Situação da série" de data-model.md
- [X] T012 [P] [US1] Escrever tests/textos/formatacao.test.ts e implementar src/common/utils/formatacao.ts: valores, referências, textos de motivo, orientação e o texto completo da saída, conforme contracts/saida-terminal.md
- [X] T013 [P] [US1] Escrever tests/servicos/fonte-exemplos.test.ts e implementar src/services/fonte-exemplos.ts, que devolve os exemplos por série e data e interrompe a execução se não houver arquivo, conforme contracts/api-fonte.md
- [X] T014 [US1] Implementar src/services/coletor.ts: buscar na fonte, aplicar `processarColeta` e gravar no repositório
- [X] T015 [US1] Implementar src/services/consulta.ts: ler o repositório e calcular a situação de cada série, sem receber a fonte
- [X] T016 [US1] Implementar src/containers/painel.ts, que liga fonte, repositório, coletor e consulta
- [X] T017 [US1] Escrever tests/cenario/cenario.test.ts: após o 503, o CDI continua 0,04 de 10/06/2026 e atrasado, o IPCA segue vigente, nenhuma observação muda e o texto é igual ao do contrato
- [X] T018 [US1] Implementar scripts/saida-dia-2.ts, que executa o cenário e imprime a saída

**Checkpoint**: segunda verificação exigida pelo case atendida. É o MVP.

---

## Phase 5: User Story 3 - Não exibir dado duvidoso (Priority: P2)

**Goal**: conflitos e respostas inválidas não mudam o valor exibido.

**Independent Test**: enviar respostas divergentes e inválidas e consultar de novo.

- [X] T019 [US3] Acrescentar a tests/regras/coleta.test.ts os três cenários da US3 e implementar em src/domain/coleta.ts os conflitos com valor gravado e entre valores da mesma resposta, conforme `Coleta.conflitos` (data-model.md)
- [X] T020 [P] [US3] Acrescentar a tests/servicos/repositorio.test.ts a gravação e a leitura de `Coleta.conflitos` (data-model.md) e completar src/services/repositorio-pglite.ts
- [X] T021 [P] [US3] Acrescentar a tests/regras/situacao.test.ts e src/domain/situacao.ts o motivo `conflito_de_valores`
- [X] T022 [US3] Acrescentar a tests/cenario/cenario.test.ts que o CDI exibido continua 0,040% após um conflito e após uma resposta inválida

---

## Phase 6: User Story 4 - Voltar ao normal após a falha (Priority: P2)

**Goal**: a referência que faltava é recuperada sem duplicar.

**Independent Test**: após o fim do dia 2, processar 10/06 e 11/06/2026 com dados criados por nós.

- [X] T023 [US4] Acrescentar a tests/cenario/cenario.test.ts a recuperação: só 11/06/2026 é acrescentada e o CDI fica vigente; identificar no teste que o dado não é do case

---

## Phase 7: Polish & Cross-Cutting Concerns

- [X] T024 [P] Atualizar README.md com o comando `npm run saida`, as duas verificações exigidas, a estrutura atual e o uso do Spec Kit
- [X] T025 [P] Atualizar docs/notas-de-decisoes.md com o que foi implementado e o episódio de uso de IA
- [X] T026 Executar specs/001-ultimo-valor-confiavel/quickstart.md em uma cópia limpa do repositório e registrar o resultado na descrição do PR

---

## Phase 8: Mudança de regra na revisão do autor

**Goal**: aproveitar os itens válidos de uma resposta com itens fora do contrato (FR-009, US3/AC3 e AC4).

- [X] T027 [US3] Alterar em tests/regras/coleta.test.ts, tests/regras/situacao.test.ts, tests/servicos/repositorio.test.ts e tests/cenario/cenario.test.ts o comportamento esperado e confirmar que falham
- [X] T028 [US3] Implementar `Coleta.rejeitados` (data-model.md) em src/domain/tipos.ts, src/domain/coleta.ts, src/domain/situacao.ts e src/services/repositorio-pglite.ts

---

## Dependencies & Execution Order

- Phase 1 → Phase 2 → US2 → US1 → US3 → US4 → Polish
- T005 e T006 dependem de T004
- T008 depende de T006 e T007; T010 depende de T009
- T014 a T018 são sequenciais e dependem de T008, T010, T011, T012 e T013
- US3 altera arquivos criados na US2 e na US1; US4 só acrescenta um teste

## Execução com agentes

O orquestrador faz o que é compartilhado, integra e valida. Cada agente recebe arquivos que só ele altera.

| Onda | Quem | Tarefas | Arquivos |
|---|---|---|---|
| 1 | Orquestrador | T001 a T005 | Configuração, mocks, tipos e cenário |
| 2 | Agente A | T006, T007, T008, T019 | `validacao.ts`, `coleta.ts` e seus testes |
| 2 | Agente B | T009, T010, T020 | `repositorio-pglite.ts` e seu teste |
| 2 | Agente C | T011, T012, T021 | `situacao.ts`, `formatacao.ts` e seus testes |
| 3 | Orquestrador | T013 a T018, T022, T023 | Integração e cenário |
| 4 | Orquestrador | T024 a T026 | Documentos e validação final |

T019, T020 e T021 são adiantadas na onda 2 porque pertencem aos mesmos arquivos do agente. Elas só são marcadas como concluídas com os testes passando. Nenhum agente faz commit: o orquestrador revisa e registra cada etapa.

## Implementation Strategy

1. **MVP**: fases 1 a 4. Já atendem ao item 2 do case.
2. **Confiabilidade**: US3 e US4.
3. **Fechamento**: documentos, cópia limpa e convergência com a especificação.
