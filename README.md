# Painel de indicadores

Painel de CDI e IPCA para uma equipe comercial. Mostra o último valor confiável de cada série e avisa quando ele está atrasado. Os dados são fictícios, do enunciado do case.

**Painel publicado:** https://painel-jmvxzdfa2a-uc.a.run.app. Se estiver parado, leva alguns segundos para abrir.

A solução roda localmente, como o case pede. Como extra, o painel está no Cloud Run, com o banco no Cloud SQL, e um agendador repete as coletas do case todo dia útil, chamando por HTTP uma fonte simulada.

## Pré-requisitos

- Node.js 24
- npm

## Como rodar

A partir da raiz de uma cópia do repositório:

```bash
npm ci
npm run dev
```

Abra http://localhost:3000. Não precisa de Docker nem de conta em nuvem: o banco roda em memória, dentro do Node.

| Página | Para quem | O que mostra |
|---|---|---|
| [`/`](http://localhost:3000) | Comercial | O último valor confiável de cada série e um texto pronto para o cliente |
| [`/operacao`](http://localhost:3000/operacao) | Operação | O que exige ação, com impacto e próximo passo, e as coletas feitas |
| [`/demonstracao`](http://localhost:3000/demonstracao) | Apresentação | Uma queda longa da fonte, passo a passo. Avança com as setas do teclado |

As duas primeiras mostram o fim do dia 2 do case. Na do comercial, o CDI de 10/06/2026 aparece como **ATRASADO**, e o IPCA de 05/2026, como **VIGENTE**. Na demonstração, os horários, as falhas e os valores depois de 10/06/2026 foram criados por nós, e nenhum alerta é enviado de verdade.

## Verificações

```bash
npm test
```

As duas verificações pedidas no case:

| Verificação | Onde |
|---|---|
| O registro repetido não duplica a observação | `tests/regras/coleta.test.ts` e `tests/servicos/repositorio.test.ts` |
| A falha conserva o último CDI com atraso, e o IPCA segue vigente | `tests/cenario/cenario.test.ts` |

## Comandos opcionais

Para conferir algo específico, sem depender da interface:

| Comando | O que faz |
|---|---|
| `npm run saida` | Mostra no terminal a situação no fim do dia 2 |
| `npm run demonstracao` | Mostra no terminal a queda longa da fonte, com os alertas |
| `npm run lint` e `npm run typecheck` | Conferem o estilo e os tipos do código |
| `npm run build` e `npm start` | Geram e abrem a versão de produção |
| `npm run test:pagina` | Testa as páginas no servidor real, depois do `npm run build` |

Com o servidor aberto, `/api/saude` responde 200 se o painel consegue ler os dados e 503 se não consegue. O terminal mostra uma linha JSON para cada coleta e cada alerta.

### Ler do Cloud SQL

Opcional, e exige uma instância própria no GCP. Sem essa configuração, o painel usa o banco em memória.

1. Entre com `gcloud auth application-default login`, em uma conta com o papel Cloud SQL Client.
2. Copie `.env.example` para `.env.local` e preencha. O Git ignora esse arquivo.
3. Rode `npm run banco:preparar` uma vez. Ele cria o banco, as tabelas e os acessos, e grava o cenário do case.
4. Rode `npm run dev`. O terminal mostra "Lendo do Cloud SQL".

A saída no terminal, a demonstração e os testes continuam em memória. `npm run test:banco` confere as permissões e as coletas simultâneas em um Postgres local.

### Publicar no Cloud Run

Opcional. O Docker é usado só aqui, pelo GitHub Actions.

1. `GCP_PROJETO=id-do-projeto bash scripts/preparar-gcp.sh` prepara o GCP, uma vez.
2. O merge na `develop` publica uma versão candidata, que não recebe acessos.
3. A ação **Liberar versão**, no GitHub, coloca a candidata no link ou volta para um commit anterior.
4. `GCP_PROJETO=id-do-projeto bash scripts/preparar-coleta.sh` cria a fonte simulada, o coletor e o agendador, uma vez.

Detalhes no [plano de deploy](docs/deploy/README.md).

## Onde encontrar

| O quê | Onde |
|---|---|
| Lógica | `src/domain` |
| Exemplos da API | `src/common/mocks` |
| Verificações | `tests` |
| Documentos, uma pasta por assunto | [`docs`](docs/README.md) |
| PRD: requisitos e situação de cada um | [`docs/prd`](docs/prd/README.md) |
| Especificação, plano e tarefas | [`specs/001-ultimo-valor-confiavel`](specs/001-ultimo-valor-confiavel/spec.md), [`specs/002-pagina-web`](specs/002-pagina-web/spec.md), [`specs/003-visoes-comercial-operacao`](specs/003-visoes-comercial-operacao/spec.md), [`specs/004-demonstracao-falha-persistente`](specs/004-demonstracao-falha-persistente/spec.md), [`specs/005-pagina-demonstracao`](specs/005-pagina-demonstracao/spec.md), [`specs/006-visual-escuro`](specs/006-visual-escuro/spec.md), [`specs/007-cloud-sql`](specs/007-cloud-sql/spec.md), [`specs/008-cloud-run`](specs/008-cloud-run/spec.md) e [`specs/009-coleta-agendada`](specs/009-coleta-agendada/spec.md) |
| System design e diagrama | [`docs/system-design`](docs/system-design/README.md) |
| Proposta de infraestrutura | [`docs/infraestrutura`](docs/infraestrutura/README.md) |
| Plano de deploy e fluxo de publicação | [`docs/deploy`](docs/deploy/README.md) |
| Registro de uso de IA | [`docs/uso-de-ia`](docs/uso-de-ia/README.md) |

## Estrutura

Baseada em [Arquitetando uma aplicação Next.js](https://vinniciusgomes.medium.com/arquitetando-uma-aplica%C3%A7%C3%A3o-next-js-4e30f45d69ac), com adaptações descritas em [`docs/decisoes`](docs/decisoes/README.md).

| Pasta | Responsabilidade |
|---|---|
| `src/app` | Páginas e rotas do Next.js |
| `src/common/mocks` | Respostas de exemplo da API |
| `src/common/styles` | Estilos globais |
| `src/common/utils` | Funções reutilizáveis, como formatação |
| `src/components` | Componentes da página |
| `src/configs` | Configurações globais |
| `src/containers` | Injeção de dependências: liga os serviços às regras |
| `src/domain` | Regras de negócio, sem dependência do Next.js ou do banco |
| `src/services` | Acesso à API da fonte e ao banco |
| `scripts` | Comandos de terminal |
| `tests` | Verificações, por funcionalidade: `regras`, `cenario`, `servicos`, `paginas` e `textos` |
| `specs` | Especificação, plano e tarefas de cada entrega |
| `docs` | Decisões e documentos da entrega |

## Como o projeto é desenvolvido

Cada entrega segue o [Spec Kit](https://github.com/github/spec-kit): especificação, plano, tarefas, análise, implementação e convergência. Os princípios do projeto estão em [`.specify/memory/constitution.md`](.specify/memory/constitution.md).
