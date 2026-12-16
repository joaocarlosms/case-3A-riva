# Implementation Plan: Último valor confiável

**Branch**: `feat/ultimo-valor-confiavel` | **Date**: 2026-12-16 | **Spec**: [spec.md](./spec.md)

## Summary

Processar localmente as três respostas do anexo e mostrar no terminal a situação do CDI e do IPCA no fim do dia 2. As regras são funções puras em TypeScript. O banco é um Postgres embutido (PGlite), com uma restrição de unicidade por série e referência. A coleta grava, e a consulta só lê.

## Technical Context

**Language/Version**: TypeScript 5, executado diretamente pelo Node.js 24

**Primary Dependencies**: `@electric-sql/pglite` 0.6.3 (nova). Nenhuma outra.

**Storage**: PGlite em memória, criado a cada execução

**Testing**: `node:test` e `node:assert`, já configurados em `npm test`

**Target Platform**: terminal em qualquer máquina com Node.js 24 e npm

**Project Type**: aplicação Next.js; esta entrega usa só as regras e um comando de terminal

**Performance Goals**: sem meta. São três respostas pequenas.

**Constraints**: sem rede, sem credenciais e sem depender do relógio da máquina

**Scale/Scope**: duas séries, três coletas e uma consulta

## Constitution Check

*GATE: verificado antes da pesquisa e de novo depois do desenho.*

| Princípio | Como o plano atende | Resultado |
|---|---|---|
| I. O dado confiável vem primeiro | Falha, resposta inválida e conflito nunca alteram observações; o conflito fica registrado na coleta | Passa |
| II. O enunciado é a fonte da verdade | Os exemplos do anexo ficam em `src/common/mocks`; dados criados por nós ficam só nos testes, identificados | Passa |
| III. Regras isoladas e testadas | `src/domain` não importa Next.js, banco nem rede; a data é parâmetro | Passa |
| IV. Coleta e consulta separadas | `consulta.ts` não recebe a fonte; a unicidade é garantida no banco | Passa |
| V. Proporcionalidade | Uma dependência nova, justificada em [research.md](./research.md) | Passa |

## Project Structure

### Documentation (this feature)

```text
specs/001-ultimo-valor-confiavel/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── api-fonte.md
│   └── saida-terminal.md
├── checklists/
└── tasks.md          # próxima etapa
```

### Source Code (repository root)

```text
src/
├── common/
│   ├── mocks/                    # respostas do anexo, com o código HTTP
│   └── utils/formatacao.ts       # valores e datas no formato brasileiro
├── configs/cenario.ts            # datas e referências esperadas do case
├── containers/painel.ts          # liga fonte, banco, coleta e consulta
├── domain/
│   ├── tipos.ts                  # entidades e interfaces
│   ├── validacao.ts              # contrato de uma observação
│   ├── coleta.ts                 # nova, repetida ou conflito
│   └── situacao.ts               # último valor, status e motivo
└── services/
    ├── fonte-exemplos.ts         # lê os mocks no lugar da API
    ├── repositorio-pglite.ts     # tabelas, leitura e gravação
    ├── coletor.ts                # fonte → regras → banco
    └── consulta.ts               # banco → situação das séries

scripts/saida-dia-2.ts            # npm run saida

tests/
├── validacao.test.ts             # contrato de uma observação
├── coleta.test.ts                # repetição e conflito
├── formatacao.test.ts            # textos da saída
├── fonte-exemplos.test.ts        # exemplo inexistente é erro
├── situacao.test.ts              # status e motivo
├── repositorio.test.ts           # unicidade e gravação no banco
└── cenario.test.ts               # fim do dia 2, saída e recuperação
```

**Structure Decision**: segue as pastas já decididas nas notas (decisão 7). `src/domain` contém só regras puras. `src/services` fala com o mundo externo e coordena as etapas. Nenhuma pasta nova além das previstas.

## Fluxo

1. `scripts/saida-dia-2.ts` pede ao container um painel com a fonte de exemplos e um banco em memória.
2. O coletor processa CDI e IPCA de 10/06/2026 e depois o CDI de 11/06/2026.
3. Em cada coleta, ele lê as observações da série, aplica as regras e grava observações novas e registro da coleta na mesma transação.
4. A consulta lê o banco e calcula a situação com as referências esperadas do cenário.
5. O script formata e imprime a saída.

## Uso do protótipo

A branch local `feat/dominio` tem uma versão anterior das regras. Ela serve de rascunho e precisa mudar em três pontos:

- duas observações divergentes para uma referência nova não podem ser gravadas (FR-011); hoje a primeira é;
- os conflitos precisam ser registrados junto da coleta (FR-010);
- faltam a orientação de uso (FR-007) e a formatação (FR-008).

## Complexity Tracking

Sem violações a justificar.
