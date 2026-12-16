# Painel de indicadores

Painel de CDI e IPCA para uma equipe comercial. Mostra o último valor confiável de cada série e avisa quando ele está atrasado. Os dados são fictícios, do enunciado do case.

A solução roda localmente, como o case pede. A publicação no GCP está planejada, mas não foi feita.

## Pré-requisitos

- Node.js 24
- npm

## Como rodar

A partir da raiz de uma cópia do repositório:

```bash
npm ci
npm run saida
```

O comando processa as respostas do anexo e mostra a situação no fim do dia 2:

```text
CDI (diário)
  Valor:      0,040%
  Referência: 10/06/2026
  Status:     ATRASADO (fonte indisponível em 11/06/2026)
  Orientação: A atualização de 11/06/2026 não chegou. Ao usar este valor, informe a data de referência.

IPCA (mensal)
  Valor:      0,35%
  Referência: 05/2026
  Status:     VIGENTE
```

Não precisa de Docker nem de conta em nuvem: o banco roda em memória, dentro do Node.

### Demonstração da falha persistente

```bash
npm run demonstracao
```

O cenário do case tem uma única falha. Este comando simula uma fonte fora do ar por várias execuções: o alerta sai na terceira falha seguida, não se repete e é encerrado quando o dado chega. Depois, mostra um valor divergente, que alerta na hora. Os horários, as falhas e os valores depois de 10/06/2026 foram criados por nós. Nenhum alerta é enviado de verdade. A página `/demonstracao` mostra a mesma sequência, avança com as setas do teclado e simula a notificação que a operação receberia, com o log que a gerou.

### Páginas web

```bash
npm run build
npm start
```

| Endereço | Para quem | O que mostra |
|---|---|---|
| http://localhost:3000 | Comercial | A mesma consulta do terminal e um texto pronto para o cliente |
| http://localhost:3000/operacao | Operação | O que exige ação, com impacto e próximo passo, e as coletas feitas |
| http://localhost:3000/demonstracao | Apresentação | Uma queda longa da fonte, passo a passo, com dados criados por nós |
| http://localhost:3000/api/saude | Monitoramento | 200 se o painel consegue ler os dados, 503 se não |

O servidor escreve no terminal uma linha JSON para cada coleta e cada alerta. O cenário é processado uma vez, quando o servidor inicia, e cada visita só lê os dados gravados. Para desenvolver, use `npm run dev`.

## Verificações

```bash
npm test
npm run lint
npm run typecheck
npm run build && npm run test:pagina   # abre as páginas no servidor real
```

As duas verificações pedidas no case:

| Verificação | Onde |
|---|---|
| O registro repetido não duplica a observação | `tests/regras/coleta.test.ts` e `tests/servicos/repositorio.test.ts` |
| A falha conserva o último CDI com atraso, e o IPCA segue vigente | `tests/cenario/cenario.test.ts` |

## Onde encontrar

| O quê | Onde |
|---|---|
| Lógica | `src/domain` |
| Exemplos da API | `src/common/mocks` |
| Verificações | `tests` |
| Documentos | `docs` |
| PRD: requisitos e situação de cada um | [`docs/prd.md`](docs/prd.md) |
| Especificação, plano e tarefas | [`specs/001-ultimo-valor-confiavel`](specs/001-ultimo-valor-confiavel/spec.md), [`specs/002-pagina-web`](specs/002-pagina-web/spec.md), [`specs/003-visoes-comercial-operacao`](specs/003-visoes-comercial-operacao/spec.md), [`specs/004-demonstracao-falha-persistente`](specs/004-demonstracao-falha-persistente/spec.md), [`specs/005-pagina-demonstracao`](specs/005-pagina-demonstracao/spec.md) e [`specs/006-visual-escuro`](specs/006-visual-escuro/spec.md) |
| System design e diagrama | [`docs/system-design.md`](docs/system-design.md) |
| Proposta de infraestrutura | [`docs/infraestrutura.md`](docs/infraestrutura.md) |
| Plano de deploy | [`docs/plano-de-deploy.md`](docs/plano-de-deploy.md) |
| Registro de uso de IA | [`docs/uso-de-ia.md`](docs/uso-de-ia.md) |

## Estrutura

Baseada em [Arquitetando uma aplicação Next.js](https://vinniciusgomes.medium.com/arquitetando-uma-aplica%C3%A7%C3%A3o-next-js-4e30f45d69ac), com adaptações descritas em `docs/notas-de-decisoes.md`.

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
