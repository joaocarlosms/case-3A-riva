# Implementation Plan: Visual escuro do painel

**Branch**: `feat/visual-escuro` | **Date**: 2026-12-16 | **Spec**: [spec.md](./spec.md)

## Summary

O visual do protótipo passa a valer nas três páginas, quase todo em `globals.css`. Os componentes atuais são mantidos, com pequenas mudanças de marcação. A demonstração ganha uma linha do tempo vertical, as três marcas de falha, a notificação simulada e as setas do teclado.

## Technical Context

**Language/Version**: TypeScript 5, CSS e Node.js 24

**Primary Dependencies**: Next.js 16.5.2 e React 19, já instalados. Nenhuma dependência nova.

**Storage**: sem mudança

**Testing**: `node:test` para marcação, resumos e contraste das cores; servidor real e Chrome para setas, tamanho e acessibilidade

**Target Platform**: navegadores atuais, de 360 px a telas de projeção

**Project Type**: aplicação Next.js com App Router

**Performance Goals**: sem meta. Nenhuma fonte ou imagem é baixada.

**Constraints**: regras, valores, registros e saídas de terminal sem mudança

**Scale/Scope**: três páginas, uma folha de estilos

## Constitution Check

*GATE: verificado antes da pesquisa e de novo depois do desenho.*

| Princípio | Como o plano atende | Resultado |
|---|---|---|
| I. O dado confiável vem primeiro | Valor, referência e situação ganham destaque; a orientação do dado atrasado continua no cartão | Passa |
| II. O enunciado é a fonte da verdade | Identificado como extra; nenhum dado novo; os avisos continuam antes dos valores | Passa |
| III. Regras isoladas e testadas | `src/domain` não muda | Passa |
| IV. Coleta e consulta separadas | Nenhuma mudança na coleta ou na consulta | Passa |
| V. Proporcionalidade | Sem biblioteca, fonte ou imagem; um componente de navegador, para as setas | Passa |

## Project Structure

### Documentation (this feature)

```text
specs/006-visual-escuro/
├── spec.md
├── plan.md
├── research.md
├── quickstart.md
├── contracts/
│   └── visual.md
├── checklists/
└── tasks.md          # próxima etapa
```

Sem `data-model.md`: nenhum dado é criado ou alterado.

### Source Code (repository root)

```text
src/
├── app/
│   ├── page.tsx                    # muda: aviso e navegação fora do conteúdo
│   ├── operacao/page.tsx           # muda: aviso e navegação fora do conteúdo
│   └── demonstracao/page.tsx       # muda: duas colunas
├── common/
│   ├── styles/globals.css          # muda: cores, cartões, tabela e linha do tempo
│   └── utils/texto-demonstracao.ts # muda: resumo curto de cada momento
└── components/
    ├── lista-alertas.tsx           # muda: etiqueta do alerta
    ├── linha-do-tempo.tsx          # muda: vertical, com resumo e trecho tracejado
    ├── visao-demonstracao.tsx      # muda: marcas de falha e ordem do conteúdo
    ├── notificacao-simulada.tsx    # novo: aviso recebido e o registro que o gerou
    └── setas-do-teclado.tsx        # novo: único código novo no navegador

tests/
├── contraste.test.ts               # novo: lê as cores de globals.css
├── demonstracao-web.test.ts        # muda: linha do tempo, resumos e marcas
├── operacao.test.ts                # muda: etiqueta do alerta
└── servidor.e2e.ts                 # muda: novo aviso
```

**Structure Decision**: mesmas pastas. Uma folha de estilos basta para três páginas.

## Verificações

| O quê | Como |
|---|---|
| Etiquetas, marcas, resumos e cores (FR-002 a FR-005, FR-010, FR-013) | `npm test` |
| Notificação só quando o alerta é novo, com o mesmo registro do sistema (FR-014 a FR-016, SC-007) | `npm test`; `npm run test:pagina` confirma que os registros do servidor não mudam |
| Novo aviso e páginas no servidor real (FR-001, FR-008) | `npm run test:pagina` |
| Valores e saídas iguais (FR-009, SC-001, SC-006) | Testes atuais, sem mudança nos valores esperados |
| Setas, 1366 × 768, 360 px e Lighthouse (FR-006, FR-011, SC-002 a SC-005) | Chrome, conforme [quickstart.md](./quickstart.md) |
| Nada baixado de terceiros e nada sem função (FR-007, FR-012) | Pedidos de rede no Chrome e revisão visual |

## Complexity Tracking

Sem violações a justificar.
