---
description: "Tarefas da entrega: coleta agendada por HTTP"
---

# Tasks: Coleta agendada por HTTP

**Input**: documentos em `specs/009-coleta-agendada/`

**Tests**: escritos antes do código e vistos falhar.

## Phase 1: User Story 2 - Chamada HTTP (P1)

- [ ] T001 [P] [US2] Escrever tests/servicos/fonte-http.test.ts: sucesso, recuperação na segunda tentativa, desistência na terceira, 400 sem nova tentativa, prazo, corpo que não é JSON e corpo grande demais
- [ ] T002 [US2] Implementar src/services/fonte-http.ts

## Phase 2: User Story 1 - Coleta (P1) 🎯 MVP

- [ ] T003 [US1] Escrever tests/cenario/coleta-agendada.test.ts: três execuções por HTTP deixam 9 coletas e 2 observações, com CDI atrasado e IPCA vigente; uma série com erro não impede as outras; banco fora do ar é erro
- [ ] T004 [US1] Implementar src/services/fonte-simulada.ts, src/containers/coleta-agendada.ts, a leitura do acesso em src/configs/banco.ts e os comandos scripts/coletar.ts e scripts/fonte-simulada.ts
- [ ] T005 [P] [US1] Testar e implementar as 10 coletas mais recentes em src/components/tabela-coletas.tsx
- [ ] T006 [US1] Levar src e scripts para a imagem no Dockerfile e testar painel, coletor e fonte a partir dela, com um Postgres local

## Phase 3: User Story 3 - Nuvem (P2)

- [ ] T007 [US3] Implementar scripts/preparar-coleta.sh e a atualização do coletor em .github/workflows/liberar.yml
- [ ] T008 Validar em cópia limpa e enviar a branch
- [ ] T009 Com o autor: integrar na `develop` e liberar a versão
- [ ] T010 [US3] Rodar scripts/preparar-coleta.sh, iniciar 3 execuções pelo agendador e conferir observações, coletas, painel e acessos

## Phase 4: Fechamento da 008 e da 009

- [ ] T011 Reduzir os papéis da conta `github-actions`, apagar a chave criada à mão e publicar de novo (T016 da 008)
- [ ] T012 Atualizar README.md e docs/ e desenhar o fluxo de publicação em docs/publicacao.excalidraw e docs/publicacao.png, citado em docs/plano-de-deploy.md
- [ ] T013 Procurar segredos, conferir o código com os documentos e levar para a `main`

## Dependencies

T001 → T002 → T004. T006 → T007 → T008 → T009 → T010 → T012. T011 depois de T010.

Sem divisão entre agentes: as partes dependem umas das outras, e o prazo é curto.

**Limite**: às 17:00, o que não estiver testado fica fora da `main`.
