# Quickstart: validar as duas visões

## Abrir

```bash
npm ci
npm run build
npm start
```

Comercial: http://localhost:3000. Operação: http://localhost:3000/operacao.

## Cenários

1. **Textos**: copiar o do CDI e o do IPCA e comparar com [contracts/paginas.md](./contracts/paginas.md).
2. **Cópia bloqueada**: com a permissão negada no navegador, a página avisa e o texto continua visível.
3. **Operação**: um alerta e três coletas, iguais aos do contrato.
4. **Registro**: no terminal do servidor, três linhas de coleta e uma de alerta, conforme [contracts/registro.md](./contracts/registro.md). Recarregar não acrescenta linhas.
5. **Celular e acessibilidade**: nas duas páginas, 360 px sem rolagem horizontal da página e Lighthouse sem erros na categoria.
6. **Terminal**: `npm run saida` imprime o mesmo texto de antes.

7. **Saúde**: `curl -i http://localhost:3000/api/saude` responde 200, mesmo com o CDI atrasado.

## Verificações automáticas

```bash
npm run lint
npm run typecheck
npm test
npm run build
npm run test:pagina
```
