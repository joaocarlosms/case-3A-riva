# Proposta de infraestrutura

Esta é uma proposta: **nada foi publicado ainda**. O case exige só a execução local, que não depende de nenhum serviço abaixo. O que o sistema faz e por quê está no [system design](system-design.md).

**Provedor: Google Cloud (GCP).** Segundo informação recebida, a empresa já o utiliza, e ele tem um serviço gerenciado para cada papel do desenho.

## Serviços

```mermaid
flowchart LR
  comercial([Equipe comercial]) -->|HTTPS| painel[Painel<br/>Cloud Run]
  painel -->|só lê| banco[(Postgres<br/>Cloud SQL)]
  agenda[Cloud Scheduler] -->|inicia| coletor[Coletor<br/>Cloud Run Jobs]
  coletor -->|lê e grava| banco
  coletor -->|chama| fonte[API da fonte]
  coletor -->|log em JSON| logs[Cloud Logging<br/>e Monitoring]
  painel -->|log| logs
  logs -->|alerta| operacao([Operação])
  segredos[Secret Manager] -.->|senha de leitura| painel
  segredos -.->|senha de gravação| coletor
```

O painel não tem seta para a fonte. É por isso que ele continua no ar quando ela falha.

| Papel | Serviço | Por quê |
|---|---|---|
| Hospedar o painel | Cloud Run | Roda o Next.js em contêiner, desliga sem uso e guarda as versões anteriores |
| Executar a coleta | Cloud Run Jobs | Liga, coleta e desliga. Um erro aqui não derruba o painel |
| Iniciar a coleta | Cloud Scheduler | É o cron. O coletor decide se há algo a buscar |
| Armazenar os dados | Cloud SQL (Postgres) | O mesmo SQL da execução local, com a chave única que impede duplicatas |
| Guardar senhas | Secret Manager | Nenhuma senha no repositório nem na imagem |
| Registrar e alertar | Cloud Logging e Monitoring | Transformam o log do coletor em aviso para a operação |
| Guardar as imagens | Artifact Registry | Cada imagem é identificada pelo commit |

