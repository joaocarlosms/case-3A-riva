---
description: "Tarefas da entrega: publicação do painel no Cloud Run"
---

# Tasks: Publicação do painel no Cloud Run

**Input**: documentos em `specs/008-cloud-run/`

**Prerequisites**: plan.md, spec.md, research.md, contracts/

**Tests**: obrigatórios (princípio III da constituição). Cada teste é escrito antes e visto falhar.

**Organization**: por história de usuário. A base e a US2 vêm antes da US1, porque o link depende da publicação.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: pode ser feita em paralelo, em arquivos diferentes e sem depender de tarefa incompleta da mesma fase
- **[Story]**: história da especificação

## Phase 1: Foundational - demonstração leve

**⚠️ Bloqueia a publicação. O comportamento não muda.**

- [X] T001 Rodar os testes de tests/servicos/repositorio.test.ts nos dois armazenamentos e acrescentar a tests/paginas/demonstracao-web.test.ts que os sete momentos são iguais com os dois; confirmar que falham
- [X] T002 Implementar src/services/repositorio-memoria.ts e usá-lo em src/containers/demonstracao.ts

**Checkpoint**: `npm test` passa, e `npm run demonstracao` imprime o mesmo texto.

---

## Phase 2: User Story 2 - Publicar só o que foi aprovado (Priority: P1) 🎯 MVP

**Goal**: do merge na `develop` à versão candidata conferida, sem mudar o link.

**Independent Test**: integrar um PR e acompanhar a execução.

- [X] T003 [US2] Escrever tests/servicos/verificacao.test.ts: aceita as páginas certas e recusa saúde 503, valor errado, status errado, alerta ausente e aviso ausente; confirmar que falha
- [X] T004 [US2] Implementar scripts/verificar-painel.ts conforme contracts/publicacao.md
- [X] T005 [US2] Criar Dockerfile e .dockerignore e ligar a saída reduzida em next.config.ts só na montagem da imagem
- [X] T006 [US2] Conferir a imagem na máquina do autor: sem configuração, com o Cloud SQL em 512 MB, sem usuário administrador e sem senha dentro
- [X] T007 [US2] Acrescentar a .github/workflows/ci.yml a publicação da candidata, só em merge na `develop`, depois das verificações, uma por vez e com credencial temporária

**Checkpoint**: a imagem passa na conferência, sem a nuvem.

---

## Phase 3: User Story 4, primeira parte - Contas e acessos (Priority: P2)

**Goal**: o GCP pronto para receber a publicação.

**Independent Test**: rodar o script duas vezes e listar os acessos.

- [X] T008 [US4] Implementar scripts/preparar-gcp.sh: serviços, regra de limpeza no registro já criado pelo autor, conta `painel`, segredo, acesso do GitHub e serviço inicial com 512 MB e até 2 instâncias
- [X] T009 [US4] Rodar o script no projeto do autor, repetir e conferir que a conta `painel` só conecta ao banco e lê a própria senha

---

## Phase 4: User Story 3 - Liberar ou voltar (Priority: P1)

**Goal**: uma ação do autor decide o que aparece no link.

**Independent Test**: liberar, voltar e conferir o link.

- [X] T010 [US3] Criar .github/workflows/liberar.yml: confere a versão antes, direciona os acessos e confere o link depois, com o commit opcional para voltar

---

## Phase 5: User Story 1 - Abrir o painel por um link (Priority: P1)

**Goal**: o gestor abre o painel no navegador.

**Independent Test**: janela anônima, em outra rede.

- [X] T011 [US1] Validar em cópia nova, sem configuração: testes, lint, tipos, build, `test:pagina` e saídas iguais
- [X] T012 [US1] Com o autor: criar as duas variáveis no GitHub, integrar o PR na `develop` e conferir a candidata
- [X] T013 [US1] Com o autor: levar a `develop` para a `main`, liberar a candidata e conferir o link em uma janela anônima
- [ ] T014 [US3] Com o autor: publicar uma segunda versão, liberar, voltar para a primeira em menos de 2 minutos e liberar a segunda de novo
- [ ] T015 [US3] Publicar a imagem já aprovada com o nome do banco errado, sem acessos, confirmar que a liberação a recusa e restaurar a configuração, que a próxima versão herdaria

---

## Phase 6: Polish & Cross-Cutting Concerns

- [ ] T016 [US4] Adiada pelo autor: reduzir os papéis da conta `github-actions`, apagar a chave criada à mão e publicar de novo
- [X] T017 [P] Atualizar README.md e docs/ com o link, o que foi publicado e o que segue planejado
- [X] T018 Procurar senha, e-mail pessoal e endereço de rede no repositório, na imagem e nos registros
- [X] T019 Conferir o código com a especificação, o plano e as tarefas (convergência)

---

## Dependencies & Execution Order

- Phase 1 → Phase 2 → Phase 3 → Phase 4 → Phase 5 → Phase 6.
- T009 é a primeira tarefa que altera o GCP. T012 precisa dela.
- T012 a T014 dependem de ações do autor no GitHub.
- T016 só depois de T014, para não confundir falta de acesso com outro erro.

## Execução com agentes

Sem divisão entre agentes: a imagem, a conferência e os dois fluxos do GitHub dependem uns dos outros. O orquestrador implementa e valida.

## Implementation Strategy

Até a T011, tudo é testado sem publicar. Se o prazo apertar, a `main` atual continua pronta para a entrega.
