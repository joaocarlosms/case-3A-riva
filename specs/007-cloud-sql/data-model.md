# Data Model: Conexão com o Cloud SQL

As tabelas são as da entrega [001](../001-ultimo-valor-confiavel/data-model.md), sem campos novos. Passam a ser criadas só se não existirem.

## Acessos

| Usuário | `observacoes` | `coletas` | Usado por |
|---|---|---|---|
| `postgres` | Dono | Dono | Só a preparação |
| `painel` | Lê | Lê | Painel |
| `coletor` | Lê e inclui | Lê e inclui | Preparação e, no futuro, o coletor |

Nenhum dos dois últimos altera, apaga ou cria tabelas.

## Gravação de uma coleta

1. Travar a série até o fim da transação.
2. Ler as observações da série.
3. Classificar a resposta: nova, repetida ou conflito.
4. Gravar a coleta e as observações novas, ou nada.
