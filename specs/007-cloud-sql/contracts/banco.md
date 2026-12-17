# Contrato: configuração e preparação do banco

## Configuração, em `.env.local`

| Variável | Conteúdo | Quem usa |
|---|---|---|
| `CLOUD_SQL_INSTANCIA` | `projeto:região:instância` | Painel e preparação |
| `CLOUD_SQL_BANCO` | Nome do banco; padrão `painel_homologacao` | Painel e preparação |
| `CLOUD_SQL_SENHA_PAINEL` | Senha do usuário `painel` | Painel e preparação |
| `CLOUD_SQL_SENHA_COLETOR` | Senha do usuário `coletor` | Preparação |
| `CLOUD_SQL_SENHA_ADMIN` | Senha do usuário `postgres` | Preparação |

- Sem `CLOUD_SQL_INSTANCIA`, o painel usa o banco em memória.
- Com ela e sem `CLOUD_SQL_SENHA_PAINEL`, a consulta fica indisponível, e o registro informa a variável que falta.
- Depois da preparação, `CLOUD_SQL_SENHA_ADMIN` pode sair do arquivo.

## Comando `npm run banco:preparar`

Pode ser repetido. Termina com código 0 em caso de sucesso e 1 em caso de falha.

```text
Banco painel_homologacao pronto
Tabelas e acessos prontos
Coleta do CDI de 10/06/2026: sucesso
Coleta do IPCA de 10/06/2026: sucesso
Coleta do CDI de 11/06/2026: fonte indisponível
Observações gravadas: 2
```

## Registro ao iniciar o painel

- Em memória: `Cenário do case preparado`, como hoje.
- Cloud SQL: `Lendo do Cloud SQL`, sem o endereço nem o usuário.

## Falha do banco

As páginas e `/api/saude` seguem os contratos da entrega [003](../../003-visoes-comercial-operacao/contracts/saude.md): aviso de consulta indisponível e 503.
