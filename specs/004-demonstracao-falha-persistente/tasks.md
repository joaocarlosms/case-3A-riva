---
description: "Tarefas da entrega: demonstração da falha persistente"
---

# Tasks: Demonstração da falha persistente

**Input**: documentos em `specs/004-demonstracao-falha-persistente/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: obrigatórios (FR-010 e princípio III da constituição). Cada teste é escrito antes e visto falhar.

**Organization**: por história de usuário, na ordem da especificação.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: pode ser feita em paralelo, em arquivos diferentes e sem depender de tarefa incompleta da mesma fase
- **[Story]**: história da especificação

## Phase 1: Setup

Nada a fazer: sem dependência ou configuração nova.

---

## Phase 2: Foundational

Nada a fazer: coletor, regras, banco e textos de alerta já existem.

---

## Phase 3: User Story 1 - Saber da queda longa antes do fim do dia (Priority: P1) 🎯 MVP

**Goal**: avisar na terceira falha seguida, uma vez só, e encerrar quando o dado chega.

**Independent Test**: processar execuções seguidas com a fonte indisponível e conferir em qual delas o alerta aparece.

- [X] T001 [US1] Escrever tests/regras/alertas-janela.test.ts, com dados criados por nós: uma, duas e três falhas; contagem que recomeça depois de uma resposta; alerta que continua aberto se a fonte responde sem o dado; uma série por vez; conflito e erro de contrato na hora; coleta não executada e referência não publicada sem alerta; confirmar que falha
- [X] T002 [US1] Implementar src/domain/alertas-janela.ts, com a contagem de falhas, o filtro "Alerta na janela" e a comparação pela identidade do alerta (data-model.md)
- [X] T003 [US1] Escrever tests/cenario/execucao.test.ts, com o banco em memória: o alerta é novo só na terceira falha, não se repete na quarta, no fim da janela nem se o motivo mudar para chamada recusada, é encerrado quando o dado chega e é substituído, sem ser encerrado, se ele chegar com valores divergentes; com registrador, cada alerta gera um evento, e sem ele nada é escrito; confirmar que falha
- [X] T004 [US1] Implementar src/services/execucao.ts, que retorna `ResultadoExecucao.coleta`, `ResultadoExecucao.situacao`, `ResultadoExecucao.falhasSeguidas`, `ResultadoExecucao.novos` e `ResultadoExecucao.encerrados` (data-model.md), e oferecê-la em src/containers/painel.ts

**Checkpoint**: `npm run saida`, a visão da operação e os registros do servidor não mudaram.

---

## Phase 4: User Story 2 - Mostrar o comportamento à banca (Priority: P1)

**Goal**: um comando mostra a sequência inteira em poucos segundos.

**Independent Test**: executar o comando e comparar a saída com contracts/saida.md.

- [X] T005 [US2] Escrever tests/cenario/demonstracao.test.ts, que executa scripts/demonstracao.ts e compara a saída com a de contracts/saida.md, e monta a demonstração 10 vezes com o mesmo resultado; confirmar que falha
- [X] T006 [P] [US2] Criar o roteiro em src/configs/demonstracao.ts, com `PassoDemonstracao.hora`, `PassoDemonstracao.esperada` e `PassoDemonstracao.resposta` (data-model.md), identificado como criado por nós
- [X] T007 [P] [US2] Implementar src/common/utils/texto-demonstracao.ts conforme contracts/saida.md, usando os textos de src/common/utils/texto-alerta.ts
- [X] T008 [US2] Implementar src/containers/demonstracao.ts, com a fonte que segue o roteiro, e scripts/demonstracao.ts, e acrescentar `demonstracao` aos scripts de package.json

**Checkpoint**: `npm run demonstracao` imprime a saída do contrato.

---

## Phase 5: Polish & Cross-Cutting Concerns

- [X] T009 [P] Atualizar README.md: o comando e o aviso de que os dados foram criados por nós
- [X] T010 [P] Atualizar docs/system-design/README.md e docs/decisoes/README.md: a regra das três falhas existe no código e é demonstrada localmente; o envio continua para o GCP
- [X] T011 Executar specs/004-demonstracao-falha-persistente/quickstart.md em uma cópia limpa do repositório

---

## Dependencies & Execution Order

- US1 → US2: a demonstração usa a execução da US1
- T002 depende de T001; T003 de T002; T004 de T003
- T006 e T007 dependem de T005; T008 de T006 e T007
- T011 depende de todas
- Paralelo possível: T006 com T007; T009 com T010

## Execução

Sem divisão entre agentes: são poucos arquivos, e a US2 depende da US1. O orquestrador implementa e valida.

## Implementation Strategy

1. **MVP**: US1, a regra que o GCP também vai usar.
2. **Demonstração**: US2.
3. **Fechamento**: documentos, cópia limpa e convergência.
