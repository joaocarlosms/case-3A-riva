# Implementation Plan: Visões do comercial e da operação

**Branch**: `feat/visoes-comercial-operacao` | **Date**: 2026-12-16 | **Spec**: [spec.md](./spec.md)

## Summary

A página inicial ganha um texto pronto para o cliente, com botão de copiar. Uma página nova, `/operacao`, mostra os alertas que exigem ação e as coletas feitas. Os alertas são calculados na consulta, por uma regra pura, a partir dos dados gravados. O coletor passa a registrar cada coleta em uma linha JSON, e o fim do dia registra cada alerta uma vez.

## Technical Context

**Language/Version**: TypeScript 5 e Node.js 24

**Primary Dependencies**: Next.js 16.5.2 e React 19, já instalados. Nenhuma dependência nova.

**Storage**: o mesmo PGlite em memória; a tabela `coletas` ganha `novas` e `repetidas`

**Testing**: `node:test` para regras, textos e componentes; servidor real e Chrome para a cópia e a acessibilidade

**Target Platform**: navegadores atuais, a partir de 360 px de largura

**Project Type**: aplicação Next.js com App Router

**Performance Goals**: sem meta. São duas séries e três coletas.

**Constraints**: nenhuma coleta, gravação ou registro de alerta durante uma visita; saída de terminal idêntica

**Scale/Scope**: duas páginas, um endereço de saúde, três tipos de alerta

## Constitution Check

*GATE: verificado antes da pesquisa e de novo depois do desenho.*

| Princípio | Como o plano atende | Resultado |
|---|---|---|
| I. O dado confiável vem primeiro | O texto para o cliente leva unidade, referência e ressalva; conflito vira alerta, e o valor gravado é mantido | Passa |
| II. O enunciado é a fonte da verdade | Tudo identificado como extra; a tela só mostra o cenário do case; conflitos e erros ficam nos testes | Passa |
| III. Regras isoladas e testadas | `src/domain/alertas.ts` é pura e recebe os dados como parâmetro | Passa |
| IV. Coleta e consulta separadas | As páginas recebem só funções de consulta; o registro do alerta acontece no fim do cenário, e não na visita | Passa |
| V. Proporcionalidade | Sem dependência, tabela ou serviço novo; um único componente de navegador | Passa |

## Project Structure

### Documentation (this feature)

```text
specs/003-visoes-comercial-operacao/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── paginas.md
│   ├── saude.md
│   └── registro.md
├── checklists/
└── tasks.md          # próxima etapa
```

### Source Code (repository root)

```text
src/
├── app/
│   ├── page.tsx                  # muda: navegação
│   ├── operacao/page.tsx         # novo: visão da operação
│   └── api/saude/route.ts        # novo: 200 ou 503 para o monitoramento
├── common/
│   ├── styles/globals.css        # muda: navegação, texto, alertas e tabela
│   └── utils/
│       ├── formatacao.ts         # muda: resultado da coleta
│       ├── texto-cliente.ts      # novo: frase para o cliente
│       └── texto-alerta.ts       # novo: problema, impacto, motivo e ação
├── components/
│   ├── navegacao.tsx             # novo: links entre as visões
│   ├── cartao-serie.tsx          # muda: inclui o texto para o cliente
│   ├── copiar-texto.tsx          # novo: botão, único que roda no navegador
│   ├── visao-operacao.tsx        # novo: consulta e escolhe entre dados e falha
│   ├── lista-alertas.tsx         # novo
│   └── tabela-coletas.tsx        # novo
├── containers/
│   ├── painel.ts                 # muda: recebe o registrador
│   └── painel-web.ts             # muda: consulta da operação e registro do fim do dia
├── domain/
│   ├── tipos.ts                  # muda: quantidades da coleta e tipo Alerta
│   ├── coleta.ts                 # muda: preenche as quantidades
│   └── alertas.ts                # novo: quais problemas exigem ação
└── services/
    ├── coletor.ts                # muda: registra cada coleta
    ├── consulta-operacao.ts      # novo: alertas e coletas
    ├── registro.ts               # novo: eventos em JSON
    ├── saude.ts                  # novo: monta a resposta 200 ou 503, testável sem o Next.js
    └── repositorio-pglite.ts     # muda: quantidades e lista de coletas

tests/
├── alertas.test.ts               # novo
├── texto-cliente.test.ts         # novo
├── registro.test.ts              # novo
├── operacao.test.ts              # novo: visão da operação
├── saude.test.ts                 # novo
└── ...                           # coleta, repositorio, pagina e servidor.e2e mudam
```

**Structure Decision**: mesmas pastas das entregas anteriores. A regra (o que exige ação) fica em `src/domain`, e as palavras ficam em `src/common/utils`.

## Fluxo

1. O servidor inicia e processa as três coletas. Cada uma gera uma linha de registro.
2. No fim do cenário, os alertas são calculados e registrados uma vez.
3. `/` consulta a situação das séries e mostra os cartões com o texto para o cliente.
4. `/operacao` lê o banco, recalcula os mesmos alertas e lista as coletas. Nada é gravado nem registrado.
5. `/api/saude` faz a mesma consulta do comercial e responde 200 ou 503.

## Verificações

| O quê | Como |
|---|---|
| Textos, tipos de alerta, lista de coletas e registro (FR-002 a FR-010, FR-013) | `npm test` |
| As duas páginas no servidor real; 10 visitas sem novos registros (FR-001, FR-009, SC-005) | `npm run test:pagina` |
| Endereço de saúde com 200 e 503 (FR-014, SC-007) | `npm test` para os dois casos; `npm run test:pagina` para o 200 com o CDI atrasado |
| Saída de terminal idêntica (FR-012) | `tests/cenario/cenario.test.ts`, sem alteração |
| Copiar, cópia bloqueada, 360 px e acessibilidade (FR-002, FR-011, SC-002, SC-006) | Chrome, conforme [quickstart.md](./quickstart.md) |

## Complexity Tracking

Sem violações a justificar.
