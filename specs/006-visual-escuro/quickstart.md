# Quickstart: Visual escuro do painel

```bash
npm ci
npm run build
npm start
```

| Verificação | Resultado esperado |
|---|---|
| Abrir `/`, `/operacao` e `/demonstracao` | Mesmo visual, conforme o [contrato](./contracts/visual.md), com os valores de antes |
| Demonstração em 1366 × 768, em tela cheia | Os sete momentos sem rolagem |
| Seta para a direita, 6 vezes | Do início ao último momento |
| Notificação | Só às 19:00 de 11/06 e em 12/06; o log abre e mostra uma linha JSON |
| Seta nos extremos e Alt com seta | Nada muda; o navegador volta, como de costume |
| JavaScript desativado | Textos e links funcionam |
| Largura de 360 px | Uma coluna, aviso antes da linha do tempo, sem rolagem horizontal da página |
| Lighthouse nas três páginas | Sem erros de acessibilidade |
| Pedidos de rede | Só para o próprio servidor |
| `npm test`, `npm run test:pagina` e os dois comandos de terminal | Tudo passa, e as saídas são idênticas |
| Projetor ou tela da apresentação | Conferência do autor |
