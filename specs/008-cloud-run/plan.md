# Implementation Plan: Publicação do painel no Cloud Run

**Branch**: `feat/cloud-run` | **Date**: 2026-12-17 | **Spec**: [spec.md](./spec.md)

## Summary

Depois do merge na `develop`, o GitHub Actions monta uma imagem, confere com os exemplos do anexo, envia ao Artifact Registry e publica no Cloud Run sem acessos. O autor libera ou volta a versão por um botão no GitHub. A demonstração troca o banco em memória por um armazenamento leve.

## Technical Context

**Language/Version**: TypeScript 5 e Node.js 24

**Primary Dependencies**: nenhuma biblioteca nova. Docker só para publicar

**Storage**: Cloud SQL da entrega 007, só leitura; listas em memória na demonstração; PGlite na execução local e na conferência da imagem

**Testing**: `node:test`; a imagem rodando no GitHub Actions; a versão candidata no Cloud Run

**Target Platform**: Cloud Run em `us-central1`, a região do banco

**Project Type**: aplicação Next.js com App Router

**Performance Goals**: menos de 512 MB no painel publicado

**Constraints**: até 2 instâncias, zero sem uso; nenhuma senha no GitHub, no repositório ou na imagem; execução local sem mudança

**Scale/Scope**: um serviço, um ambiente

## Constitution Check

*GATE: verificado antes da pesquisa e de novo depois do desenho.*

| Princípio | Como o plano atende | Resultado |
|---|---|---|
| I. O dado confiável vem primeiro | A liberação exige valores, referências e status certos | Passa |
| II. O enunciado é a fonte da verdade | Identificado como extra; os avisos de dados fictícios continuam | Passa |
| III. Regras isoladas e testadas | As regras não mudam; um teste compara os dois armazenamentos | Passa |
| IV. Coleta e consulta separadas | O painel publicado só lê | Passa |
| V. Proporcionalidade | Um serviço, um script de preparação, sem Kubernetes nem Terraform | Passa |

## Project Structure

### Documentation (this feature)

```text
specs/008-cloud-run/
├── spec.md
├── plan.md
├── research.md
├── quickstart.md
├── contracts/
│   └── publicacao.md
├── checklists/
└── tasks.md          # próxima etapa
```

Sem `data-model.md`: nenhum dado é criado ou alterado.

### Source Code (repository root)

```text
Dockerfile                            # novo
.dockerignore                         # novo: deixa fora senhas, documentos e testes
next.config.ts                        # muda: saída reduzida só ao montar a imagem
.github/workflows/
├── ci.yml                            # muda: publica a candidata depois das verificações
└── liberar.yml                       # novo: libera ou volta uma versão
scripts/
├── preparar-gcp.sh                   # novo: serviços, contas, segredo e acessos
└── verificar-painel.ts               # novo: confere uma versão pelo endereço
src/
├── containers/demonstracao.ts        # muda: usa o armazenamento leve
└── services/repositorio-memoria.ts   # novo: listas com as regras do banco
tests/servicos/
├── repositorio.test.ts               # muda: os mesmos testes nos dois armazenamentos
└── verificacao.test.ts               # novo: a conferência recusa uma versão errada
tests/paginas/demonstracao-web.test.ts # muda: compara os dois armazenamentos
README.md e docs/                     # mudam: link e o que segue planejado
```

**Structure Decision**: mesmas pastas. A conferência é um só programa, usado na imagem, na candidata e depois da liberação.

## Como funciona

1. **Preparar o GCP, uma vez.** O script ativa os serviços, usa o registro de imagens já criado pelo autor e cria a conta do painel, o segredo e o acesso do GitHub. Também cria o serviço com uma página de exemplo do Google, para toda versão nossa já nascer sem acessos.
2. **Merge na `develop`.** Verificações, imagem, conferência da imagem, envio e publicação como `candidata`. Por último, a conferência da candidata.
3. **Liberar.** O autor escolhe a versão no GitHub. O programa confere a candidata antes e o link principal depois.
4. **Voltar.** A mesma ação, com o commit da versão anterior.

## Verificações

| O quê | Como |
|---|---|
| Demonstração igual e leve (FR-003, SC-007) | `npm test`; imagem com limite de 512 MB |
| Execução local igual (FR-012, SC-004) | Testes e saídas atuais, em cópia nova |
| Imagem conferida sem nuvem (FR-005, FR-006) | GitHub Actions |
| Só publica depois do merge e das verificações (FR-004) | Execuções do GitHub em um PR aberto e depois do merge |
| Conferência recusa erro (FR-007, SC-002) | `npm test`, com respostas erradas criadas por nós, e a imagem aprovada com uma configuração errada de propósito |
| Link, liberação e volta (FR-001, FR-002, FR-008, SC-001, SC-003) | [quickstart.md](./quickstart.md) |
| Acessos e limites (FR-009 a FR-011, SC-005) | Configuração lida do GCP e nova publicação depois da redução |
| Nenhuma senha (FR-013, SC-006) | Busca no repositório, na imagem e no registro |
| Documentos (FR-014) | Revisão do texto e dos links |

## Complexity Tracking

| Exceção | Por que é necessária | Alternativa descartada |
|---|---|---|
| Segundo armazenamento em memória | O PGlite chega a 1,1 GB, acima do limite de 512 MB | Mais memória no Cloud Run: mais cara e mais lenta para acordar |
