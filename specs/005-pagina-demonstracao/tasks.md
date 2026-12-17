---
description: "Tarefas da entrega: página de demonstração"
---

# Tasks: Página de demonstração

**Input**: documentos em `specs/005-pagina-demonstracao/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: obrigatórios (FR-013 e princípio III da constituição). Cada teste é escrito antes e visto falhar.

**Organization**: por história de usuário, na ordem da especificação.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: pode ser feita em paralelo, em arquivos diferentes e sem depender de tarefa incompleta da mesma fase
- **[Story]**: história da especificação

## Phase 1: Setup

- [X] T001 Fazer tests/apoio/tsx.ts encontrar o `next/link` fora do Next.js, conforme research.md (item 7)

---

## Phase 2: Foundational

**⚠️ Bloqueia as duas histórias.**

- [X] T002 Acrescentar a tests/cenario/execucao.test.ts os alertas abertos em cada execução, inclusive na quarta falha, e escrever em tests/paginas/demonstracao-web.test.ts que há sete momentos, calculados uma vez e iguais aos do comando; confirmar que falham
- [X] T003 Implementar `ResultadoExecucao.abertos` (data-model.md) em src/domain/tipos.ts e src/services/execucao.ts
- [X] T004 Separar os momentos do texto em src/containers/demonstracao.ts, com `Momento.hora` e `Momento.resultado` (data-model.md), e implementar src/containers/demonstracao-web.ts, que prepara e guarda os momentos com tratamento de erro próprio

**Checkpoint**: `npm run -s demonstracao` imprime o mesmo texto de antes.

---

## Phase 3: User Story 1 - Ver as duas visões no mesmo momento (Priority: P1) 🎯 MVP

**Goal**: cada momento mostra o que aconteceu, o que o comercial vê e o que a operação vê.

**Independent Test**: abrir cada momento e comparar com a tabela da especificação.

- [X] T005 [US1] Acrescentar a tests/paginas/demonstracao-web.test.ts os sete momentos na tela, o aviso antes dos valores, o texto para o cliente sem botão, o momento inválido e a falha da demonstração, que não afeta o cenário do case, e vice-versa; confirmar que falham
- [X] T006 [P] [US1] Acrescentar a src/common/utils/texto-demonstracao.ts o título e a frase de cada momento, conforme contracts/pagina.md
- [X] T007 [P] [US1] Permitir em src/components/cartao-serie.tsx o texto para o cliente sem o botão
- [X] T008 [US1] Implementar src/components/visao-demonstracao.tsx e src/app/demonstracao/page.tsx, preparar a demonstração em src/instrumentation.ts e incluir o link em src/components/navegacao.tsx

**Checkpoint**: os sete momentos abrem pelo endereço.

---

## Phase 4: User Story 2 - Conduzir a apresentação no próprio ritmo (Priority: P1)

**Goal**: avançar, voltar e escolher um momento.

**Independent Test**: percorrer os sete momentos só com o teclado e recarregar no meio.

- [X] T009 [US2] Acrescentar a tests/paginas/demonstracao-web.test.ts a linha do tempo: sete links, passo atual, anterior e próximo, e os dois extremos; confirmar que falha
- [X] T010 [US2] Implementar src/components/linha-do-tempo.tsx e incluí-la na página, com estilos em src/common/styles/globals.css

---

## Phase 5: Polish & Cross-Cutting Concerns

- [X] T011 Ampliar tests/paginas/servidor.e2e.ts: os sete momentos, 10 vezes, com as visões e os registros do case iguais
- [X] T012 Verificar no Chrome: foco e rolagem ao trocar de momento, inclusive nos extremos, recarregar, botão voltar, 360 px, escala de cinza e Lighthouse
- [X] T013 [P] Atualizar README.md com o endereço da página e o aviso sobre os dados
- [X] T014 [P] Atualizar docs/system-design/README.md e docs/decisoes/README.md com o que passou a existir
- [X] T015 Executar specs/005-pagina-demonstracao/quickstart.md em uma cópia limpa do repositório e registrar o tempo de início

---

## Dependencies & Execution Order

- T001 e Phase 2 → US1 → US2
- T003 depende de T002; T004 de T003
- T006 e T007 dependem de T005; T008 de T006 e T007; T010 de T009
- T012 e T015 dependem das duas histórias
- Paralelo possível: T006 com T007; T013 com T014

## Execução

Sem divisão entre agentes: são poucos arquivos, e a US2 entra na página criada na US1. O orquestrador implementa e valida.

## Implementation Strategy

1. **MVP**: base e US1, com os momentos acessíveis pelo endereço.
2. **Navegação**: US2.
3. **Fechamento**: servidor real, Chrome, documentos, cópia limpa e convergência.
