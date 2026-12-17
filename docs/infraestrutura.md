# Infraestrutura

**Provedor:** Google Cloud, que a empresa já utiliza. A execução local não depende dela.

| Situação | Partes |
|---|---|
| **No ar, em homologação** | [Painel](https://painel-jmvxzdfa2a-uc.a.run.app) no Cloud Run, banco no Cloud SQL, coletor, agendador, fonte simulada, senhas no Secret Manager e publicação pelo GitHub Actions |
| **Planejado** | Envio do alerta, fonte real e produção |

![Diagrama da infraestrutura: a equipe comercial acessa o painel no Cloud Run, que só lê o banco no Cloud SQL. O Cloud Scheduler inicia o coletor no Cloud Run Jobs, que chama a API da fonte, lê e inclui dados no banco e escreve logs. O Cloud Logging e o Monitoring enviam o alerta à operação. O Secret Manager entrega as senhas ao painel e ao coletor.](infraestrutura.png)

## Serviços

| Papel | Serviço | Por quê |
|---|---|---|
| Painel | Cloud Run | Desliga sem uso e guarda as versões anteriores |
| Coleta | Cloud Run Jobs e Cloud Scheduler | Liga, coleta e desliga, sem afetar o painel |
| Dados | Cloud SQL (Postgres) | Mesmo SQL da execução local |
| Imagens | Artifact Registry | Guarda a imagem aprovada, identificada pelo commit |
| Senhas | Secret Manager | Nada de senha no repositório |
| Logs e alertas | Cloud Logging e Monitoring | Transformam o log em aviso |

Homologação e produção têm painel, coletor, senhas e **banco próprios**. O que passa de uma para a outra é a versão aprovada, nunca os dados. No início, os dois bancos ficam no mesmo servidor, para reduzir o custo; em uso real, seriam separados.

## Acessos

| Quem | Pode |
|---|---|
| Painel | Só ler o banco |
| Coletor | Ler e incluir; não altera nem apaga observações |
| Agendador | Só iniciar o coletor |
| GitHub Actions | Publicar versões, com credencial temporária, só a partir da `develop` e da `main` |
| Operação | Ver logs e iniciar o coletor |

O coletor não tem endereço público, e o banco não aceita conexão direta da internet. O painel é aberto só porque os dados são fictícios; em uso real, exigiria login da empresa.

## Configurações

A mesma imagem roda em todos os ambientes. Endereços ficam em variáveis do Cloud Run, senhas no Secret Manager, horários no Scheduler e destino dos alertas no Monitoring.

## Diagnóstico de falhas

| O que se vê | Causa provável | O que fazer |
|---|---|---|
| Painel responde, coleta diz "fonte indisponível" | **Fonte**, ou a rede até ela | Aguardar a nova tentativa; chamar a fonte fora da aplicação para confirmar |
| Erro de contrato logo após publicar | **Versão** | Comparar com a anterior e voltar |
| Erro de contrato sem publicação recente | **Fonte** mudou o formato | Comparar a resposta com o contrato |
| `/api/saude` responde 503 após publicar | **Versão** ou configuração | Voltar à anterior |
| `/api/saude` responde 503 sem publicação recente | **Banco** | Conferir o Cloud SQL |
| "Coleta não executada" | **Agendador** ou coletor | Conferir a última execução |

`/api/saude` testa se o painel lê o banco. Um dado atrasado responde 200, porque o painel está funcionando.

## Coleta agendada

Às 19:00, em dias úteis, o agendador inicia o coletor. Ele chama a fonte por HTTP, com limite de 10 segundos e até 3 tentativas, só para falha de rede, 429 ou 5xx.

Em homologação, cada execução **repete as três coletas do case**, porque a fonte simulada só tem esses dias. O resultado do painel não muda, e nenhuma observação é duplicada. Em 3 execuções de teste, as coletas passaram de 3 para 12, e as observações continuaram 2.

## Custo inicial

**Cerca de US$ 10 por mês.** O banco é quase todo o gasto, porque cobra mesmo parado.

| Item | US$ por mês |
|---|---|
| Cloud SQL, menor máquina (`db-f1-micro`) | 7,67 |
| Disco de 10 GiB e backup | 1,78 |
| Agendamentos | 0,10 |
| Cloud Run, senhas, imagens e logs | 0, na faixa gratuita |

- **Banco atual:** foi criado com disco de 20 GB, que não pode ser reduzido. Isso soma perto de US$ 2 por mês.
- **Controle:** o painel tem limite de 2 instâncias e 512 MB. Falta criar o aviso de orçamento, em US$ 15.
- **Limite:** essa máquina não tem garantia de disponibilidade. Em uso real, o primeiro gasto a mais seria o banco.
- **A confirmar na calculadora:** IP público do banco, que pode aumentar o total, e preços de São Paulo. A conta usa os valores padrão das páginas, que entendemos ser os de Iowa.

Preços de 16/12/2026, sem impostos: [Cloud SQL](https://cloud.google.com/sql/pricing), [Cloud Run](https://cloud.google.com/run/pricing), [Scheduler](https://cloud.google.com/scheduler/pricing), [Logging](https://cloud.google.com/products/observability/pricing), [Secret Manager](https://cloud.google.com/secret-manager/pricing) e [Artifact Registry](https://cloud.google.com/artifact-registry/pricing).

## O que falta

Reduzir os papéis da conta do GitHub Actions, hoje mais amplos do que a publicação exige; enviar o alerta à operação; coletar a data do dia em uma fonte real, com calendário de dias úteis; e criar a produção.
