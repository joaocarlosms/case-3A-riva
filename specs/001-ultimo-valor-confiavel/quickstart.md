# Quickstart: validar o último valor confiável

## Pré-requisitos

Node.js 24 e npm. Não precisa de Docker, conta em nuvem nem rede depois da instalação.

## Preparar

```bash
npm ci
```

## 1. Saída do fim do dia 2

```bash
npm run saida
```

**Esperado**: texto igual ao de [saida-terminal.md](./contracts/saida-terminal.md#fim-do-dia-2).

## 2. Verificações automatizadas

```bash
npm test
```

**Esperado**: todas passam. As duas exigidas pelo case:

| Verificação | Arquivo |
|---|---|
| O registro repetido não duplica a observação | `tests/regras/coleta.test.ts` e `tests/servicos/repositorio.test.ts` |
| A falha conserva o último CDI com atraso, e o IPCA segue vigente | `tests/cenario/cenario.test.ts` |

## 3. Qualidade

```bash
npm run lint
npm run typecheck
npm run build
```

**Esperado**: os três terminam sem erro.

## 4. Conferência manual

1. Comparar os arquivos de `src/common/mocks` com o anexo do case.
2. Confirmar que `src/services/consulta.ts` não usa a fonte.
3. Confirmar que nenhum arquivo de `src/domain` importa Next.js ou banco.
