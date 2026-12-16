# Implementation Plan: Página web do painel

**Branch**: `feat/pagina-web` | **Date**: 2026-12-16 | **Spec**: [spec.md](./spec.md)

## Summary

Uma página do Next.js mostra a situação do fim do dia 2, lida pela mesma consulta da saída de terminal. O cenário é processado uma vez, quando o servidor inicia. Cada visita só lê o banco. Textos e números vêm da formatação que já existe.

## Technical Context

**Language/Version**: TypeScript 5 e Node.js 24

**Primary Dependencies**: Next.js 16.5.2 e React 19, já instalados. Nenhuma dependência nova.

**Storage**: o mesmo PGlite em memória da entrega 001, mantido enquanto o servidor estiver ligado

**Testing**: `node:test` para os componentes; um teste com o servidor real depois do build

**Target Platform**: navegadores atuais, a partir de 360 px de largura

**Project Type**: aplicação Next.js com App Router

**Performance Goals**: sem meta. São duas séries lidas da memória.

**Constraints**: sem rede externa, credenciais ou relógio da máquina; nenhuma coleta durante uma visita

**Scale/Scope**: uma página, duas séries

## Constitution Check

*GATE: verificado antes da pesquisa e de novo depois do desenho.*

| Princípio | Como o plano atende | Resultado |
|---|---|---|
| I. O dado confiável vem primeiro | Valor sempre com unidade, referência e status; na falha, a página não mostra valores | Passa |
| II. O enunciado é a fonte da verdade | RF-15 identificado como extra; aviso de dados fictícios visível; dados nossos só nos testes | Passa |
| III. Regras isoladas e testadas | `src/domain` não muda; a página só exibe o que a consulta devolve | Passa |
| IV. Coleta e consulta separadas | A coleta roda na inicialização do servidor; a página recebe apenas a função de consulta | Passa |
| V. Proporcionalidade | Sem dependência nova, biblioteca de interface ou rota de API | Passa |

## Project Structure

### Documentation (this feature)

```text
specs/002-pagina-web/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/pagina.md
├── checklists/
└── tasks.md          # próxima etapa
```

### Source Code (repository root)

```text
src/
├── instrumentation.ts            # novo: prepara o cenário quando o servidor inicia
├── app/page.tsx                  # muda: título, aviso e situação das séries
├── app/layout.tsx                # sem mudança prevista
├── common/styles/globals.css     # muda: estilos da página
├── common/utils/formatacao.ts    # muda: exporta nome da série e texto do status
├── components/
│   ├── situacao-atual.tsx        # novo: consulta e escolhe entre dados e falha
│   ├── cartao-serie.tsx          # novo: uma série
│   └── consulta-indisponivel.tsx # novo: mensagem de falha
└── containers/
    ├── painel.ts                 # muda: função que processa o cenário, usada também pelo terminal
    └── painel-web.ts             # novo: guarda o painel do servidor e só expõe a consulta

scripts/saida-dia-2.ts            # muda: usa a mesma preparação do cenário

tests/
├── apoio/tsx.ts                  # novo: permite importar componentes .tsx no node:test
├── pagina.test.ts                # novo: cenário, falha e série sem dados
└── pagina/servidor.test.ts       # novo: página no servidor real, após o build
```

**Structure Decision**: segue as pastas da decisão 7. `src/components` passa a existir porque agora há interface.

## Fluxo

1. O servidor inicia, e `src/instrumentation.ts` processa as três respostas do anexo uma única vez.
2. Uma pessoa abre a página. O título e o aviso de dados fictícios já estão prontos; o espaço das séries mostra "Consultando os dados...".
3. `SituacaoAtual` espera a visita, chama a consulta e mostra um cartão por série.
4. Se a consulta falhar, o erro vai para o log do servidor, e a página mostra só a mensagem de indisponibilidade.

## Verificações

| O quê | Como |
|---|---|
| Campos iguais aos do terminal, falha e série sem dados (FR-001 a FR-003, FR-007 a FR-009) | `npm test` |
| Página no servidor real e 10 visitas sem nova coleta (FR-004, SC-002) | `npm run test:pagina`, depois do build; também no CI |
| 360 px, escala de cinza e acessibilidade (FR-005, FR-006, SC-003, SC-004) | Chrome, conforme [quickstart.md](./quickstart.md) |

## Complexity Tracking

Sem violações a justificar.
