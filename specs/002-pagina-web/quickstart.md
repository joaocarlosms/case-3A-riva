# Quickstart: validar a página web

## Pré-requisitos

Node.js 24 e npm. Sem Docker, rede ou conta em nuvem depois da instalação.

## Abrir

```bash
npm ci
npm run build
npm start
```

Abra http://localhost:3000. Para desenvolver, use `npm run dev`.

## Cenários

1. **Fim do dia 2**: a página mostra o conteúdo de [contracts/pagina.md](./contracts/pagina.md), igual ao de `npm run saida`.
2. **Recarregar**: 10 vezes, com os mesmos dados. Coberto por `npm run test:pagina`.
3. **Falha e série sem dados**: cobertas por `npm test`, com dados criados por nós.
4. **Celular**: no Chrome, com 360 px de largura, não há rolagem horizontal.
5. **Sem cor**: em escala de cinza, o atraso continua claro.
6. **Acessibilidade**: o Lighthouse não aponta erros na categoria.

## Verificações automáticas

```bash
npm run lint
npm run typecheck
npm test
npm run build
npm run test:pagina
```
