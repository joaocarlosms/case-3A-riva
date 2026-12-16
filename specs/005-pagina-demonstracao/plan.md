# Implementation Plan: Página de demonstração

**Branch**: `feat/pagina-demonstracao` | **Date**: 2026-12-16 | **Spec**: [spec.md](./spec.md)

## Summary

Quando o servidor inicia, o roteiro da entrega 004 é executado uma vez, em um banco próprio, e os sete momentos ficam guardados. A página `/demonstracao` mostra um deles por vez, indicado no endereço, com a visão do comercial ao lado da visão da operação. Avançar, voltar e escolher são links comuns.

## Technical Context

**Language/Version**: TypeScript 5 e Node.js 24

**Primary Dependencies**: Next.js 16.5.2 e React 19, já instalados. Nenhuma dependência nova.

**Storage**: um segundo PGlite em memória, encerrado depois do cálculo

**Testing**: `node:test` para momentos e componentes; servidor real e Chrome para navegação e acessibilidade

**Target Platform**: navegadores atuais, a partir de 360 px de largura

**Project Type**: aplicação Next.js com App Router

**Performance Goals**: sem meta. São sete momentos já calculados.

**Constraints**: nenhuma coleta durante uma visita; visões, registros e saídas do case sem mudança

**Scale/Scope**: uma página, sete momentos

## Constitution Check

*GATE: verificado antes da pesquisa e de novo depois do desenho.*

| Princípio | Como o plano atende | Resultado |
|---|---|---|
| I. O dado confiável vem primeiro | O cartão é o mesmo do comercial, com unidade, referência e status | Passa |
| II. O enunciado é a fonte da verdade | Página, banco e dados separados dos do case, com o aviso antes de qualquer valor | Passa |
| III. Regras isoladas e testadas | Nenhuma regra nova; a página usa as de `src/domain` | Passa |
| IV. Coleta e consulta separadas | As coletas do roteiro ocorrem na inicialização; a visita só lê os momentos guardados | Passa |
| V. Proporcionalidade | Sem dependência nem componente de navegador novo; cartão, alertas e roteiro reaproveitados | Passa |

## Project Structure

### Documentation (this feature)

```text
specs/005-pagina-demonstracao/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── pagina.md
├── checklists/
└── tasks.md          # próxima etapa
```

### Source Code (repository root)

```text
src/
├── app/demonstracao/page.tsx     # novo: lê o momento do endereço
├── common/
│   ├── styles/globals.css        # muda: linha do tempo e duas colunas
│   └── utils/
│       └── texto-demonstracao.ts # muda: frase do que aconteceu, usada na página
├── components/
│   ├── navegacao.tsx             # muda: link "Demonstração"
│   ├── cartao-serie.tsx          # muda: texto para o cliente sem botão, quando pedido
│   ├── linha-do-tempo.tsx        # novo: momentos, anterior e próximo
│   └── visao-demonstracao.tsx    # novo: o momento aberto
├── containers/
│   ├── demonstracao.ts           # muda: separa os momentos do texto do terminal
│   └── demonstracao-web.ts       # novo: prepara uma vez e guarda os momentos
├── domain/tipos.ts               # muda: alertas abertos no resultado da execução
├── services/execucao.ts          # muda: informa os alertas abertos
└── instrumentation.ts            # muda: prepara a demonstração depois do case

tests/
├── apoio/tsx.ts                  # muda: encontra o `next/link` fora do Next.js
├── demonstracao-web.test.ts      # novo
├── execucao.test.ts              # muda: alertas abertos
└── servidor.e2e.ts               # muda: a página e o isolamento dos registros
```

**Structure Decision**: mesmas pastas das entregas anteriores.

## Fluxo

1. O servidor inicia e prepara o cenário do case, como hoje.
2. Depois, executa o roteiro em outro banco, sem registrador, guarda os sete momentos e encerra esse banco.
3. A visita lê o momento pedido no endereço e o mostra. Nada é coletado nem gravado.

Uma falha no passo 2 vai para o log e só afeta `/demonstracao`.

## Verificações

| O quê | Como |
|---|---|
| Sete momentos, aviso, texto sem botão, momento inválido e falha isolada (FR-002 a FR-006, FR-009, FR-010, SC-001) | `npm test` |
| Página no servidor real e registros do case iguais depois de 10 percursos (FR-001, FR-007, FR-008, SC-003) | `npm run test:pagina` |
| Saídas dos dois comandos (FR-012, SC-005) | Testes atuais, sem alteração |
| Teclado, foco, recarregar, 360 px e acessibilidade (FR-011, SC-002, SC-004) | Chrome, conforme [quickstart.md](./quickstart.md) |

## Complexity Tracking

Sem violações a justificar.
