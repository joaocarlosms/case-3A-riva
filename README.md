# Painel de indicadores

Painel de CDI e IPCA para uma equipe comercial. Em construção: por enquanto há apenas o setup e a estrutura do projeto.

## Pré-requisitos

- Node.js 24
- npm

## Como rodar

A partir da raiz de uma cópia do repositório:

```bash
npm ci
npm run dev
```

O painel abre em http://localhost:3000.

## Verificações

```bash
npm test
npm run lint
npm run typecheck
```

Ainda não há testes escritos.

## Onde encontrar

As pastas de código entram no repositório junto com o primeiro arquivo de cada uma, então algumas ainda não existem.

| O quê | Onde |
|---|---|
| Lógica | `src/domain` |
| Exemplos da API | `src/common/mocks` |
| Verificações | `tests` |
| Documentos | `docs` |
| PRD: requisitos e critérios de aceite | [`docs/prd.md`](docs/prd.md) |
| System design e diagrama | [`docs/system-design.md`](docs/system-design.md) |

## Estrutura

Baseada em [Arquitetando uma aplicação Next.js](https://vinniciusgomes.medium.com/arquitetando-uma-aplica%C3%A7%C3%A3o-next-js-4e30f45d69ac), com adaptações descritas em `docs/notas-de-decisoes.md`.

| Pasta | Responsabilidade |
|---|---|
| `src/app` | Páginas e rotas do Next.js |
| `src/common/mocks` | Respostas de exemplo da API |
| `src/common/styles` | Estilos globais |
| `src/common/utils` | Funções reutilizáveis, como formatação |
| `src/components` | Componentes de interface |
| `src/configs` | Configurações globais |
| `src/containers` | Injeção de dependências: liga os serviços às regras |
| `src/domain` | Regras de negócio, sem dependência do Next.js ou do banco |
| `src/services` | Acesso à API da fonte e ao banco |
| `scripts` | Comandos de terminal |
| `tests` | Verificações automatizadas |
| `docs` | Decisões e documentos da entrega |
