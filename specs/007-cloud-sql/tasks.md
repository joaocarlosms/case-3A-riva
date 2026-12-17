---
description: "Tarefas da entrega: conexão com o Cloud SQL"
---

# Tasks: Conexão com o Cloud SQL

**Input**: documentos em `specs/007-cloud-sql/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: obrigatórios (princípio III da constituição). Cada teste é escrito antes e visto falhar.

**Organization**: por história de usuário. A US2 vem primeiro porque protege a execução exigida pelo case.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: pode ser feita em paralelo, em arquivos diferentes e sem depender de tarefa incompleta da mesma fase
- **[Story]**: história da especificação

## Phase 1: Setup

- [X] T001 Instalar `pg`, `@google-cloud/cloud-sql-connector` e `@types/pg` com versões fixas em package.json, deixar o conector fora do empacotamento em next.config.ts e conferir `npm audit`
- [X] T002 [P] Criar .env.example com as variáveis de contracts/banco.md, sem valores, e liberá-lo no .gitignore

---

## Phase 2: Foundational

**⚠️ Bloqueia as histórias. O comportamento não muda.**

- [X] T003 Mudar em tests/servicos/repositorio.test.ts a gravação para receber a classificação, conforme data-model.md; confirmar que falha
- [X] T004 Mudar a gravação em src/domain/tipos.ts e src/services/coletor.ts, com a fonte consultada antes da transação
- [X] T005 Separar src/services/estrutura-banco.ts e src/services/repositorio-sql.ts de src/services/repositorio-pglite.ts, com a trava por série e a leitura dentro da transação

**Checkpoint**: `npm test`, `npm run saida` e `npm run demonstracao` iguais aos de antes.

---

## Phase 3: User Story 2 - Continuar rodando sem conta na nuvem (Priority: P1) 🎯 MVP

**Goal**: sem configuração, nada muda.

**Independent Test**: seguir o README em uma cópia nova.

- [X] T006 [US2] Escrever tests/servicos/configuracao-banco.test.ts: ausente, completa, incompleta e instância em formato errado; confirmar que falha
- [X] T007 [US2] Implementar src/configs/banco.ts, com erro que cita a variável, e não o valor
- [X] T008 [US2] Fazer tests/paginas/servidor.e2e.ts ignorar a configuração da máquina, porque o servidor lê o `.env.local`

---

## Phase 4: User Stories 3, 4 e 5 - Preparar, separar acessos e não perder conflito (Priority: P1 e P2)

**Goal**: um banco pronto, com acessos mínimos e gravação segura.

**Independent Test**: `npm run test:banco` em um Postgres local.

- [X] T009 [US3] Criar o comando `test:banco` e tests/servicos/postgres.banco.ts, só para banco local: preparar duas vezes mantém 2 observações e soma 6 coletas; confirmar que falha
- [X] T010 [US4] Acrescentar a tests/servicos/postgres.banco.ts que o `painel` não inclui, altera, apaga nem cria, e que o `coletor` não altera, apaga nem cria; confirmar que falha
- [X] T011 [US5] Acrescentar a tests/servicos/postgres.banco.ts 20 disputas com valores diferentes, com 1 observação e 1 conflito cada, e uma com valores iguais, sem conflito; confirmar que falha
- [X] T012 [US3] Implementar src/services/repositorio-postgres.ts, com limite de 5 conexões, tempo máximo de espera e erros sem endereço
- [X] T013 [US3] Completar src/services/estrutura-banco.ts com a criação do banco, das tabelas e dos acessos, podendo ser repetida
- [X] T014 [US3] Implementar src/services/conexao-cloud-sql.ts e scripts/preparar-banco.ts, com o comando `banco:preparar` e a saída de contracts/banco.md
- [X] T015 [US5] Incluir um Postgres 18 e o `test:banco` em .github/workflows/ci.yml

**Checkpoint**: `npm run test:banco` passa no Postgres local.

---

## Phase 5: User Story 1 - Ver no painel os dados gravados na nuvem (Priority: P1)

**Goal**: as visões leem do Cloud SQL.

**Independent Test**: comparar as visões com as da execução em memória.

- [X] T016 [US1] Acrescentar a tests/servicos/postgres.banco.ts: visões iguais às da memória, iniciar sem gravar, banco sem tabelas com orientação no registro, falha com 503 e retorno sem reiniciar; confirmar que falha
- [X] T017 [US1] Escolher o banco em src/containers/painel-web.ts, com a conexão aberta na primeira consulta e refeita após falha
- [X] T018 [US1] Gerar as senhas dos dois acessos no `.env.local`, sem exibi-las, preparar o Cloud SQL e executar os passos 1 a 3 de quickstart.md

**Checkpoint**: o painel mostra o fim do dia 2 lido do Cloud SQL.

---

## Phase 6: Polish & Cross-Cutting Concerns

- [X] T019 [P] Atualizar README.md, docs/prd/README.md, docs/system-design/README.md, docs/infraestrutura/README.md e docs/decisoes/README.md, separando o que está no Cloud SQL do que segue planejado
- [X] T020 Validar em cópia nova, sem `.env.local`: testes, lint, tipos, build, `test:pagina` e saídas iguais
- [X] T021 Procurar credencial, e-mail, endereço de rede e o nome da instância no repositório e no registro do servidor
- [X] T022 Com a aprovação do autor, remover o IP das redes autorizadas e confirmar que o painel continua funcionando
- [X] T023 Conferir o código com a especificação, o plano e as tarefas (convergência)

---

## Dependencies & Execution Order

- Phase 1 → Phase 2 → Phase 3 → Phase 4 → Phase 5 → Phase 6.
- Na Phase 4, T009 a T011 alteram o mesmo arquivo e vêm antes de T012 a T014.
- T018 é a primeira tarefa que grava no Cloud SQL.

## Execução com agentes

Sem divisão entre agentes: quase tudo depende da interface do repositório, e os testes do banco ficam em um arquivo só. O orquestrador implementa e valida.

## Implementation Strategy

A US2 fecha primeiro: se o restante atrasar, a execução exigida pelo case continua intacta. Um commit por fase, sempre com os testes passando.
