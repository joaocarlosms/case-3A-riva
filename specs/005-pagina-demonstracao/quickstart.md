# Quickstart: Página de demonstração

```bash
npm ci
npm run build
npm start
```

Abra http://localhost:3000/demonstracao.

| Verificação | Resultado esperado |
|---|---|
| Percorrer os 7 momentos com "Próximo" | Conforme o [contrato](./contracts/pagina.md), com 6 ações |
| Repetir só com o teclado | O foco não se perde; a página não pisca nem volta ao topo |
| Recarregar no momento 4 | Continua no momento 4 |
| Abrir `?momento=99` e `?momento=abc` | Mostra o início |
| Abrir `/operacao` depois | 1 alerta e 3 coletas |
| Ver o terminal do servidor | 3 registros de coleta e 1 de alerta |
| Largura de 360 px e Lighthouse | Sem rolagem horizontal da página e sem erros de acessibilidade |
| Comparar o tempo de início com o da entrega 004 | Diferença registrada na validação |
| `npm test` e `npm run test:pagina` | Tudo passa |
