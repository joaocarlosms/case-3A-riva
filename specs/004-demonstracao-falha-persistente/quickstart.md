# Quickstart: Demonstração da falha persistente

Pré-requisitos: Node.js 24 e npm, em uma cópia nova do repositório.

```bash
npm ci
npm run demonstracao
```

| Verificação | Resultado esperado |
|---|---|
| Comparar a saída de `npm run -s demonstracao` com o [contrato](./contracts/saida.md) | Idêntica |
| `time npm run demonstracao` | Menos de 10 segundos |
| Repetir o comando 10 vezes | Saídas idênticas |
| `npm run saida` | A mesma saída do case |
| `npm test` | Tudo passa |
| `npm run build && npm run test:pagina` | Tudo passa: 3 registros de coleta e 1 de alerta |
