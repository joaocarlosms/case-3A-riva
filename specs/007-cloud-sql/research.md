# Research: Conexão com o Cloud SQL

## 1. Como conectar

- **Decision**: conector oficial do Google com o cliente `pg`.
- **Rationale**: criptografa com TLS 1.3, confere a identidade do banco e dispensa gerenciar certificados e IPs. Usa o login do `gcloud` na máquina e a conta de serviço no Cloud Run, sem mudar o código.
- **Alternatives considered**: liberar o IP do autor, que muda e precisa ser mantido; o proxy do Cloud SQL, que é mais um programa para abrir antes do painel.

Fonte: [conector para Node.js](https://github.com/GoogleCloudPlatform/cloud-sql-nodejs-connector).

## 2. Senha ou login do Google no banco

- **Decision**: dois usuários do Postgres com senha, guardadas no `.env.local`.
- **Rationale**: na máquina do autor só existe uma conta Google. Com ela, painel e coletor teriam a mesma identidade, e a separação de acessos não existiria.
- **Alternatives considered**: login do Google (IAM). Vale reconsiderar no Cloud Run, onde cada serviço tem a própria conta e a senha deixaria de existir.

## 3. Criação dos usuários

- **Decision**: criar por SQL, no comando de preparação.
- **Rationale**: usuários com senha criados pelas ferramentas do Cloud SQL recebem o papel `cloudsqlsuperuser`, com poderes de administrador. O teste de permissões confirma que os nossos não têm esses poderes.

Fonte: [usuários do Cloud SQL](https://docs.cloud.google.com/sql/docs/postgres/users).

## 4. Coletas simultâneas

- **Decision**: `pg_advisory_xact_lock` por série, na mesma transação que lê, classifica e grava.
- **Rationale**: a segunda coleta espera a primeira e compara com o valor já gravado. A fonte é consultada antes, para não segurar a trava durante a espera da rede.
- **Alternatives considered**: só o `UNIQUE`, que protege o valor mas não registra o conflito; fila ou Redis, que seriam mais uma peça para manter.

## 5. Um código de consultas para os dois bancos

- **Decision**: as consultas ficam em um arquivo, e cada banco informa como executar e como abrir a transação.
- **Rationale**: os dois são Postgres. Duplicar as consultas permitiria que divergissem.
- **Alternatives considered**: ORM, desproporcional para duas tabelas.

## 6. Falha do banco

- **Decision**: a conexão é aberta na primeira consulta e refeita após uma falha. As mensagens de erro são trocadas por textos próprios antes do registro.
- **Rationale**: o painel volta sozinho quando o banco volta, e o registro não mostra endereço.
- **Alternatives considered**: usar o banco em memória como reserva. Mostraria dados de outra origem sem ninguém perceber.

## 7. Testes

- **Decision**: Postgres 18 no Docker e no CI, em um comando próprio, `npm run test:banco`.
- **Rationale**: o PGlite usa uma só conexão e não provaria a trava. O teste aceita apenas banco local, para nunca rodar no Cloud SQL.
