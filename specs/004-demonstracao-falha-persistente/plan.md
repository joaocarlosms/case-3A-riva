# Implementation Plan: Demonstração da falha persistente

**Branch**: `feat/demonstracao-falha-persistente` | **Date**: 2026-12-16 | **Spec**: [spec.md](./spec.md)

## Summary

Uma regra pura decide, durante a janela de coleta, quais problemas já exigem ação: na terceira falha seguida da fonte, ou na hora, para conflito e erro de contrato. Cada execução compara os alertas de antes e de depois da coleta, e só o que é novo é avisado. O comando `npm run demonstracao` passa seis respostas simuladas por esse mesmo caminho e mostra o resultado.

## Technical Context

**Language/Version**: TypeScript 5 e Node.js 24

**Primary Dependencies**: nenhuma nova

**Storage**: o mesmo PGlite em memória, sem mudança nas tabelas

**Testing**: `node:test` para a regra, a execução e a saída completa do comando

**Target Platform**: terminal, com Node.js e npm

**Project Type**: aplicação Next.js com um comando de terminal

**Performance Goals**: demonstração em menos de 10 segundos

**Constraints**: sem rede; saída do case, páginas e registros do servidor sem mudança

**Scale/Scope**: uma série, seis execuções simuladas, dois alertas

## Constitution Check

*GATE: verificado antes da pesquisa e de novo depois do desenho.*

| Princípio | Como o plano atende | Resultado |
|---|---|---|
| I. O dado confiável vem primeiro | O último valor aparece em todas as execuções, com referência e status; no conflito, o gravado é mantido | Passa |
| II. O enunciado é a fonte da verdade | O roteiro fica em arquivo próprio, fora de `src/common/mocks`, e a primeira linha da saída avisa que foi criado por nós | Passa |
| III. Regras isoladas e testadas | A contagem e a comparação são funções puras em `src/domain`; a hora existe só no roteiro | Passa |
| IV. Coleta e consulta separadas | A comparação lê só o que está gravado; as páginas não mudam | Passa |
| V. Proporcionalidade | Sem dependência, tabela ou serviço novo | Passa |

## Project Structure

### Documentation (this feature)

```text
specs/004-demonstracao-falha-persistente/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── saida.md
├── checklists/
└── tasks.md          # próxima etapa
```

### Source Code (repository root)

```text
src/
├── common/utils/
│   └── texto-demonstracao.ts     # novo: monta a saída do comando
├── configs/
│   └── demonstracao.ts           # novo: roteiro criado por nós
├── containers/
│   ├── painel.ts                 # muda: oferece a execução com alertas
│   └── demonstracao.ts           # novo: liga o roteiro ao painel
├── domain/
│   ├── tipos.ts                  # muda: resultado da execução
│   └── alertas-janela.ts         # novo: contagem de falhas e comparação dos alertas
└── services/
    └── execucao.ts               # novo: coleta e informa o que passou a exigir ação

scripts/
└── demonstracao.ts               # novo: `npm run demonstracao`

tests/
├── alertas-janela.test.ts        # novo
├── execucao.test.ts              # novo
└── demonstracao.test.ts          # novo: saída igual à do contrato
```

**Structure Decision**: mesmas pastas das entregas anteriores. `src/domain/alertas.ts` não muda: continua valendo para o fim do dia e para a visão da operação.

## Fluxo de uma execução

1. Lê o que está gravado e calcula os alertas abertos **antes**.
2. Coleta: chama a fonte, aplica as regras e grava, com o mesmo coletor do painel.
3. Calcula os alertas abertos **depois**.
4. O que está só no depois é alerta novo. O que estava só no antes foi encerrado.

A demonstração repete isso seis vezes. O servidor web continua processando o cenário do case como hoje, com os alertas no fim do dia.

## Verificações

| O quê | Como |
|---|---|
| Contagem, interrupção, uma série por vez e alerta na hora (FR-001, FR-002, FR-004) | `tests/regras/alertas-janela.test.ts` |
| Um alerta por problema, inclusive no fim da janela, e encerramento (FR-003, FR-005) | `tests/cenario/execucao.test.ts` |
| Saída completa igual ao contrato, 10 vezes (FR-006 a FR-008, SC-001, SC-002, SC-004) | `tests/cenario/demonstracao.test.ts` |
| Saída do case, páginas e registros iguais (FR-009, SC-005) | Testes atuais, sem alteração, e `npm run test:pagina` |
| Tempo e cópia limpa (SC-003) | Conforme [quickstart.md](./quickstart.md) |

## Complexity Tracking

Sem violações a justificar.
