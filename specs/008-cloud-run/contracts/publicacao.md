# Contrato: publicação do painel

## Conferência: `scripts/verificar-painel.ts ENDEREÇO`

| Página | Resultado esperado |
|---|---|
| `/api/saude` | 200 |
| `/` | CDI 0,040%, 10/06/2026, ATRASADO; IPCA 0,35%, 05/2026, VIGENTE; aviso de dados fictícios |
| `/operacao` | "CDI de 11/06/2026 não foi recebido" |
| `/demonstracao?momento=4` | "Falha 3 de 3" e o aviso de dados criados por nós |

Termina com código 0 se tudo estiver certo. Se não, termina com 1 e diz o que faltou. Tenta de novo por até 1 minuto, porque o painel pode estar acordando.

## Variáveis no GitHub, sem segredo

| Variável | Conteúdo |
|---|---|
| `GCP_PROJETO` | ID do projeto |
| `GCP_NUMERO` | Número do projeto |

Sem elas, as verificações rodam e nada é publicado.

## Ação "Liberar versão"

| Campo | Conteúdo |
|---|---|
| Commit | Vazio para a candidata; o commit da versão, para voltar |

## Contas

| Conta | Acessos no fim da entrega |
|---|---|
| `painel` | Conectar ao Cloud SQL e ler a própria senha |
| `github-actions` | Enviar imagens, publicar e direcionar o painel, e usar só a conta `painel` |

## Serviço

Nome `painel`, 512 MB, de 0 a 2 instâncias. Versões identificadas pelo commit. As 10 imagens mais recentes são mantidas.