As alternativas, como um servidor sempre ligado, estão na [decisão 11](notas-de-decisoes.md#11-execução-serverless-com-cloud-run).

### Ambientes

Homologação e produção são separadas: cada uma tem painel, coletor, agendamentos, usuários, senhas e **banco próprios**. Para reduzir o custo inicial, os dois bancos ficam no mesmo servidor do Cloud SQL:

```text
Servidor do Cloud SQL
├── banco de homologação   ← dados de teste
└── banco de produção      ← dados que o comercial vê
```

**O que passa da homologação para a produção é a versão aprovada, e nunca os dados.** A mesma imagem passa a usar o banco de produção, que tem as próprias coletas. Um valor de teste não pode chegar a um cliente.

**Risco aceito:** se o servidor cair, os dois ambientes param. Em uso real, cada um teria o próprio projeto e o próprio servidor.

## Acessos

Cada parte tem a própria conta de serviço, só com o que precisa:

| Quem | Pode | Não pode |
|---|---|---|
| Painel | Conectar ao banco com um usuário que só lê; ler a própria senha | Gravar no banco ou iniciar a coleta |
| Coletor | Conectar ao banco com um usuário que lê e inclui; ler a própria senha | Alterar ou apagar observações |
| Agendador | Iniciar o coletor | Acessar o banco ou as senhas |
| GitHub Actions | Enviar imagens e publicar versões, por uma credencial temporária (Workload Identity Federation) | Ler as senhas do banco |
| Pessoas | Operação: ver logs e iniciar o coletor. Só o responsável técnico administra | Usar uma conta compartilhada |

- **O coletor não tem endereço público.** Só quem tem permissão o inicia.
- **O banco não aceita conexão direta da internet.** Nenhuma rede é autorizada. O Cloud Run se conecta pelo canal do próprio Cloud SQL, que é criptografado e confere a permissão.
- **O painel será público só porque os dados são fictícios.** Em uso real, exigiria o login da empresa.

## Configurações

A imagem é a mesma em todos os ambientes. O que muda vem de fora dela:

| Configuração | Onde fica |
|---|---|
| Endereço da fonte, conexão do banco e nome do ambiente | Variáveis de ambiente do Cloud Run |
| Senhas do banco | Secret Manager |
| Horários da coleta | Cloud Scheduler |
| Quem recebe os alertas e por qual canal | Cloud Monitoring, fora do repositório |

O canal começa pelo e-mail e pode mudar sem alterar o coletor.

## Diagnóstico de falhas

O ponto de partida é separar três casos: a fonte falhou, a versão publicada tem problema ou o banco está fora.

| O que se vê | Causa provável | Próximo passo |
|---|---|---|
| `/api/saude` responde 200 e a coleta registra "fonte indisponível" | **Fonte**, ou a rede da versão nova | Chamar a fonte fora da aplicação, no mesmo ambiente. Se ela também falhar, não voltar a versão: o painel mantém o último valor, e o coletor tenta de novo |
| A coleta registra erro de contrato ou 400 logo após uma publicação | **Versão** | Comparar com a versão anterior e voltar, se ela funcionar |
| A coleta registra erro de contrato sem publicação recente | **Fonte mudou o contrato** | Comparar a resposta com o contrato |
| `/api/saude` responde 503 logo após uma publicação | **Versão**, incluindo senha ou conexão | Voltar à versão anterior e ler o log |
| `/api/saude` responde 503 sem publicação recente | **Banco** | Conferir a instância do Cloud SQL |
| O painel mostra "coleta não executada" | **Agendador ou coletor** | Conferir a última execução do job |

- **`/api/saude`** testa se o painel consegue ler o banco. Um dado atrasado responde 200, porque o painel está funcionando.
- **O log de cada coleta e de cada alerta** é uma linha JSON, com indicador, data e resultado. O Cloud Logging permite filtrar por esses campos.
- **O histórico de coletas fica no banco** e aparece na visão da operação, mesmo depois que os logs expiram (30 dias no padrão).

As regras de quando avisar a operação estão em [Alertas](system-design.md#alertas).

## Custo inicial

**Cerca de US$ 10 por mês**, quase tudo do banco, que cobra mesmo parado.

| Item | Conta | US$ por mês |
|---|---|---|
| Cloud SQL, menor máquina (`db-f1-micro`) | 0,0105 por hora × 730 h | 7,67 |
| Disco SSD de 10 GiB | 0,17 por GiB | 1,70 |
| Backups, até 1 GiB | 0,08 por GiB | 0,08 |
| Cloud Scheduler, 4 agendamentos | 3 gratuitos; 0,10 pelo outro | 0,10 |
| Cloud Run, painel e coletor | Dentro da faixa gratuita | 0 |
| Secret Manager, Artifact Registry e Logging | Dentro da faixa gratuita | 0 |
| **Total** | | **9,55** |

Premissas da conta:

- **Coletor:** cerca de 10 execuções por dia útil em cada ambiente, com 1 vCPU. Cada uma é cobrada por no mínimo 1 minuto, o que dá perto de 26 mil vCPU-segundos por mês. A faixa gratuita é de 240 mil.
- **Agendamentos:** dois por ambiente, a janela do dia e a tentativa da manhã. Um agendamento pausado também é cobrado.
- **Faixas gratuitas:** valem para a conta de cobrança inteira. Se a empresa já as usa, o custo sobe um pouco.
- **Imagens:** a faixa gratuita é de 0,5 GiB, então as antigas precisam ser apagadas.

Preços consultados em 16/12/2026, sem impostos e câmbio. A página mostra os valores padrão, que entendemos ser os de Iowa (`us-central1`). **Falta confirmar na [calculadora](https://cloud.google.com/products/calculator)** a cobrança do IP público do banco, que pode aumentar o total, e os preços de São Paulo.

### Como o custo fica sob controle

- **Aviso de orçamento** em US$ 15 por mês. Ele avisa, mas não interrompe os serviços.
- **Limite de 2 instâncias do painel,** para um pico não gerar custo nem esgotar as conexões do banco.
- **Região:** Iowa neste início, porque os dados são fictícios e a faixa de preço do Cloud Run é menor. Em uso real, São Paulo, mais perto dos usuários.

### Quando o custo sobe

A menor máquina **não tem garantia de disponibilidade (SLA)** e serve para homologação e demonstração. Em uso real, o primeiro gasto a mais seria um banco com núcleo dedicado e, se o painel não puder parar, uma réplica em outra zona, que dobra o preço da máquina.

## O que falta para publicar

| Já existe e foi testado localmente | Falta implementar |
|---|---|
| Regras, consulta, visões, alertas e `/api/saude` | Módulo do Cloud SQL, no lugar do banco em memória |
| Log em JSON de cada coleta e alerta | Chamada HTTP à fonte, com timeout e novas tentativas |
| Uma observação por referência, garantida pelo banco | Trava para duas coletas simultâneas ([decisão 14](notas-de-decisoes.md#14-revisão-de-segurança)) |
| CI com lint, tipos, testes e build | Imagem do contêiner, comando do coletor e a criação dos serviços |

- **A fonte do case não existe.** Em homologação, um serviço pequeno no Cloud Run devolveria as respostas do anexo.
- **O servidor hoje processa o cenário ao iniciar.** Isso é só da execução local. No GCP, quem grava é o coletor.
- **A página de demonstração fica só na execução local.** Ela abre um banco embutido que chega a 1,1 GB de memória e exigiria um contêiner muito maior.

## Fontes dos preços

[Cloud SQL](https://cloud.google.com/sql/pricing) · [Cloud Run](https://cloud.google.com/run/pricing) · [Regiões do Cloud Run](https://docs.cloud.google.com/run/docs/locations) · [Cloud Scheduler](https://cloud.google.com/scheduler/pricing) · [Logging e Monitoring](https://cloud.google.com/products/observability/pricing) · [Secret Manager](https://cloud.google.com/secret-manager/pricing) · [Artifact Registry](https://cloud.google.com/artifact-registry/pricing)
