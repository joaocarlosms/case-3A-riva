# Implementation Plan: Coleta agendada por HTTP

**Branch**: `feat/coleta-agendada` | **Date**: 2026-12-17 | **Spec**: [spec.md](./spec.md)

## Summary

O Cloud Scheduler inicia o coletor no Cloud Run Jobs. Ele chama a fonte simulada por HTTP, aplica as regras que já existem e grava no Cloud SQL. Painel, coletor e fonte simulada usam a mesma imagem, com comandos diferentes.

## Technical Context

**Language/Version**: TypeScript 5 e Node.js 24

**Primary Dependencies**: nenhuma nova. HTTP com `fetch` e `node:http`, do próprio Node

**Storage**: Cloud SQL, com o usuário `coletor`, que lê e inclui

**Testing**: `node:test`, com um servidor HTTP de teste; a imagem com um Postgres local; execução na nuvem

**Target Platform**: Cloud Run Jobs, Cloud Run e Cloud Scheduler, em `us-central1`

**Constraints**: até 3 tentativas, 10 s por tentativa e 1 MB por resposta; prazo da entrega às 17:00

**Scale/Scope**: três coletas por execução, uma execução por dia útil

## Constitution Check

| Princípio | Como o plano atende | Resultado |
|---|---|---|
| I. O dado confiável vem primeiro | Uma falha não altera nem apaga o que está gravado | Passa |
| II. O enunciado é a fonte da verdade | A fonte simulada responde o anexo, e o painel não muda | Passa |
| III. Regras isoladas e testadas | Só a busca na fonte é nova; as regras são as mesmas | Passa |
| IV. Coleta e consulta separadas | O coletor roda em outro processo, com outra conta | Passa |
| V. Proporcionalidade | Sem fila e sem biblioteca nova; uma imagem para os três | Passa |

## Project Structure

```text
src/services/fonte-http.ts            # novo: chamada com prazo, limite e novas tentativas
src/services/fonte-simulada.ts        # novo: servidor HTTP com as respostas do anexo
src/containers/coleta-agendada.ts     # novo: liga a fonte HTTP, o banco e as três coletas
src/configs/banco.ts                  # muda: lê o acesso do coletor
src/components/tabela-coletas.tsx     # muda: mostra as 10 mais recentes
scripts/coletar.ts                    # novo: comando do coletor
scripts/fonte-simulada.ts             # novo: comando da fonte
scripts/preparar-coleta.sh            # novo: contas, segredo, serviços e agendador
Dockerfile                            # muda: leva src e scripts
.github/workflows/liberar.yml         # muda: atualiza o coletor junto com o painel
tests/servicos/fonte-http.test.ts     # novo
tests/cenario/coleta-agendada.test.ts # novo
tests/paginas/operacao.test.ts        # muda
```

## Decisões

| Decisão | Motivo | Alternativa descartada |
|---|---|---|
| Repetir as três coletas do case | A fonte só tem 10/06 e 11/06, e o painel mantém o resultado do enunciado | Usar a data de hoje, que só geraria falhas |
| Uma imagem para painel, coletor e fonte | O que coleta é o que foi aprovado | Três imagens para montar e conferir |
| Fonte simulada em um serviço separado | Chamada HTTP de verdade, e a fonte pode cair sem o painel | Rota dentro do painel |
| Falha da fonte não é erro do coletor | A falha está registrada e aparece no painel; erro é não conseguir gravar | Terminar com erro sempre, que esconderia a diferença |
| Cloud Run Jobs | Liga, coleta e desliga, sem endereço público | Serviço com rota de coleta |
| Espera de 1 s e 2 s entre tentativas | Cobre uma oscilação. Falha longa fica para a próxima execução | Esperas longas, que manteriam o coletor ligado |

## Contrato HTTP da fonte

O do anexo do case: `GET /v1/series/{cdi|ipca}/observacoes?dataColeta=AAAA-MM-DD`

| Pedido | Resposta |
|---|---|
| CDI de 10/06/2026 | 200, com o registro repetido do anexo |
| IPCA de 10/06/2026 | 200 |
| CDI de 11/06/2026 | 503 |
| Outro | 404 |

Toda resposta traz o cabeçalho `x-fonte-simulada: true`.

## Contas

| Conta | Pode |
|---|---|
| `coletor` | Conectar ao Cloud SQL e ler a própria senha |
| `agendador` | Só iniciar o coletor |

## Verificações

| O quê | Como |
|---|---|
| Tentativas, prazo, tamanho e erros (FR-001, FR-002, SC-003) | Testes com servidor HTTP local |
| Repetição e falha isolada (FR-003, FR-004, FR-006, FR-007) | Teste do cenário por HTTP, três vezes |
| Lista de 10 coletas (FR-010) | Teste da página |
| Execução local igual (FR-011) | Testes e saídas, em cópia limpa |
| Coleta na nuvem (FR-005, SC-001, SC-002) | 3 execuções iniciadas pelo agendador e conferência do painel |
| Versão e contas (FR-008, FR-009, SC-004) | Configuração lida do GCP e ações recusadas |
| Documentos (FR-012) e custo (SC-005) | Revisão do texto e da estimativa em docs/infraestrutura/README.md |
