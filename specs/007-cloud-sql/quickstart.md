# Quickstart: Conexão com o Cloud SQL

## Pré-requisitos

- Login feito com `gcloud auth application-default login`, em uma conta com o papel Cloud SQL Client.
- API `sqladmin.googleapis.com` ativada.
- `.env.local` preenchido a partir de `.env.example`. O Git ignora esse arquivo.

## Cloud SQL

1. Rodar `npm run banco:preparar` em um banco vazio. Esperado: 2 observações e 3 coletas.
2. Rodar `npm run dev` e comparar as visões com as da execução em memória. Esperado: iguais.
3. Reiniciar o painel. Esperado: nenhuma coleta nova.
4. Preparar de novo, só depois das conferências anteriores. Esperado: 2 observações e 6 coletas.
5. Remover o IP das redes autorizadas e abrir o painel. Esperado: continua funcionando.

## Banco local, para os testes

1. Iniciar um Postgres 18 no Docker.
2. Rodar `npm run test:banco`. Esperado: permissões, repetição e 20 disputas aprovadas.
3. Parar o banco com o painel aberto. Esperado: aviso nas páginas e 503 em `/api/saude`.
4. Religar o banco. Esperado: o painel volta sem ser reiniciado.

## Sem configuração

Em uma cópia nova, sem `.env.local`, seguir o README. Esperado: tudo como antes.
