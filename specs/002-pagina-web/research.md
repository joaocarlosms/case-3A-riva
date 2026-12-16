# Research: Página web do painel

As decisões 1 a 4 foram testadas em uma cópia descartável do projeto, com Next.js 16.5.2.

## 1. Quando processar o cenário

- **Decision**: em `register()`, de `src/instrumentation.ts`, que o Next.js chama uma vez quando o servidor inicia.
- **Rationale**: nenhuma visita dispara coleta (FR-004), e visitas simultâneas encontram os dados prontos. No teste, a preparação rodou uma vez no início e nenhuma no build.
- **Alternatives considered**: processar na primeira visita (mais simples, mas a consulta passaria a coletar); gravar em arquivo com um comando separado (mais um passo no README).
- **No GCP**: a coleta será o Cloud Run Job, e a página lerá o Cloud SQL. Esta preparação existe só para a execução local.

## 2. Onde guardar o painel

- **Decision**: em `globalThis`, por `src/containers/painel-web.ts`, que só exporta preparar e consultar.
- **Rationale**: o Next.js pode carregar a inicialização e a página em pacotes separados, com cópias diferentes de um módulo. O `globalThis` é o mesmo no processo. No modo de desenvolvimento, o painel continuou disponível após editar o arquivo.
- **Alternatives considered**: variável do módulo, que depende de como o Next.js divide os pacotes.

## 3. Página dinâmica

- **Decision**: `await connection()` dentro de um componente envolvido por `<Suspense>`.
- **Rationale**: o projeto usa `cacheComponents`. Sem isso, a consulta poderia rodar durante o build, quando não há dados. O título e o aviso ficam prontos, e só as séries esperam a consulta.
- **Alternatives considered**: `dynamic = "force-dynamic"`, do modelo anterior de cache; rota de API com busca no navegador, que acrescenta uma camada sem necessidade.

## 4. Falhas

- **Decision**: `SituacaoAtual` captura o erro da consulta, registra no log e mostra a mensagem. Uma falha na preparação é registrada e não interrompe o servidor; a página mostra a mesma mensagem.
- **Rationale**: falha de consulta é esperada, e a pessoa não deve ver detalhes técnicos. Sem capturar a falha da preparação, o Next.js respondeu um erro 500 genérico no teste.
- **Alternatives considered**: `error.tsx`, feito para erros inesperados. Esta falha é esperada, e tratá-la no servidor permite registrá-la no log e testá-la sem navegador.
- **Limite**: se a falha for na preparação, é preciso reiniciar o servidor. Se for na consulta, basta recarregar.

## 5. Como testar componentes

- **Decision**: `node:test` com `react-dom/server`, e um arquivo de apoio que converte `.tsx` com o TypeScript já instalado. Um segundo teste abre a página no servidor real.
- **Rationale**: o Node.js não lê JSX. O apoio tem cerca de 15 linhas e evita três dependências. O teste com servidor cobre a ligação entre inicialização, banco e página, que o primeiro não vê.
- **Alternatives considered**: Vitest com Testing Library e Playwright, desproporcionais para uma página sem interação.

## 6. Estilos

- **Decision**: CSS puro em `globals.css`.
- **Rationale**: uma página e dois cartões. Biblioteca de interface ou Tailwind não resolveriam nenhum problema presente.
