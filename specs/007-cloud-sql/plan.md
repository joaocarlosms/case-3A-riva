# Implementation Plan: Conexão com o Cloud SQL

**Branch**: `feat/cloud-sql` | **Date**: 2026-12-17 | **Spec**: [spec.md](./spec.md)

## Summary

As consultas SQL atuais passam a servir a dois bancos: o PGlite, em memória, e o Postgres do Cloud SQL. A configuração escolhe qual usar. Um comando prepara o banco de homologação, e a gravação ganha uma trava por série.

## Technical Context

**Language/Version**: TypeScript 5 e Node.js 24

**Primary Dependencies**: duas novas, `pg` (cliente do Postgres) e `@google-cloud/cloud-sql-connector` (conexão segura do Google)

**Storage**: PGlite sem configuração; Cloud SQL, PostgreSQL 18, com configuração

**Testing**: `node:test`. Permissões e disputa em um Postgres real, no Docker e no CI; conferência final no Cloud SQL

**Target Platform**: máquina do autor, com o banco em `us-central1`

**Project Type**: aplicação Next.js com App Router

**Performance Goals**: sem meta. Uma consulta sem resposta é interrompida em segundos, e a página mostra o aviso

**Constraints**: sem configuração, nada muda; nenhum segredo no repositório

**Scale/Scope**: duas séries, duas tabelas e até 5 conexões por processo

## Constitution Check

*GATE: verificado antes da pesquisa e de novo depois do desenho.*

| Princípio | Como o plano atende | Resultado |
|---|---|---|
| I. O dado confiável vem primeiro | Nenhum acesso altera observações, e o banco não é trocado em silêncio | Passa |
| II. O enunciado é a fonte da verdade | Identificado como extra; só os exemplos do anexo são gravados | Passa |
| III. Regras isoladas e testadas | As regras não mudam; só a interface do repositório muda | Passa |
| IV. Coleta e consulta separadas | O painel usa um acesso que só lê e não faz coletas no Cloud SQL | Passa |
| V. Proporcionalidade | Duas dependências, as duas necessárias para conectar; sem ORM nem ferramenta de migração | Passa |

## Project Structure

### Documentation (this feature)

```text
specs/007-cloud-sql/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── banco.md
├── checklists/
└── tasks.md          # próxima etapa
```

### Source Code (repository root)

```text
.env.example                          # novo: nomes das variáveis, sem valores
.gitignore                            # muda: libera o .env.example
.github/workflows/ci.yml              # muda: Postgres para os testes do banco
next.config.ts                        # muda: o conector fica fora do empacotamento
scripts/preparar-banco.ts             # novo: banco, tabelas, acessos e cenário
src/
├── configs/banco.ts                  # novo: lê e confere a configuração
├── containers/painel-web.ts          # muda: escolhe o banco ao iniciar
├── containers/preparacao-banco.ts    # novo: prepara o banco e executa o cenário
├── domain/tipos.ts                   # muda: gravação recebe a classificação
└── services/
    ├── coletor.ts                    # muda: classifica dentro da gravação
    ├── estrutura-banco.ts            # novo: tabelas e permissões
    ├── conexao-cloud-sql.ts          # novo: conector e conjunto de conexões
    ├── repositorio-sql.ts            # novo: consultas comuns aos dois bancos
    ├── repositorio-pglite.ts         # muda: só abre o banco em memória
    └── repositorio-postgres.ts       # novo: usa as conexões do Postgres
tests/servicos/
├── configuracao-banco.test.ts        # novo
├── repositorio.test.ts               # muda: nova forma de gravar
└── postgres.banco.ts                 # novo: permissões, repetição e disputa
tests/paginas/servidor.e2e.ts         # muda: ignora a configuração da máquina
README.md e docs/                     # mudam: o que está no Cloud SQL e o que segue planejado
```

**Structure Decision**: mesmas pastas. O nome `.banco.ts` deixa esse teste fora do `npm test`, que continua sem Docker.

## Como funciona

1. **Iniciar o painel.** Sem configuração, o cenário é processado em memória, como hoje. Com configuração, o painel só abre a conexão de leitura.
2. **Preparar o banco.** O administrador cria o banco, as tabelas e os dois acessos. Depois, o acesso da coleta executa o cenário.
3. **Gravar uma coleta.** A fonte é consultada antes. Em uma única transação, a série é travada, as observações são lidas, a resposta é classificada e o resultado é gravado.

## Verificações

| O quê | Como |
|---|---|
| Sem configuração, tudo igual (FR-001, FR-003, SC-003) | Testes e saídas atuais, em cópia nova |
| Configuração ausente, completa e incompleta (FR-002, FR-008) | `npm test` |
| Repetição, permissões e disputa (FR-004, FR-006, FR-007, SC-002, SC-004, SC-005) | `npm run test:banco`, em um Postgres real |
| Iniciar não grava (FR-005) e as visões são iguais (SC-001) | Cloud SQL, conforme [quickstart.md](./quickstart.md) |
| Banco sem tabelas, fora do ar e retorno (FR-008) | `npm run test:banco` e Postgres do Docker parado e religado |
| Documentos (FR-011) | Revisão do texto e dos links |
| Nenhum segredo nem endereço (FR-009, FR-010, SC-006) | Busca no repositório e no registro do servidor |

## Complexity Tracking

Sem violações a justificar.
