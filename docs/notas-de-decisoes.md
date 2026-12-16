# Notas de decisões (rascunho)

Anotações das discussões sobre o case, para servir de base à documentação final.
Implementado até agora: regras de negócio, banco local e saída no terminal (`specs/001-ultimo-valor-confiavel`), página web (`specs/002-pagina-web`), visões do comercial e da operação, com registro em JSON e endereço de saúde (`specs/003-visoes-comercial-operacao`), e demonstração da falha persistente, no terminal (`specs/004-demonstracao-falha-persistente`) e em uma página (`specs/005-pagina-demonstracao`), e visual escuro, com a notificação simulada (`specs/006-visual-escuro`). Faltam o diagnóstico e a publicação no GCP.

## Regras de negócio

Definidas pelo enunciado:

- Uma falha na coleta nunca apaga nem substitui o último valor válido.
- O atraso depende da referência esperada, não da idade do dado.
- `valor` já está na unidade informada: `0.04` com `"%"` é 0,04%. Não multiplicar por 100.
- No dia 2, somente o CDI tem coleta prevista.

Saída esperada no fim do dia 2:

| Série | Valor | Referência | Status |
|---|---|---|---|
| CDI (diário) | 0,040% | 10/06/2026 | Atrasado (fonte indisponível em 11/06) |
| IPCA (mensal) | 0,35% | 05/2026 | Vigente |

Mostrar a periodicidade no painel: a taxa diária do CDI e a variação mensal do IPCA não são comparáveis diretamente.

## Decisões propostas

### 1. Gravação idempotente por chave natural

Chave única: `(indicador, referencia)`. `dataColeta` fica no registro da coleta, fora da chave.

| Situação | Ação |
|---|---|
| Chave não existe | Insere |
| Chave existe, mesmo valor e unidade | Ignora (repetido) |
| Chave existe, valor ou unidade diferente | Mantém o atual e registra o conflito |

Motivo: cobre a repetição na mesma resposta e permite repetir qualquer coleta sem duplicar.
Se a mesma resposta trouxer dois valores para uma referência nova, nenhum é gravado.
O conflito de valores não é coberto pelo enunciado; esse tratamento é uma premissa nossa.

### 2. Painel lê apenas do banco

`Fonte -> Coletor -> Banco <- API/Painel`

Motivo: uma falha da fonte afeta a atualização do dado, mas não a disponibilidade do painel.

### 3. Status calculado na consulta

Compara a última referência válida com a esperada. O status não é gravado, então o atraso aparece mesmo que o coletor não rode.

O status da série (vigente ou atrasado) é separado do resultado da coleta (sucesso ou falha).

### 4. Agendador com retry

- Curto: cerca de 3 tentativas com espera crescente (ex.: 2s, 10s, 30s) e timeout na chamada.
- Longo: nova execução agendada (ex.: a cada 30 min) até o dado chegar ou a janela do dia acabar. O alerta sai na terceira execução seguida com falha ou, se não houve alerta, no fim da janela.
- Cada execução busca todas as referências esperadas que ainda faltam.
- Calendário: dias úteis para o CDI e calendário de divulgação do IBGE para o IPCA.

| Resultado | Ação |
|---|---|
| 503, timeout, 429 | Tenta de novo |
| 400, 404 | Não repete; alerta |
| 200 com dado inválido | Descarta o inválido, grava os válidos, registra e alerta |

Na implementação local não há retry: registra a falha e conserva o último valor.

### 5. Stack: Next.js com TypeScript

Substitui a escolha anterior (Java com Spring). Motivo: segundo informação recebida, o sistema atual da empresa usa Next.js.

Decidido: regras em TypeScript puro, sem dependência do Next.js; comando de terminal para a saída do dia 2; uma página simples lendo a mesma consulta; banco local definido na decisão 9.

### 6. Infraestrutura: GCP

Decidido. Motivo: a empresa utiliza GCP. Serviços propostos:

| Papel | Serviço |
|---|---|
| Painel Next.js | Cloud Run (serviço) |
| Coleta | Cloud Run Jobs |
| Agendamento | Cloud Scheduler |
| Banco | Cloud SQL (Postgres) |
| Segredos | Secret Manager |
| Logs e alertas | Cloud Logging e Monitoring |

- A coleta não tem endpoint público: o Scheduler inicia o job com permissão do IAM.
- O painel só lê o banco; o coletor lê e grava.
- Rollback: redirecionar o tráfego para a revisão anterior do Cloud Run. Não desfaz mudanças no banco, que precisam ser compatíveis com as duas versões.
- Custo: cerca de US$ 10 por mês, quase tudo do Cloud SQL, que cobra mesmo parado. A conta, os acessos e o diagnóstico estão em [infraestrutura.md](infraestrutura.md).
- Proposto, a confirmar: região de Iowa no início, pelo preço e por serem dados fictícios; São Paulo em uso real. A página `/demonstracao` fica fora do GCP, porque o banco embutido exigiria um contêiner muito maior.

### 7. Organização de pastas

Decidido: seguir o artigo "Arquitetando uma aplicação Next.js", de Vinnicius Gomes (`common`, `components`, `configs`, `containers`, `hooks`, `pages`, `services`).

Adaptações propostas:

- `app/` no lugar de `pages/`: o projeto usa o App Router.
- `domain/` adicionada: o artigo não define um lugar para regras de negócio, e elas precisam ser testáveis sem o Next.js.
- `hooks/` só será criada se surgir um hook.
- CSS comum no lugar de styled-components, que o artigo usa: evita uma dependência e funciona com Server Components.
- Testes de componente ficam ao lado dele (`.spec.tsx`); as verificações das regras ficam em `tests/`.

### 8. Fluxo no GitHub

Decidido:

- `main` representa produção e `develop`, homologação. O trabalho sai da `develop` em branches curtas (`feat/`, `chore/`, `docs/`).
- CI do código em cada PR: lint, tipos, testes e build.
- Terraform e CD entram depois da lógica e dos documentos obrigatórios.

Proposto, a confirmar:

- PRs com merge commit, para preservar as etapas no histórico.
- Merge na `main` manual, com leitura do `plan` antes.
- Terraform em `infra/`, com `fmt` e `validate` no CI. `plan`, `apply` e deploy dependem de um projeto no GCP e, sem ele, ficam só descritos.

#### Esteira planejada

Ainda não implementada, exceto o CI do código. As validações rodam antes do merge, e o merge dispara a publicação:

| Etapa | O que acontece |
|---|---|
| PR para `develop` | CI do código, `fmt`, `validate` e `plan` de homologação |
| Merge na `develop` | `apply`, deploy em homologação e diagnóstico da versão publicada |
| PR para `main` | CI do código e `plan` de produção |
| Merge na `main` | Aprovação manual, `apply` e deploy em produção |

- A imagem é identificada pelo commit, e a mesma imagem testada em homologação é promovida para produção.
- O Terraform cuida da infraestrutura (Cloud Run, Scheduler, Cloud SQL, permissões); a publicação de cada versão do painel é um passo separado.
- `validate` confere se a configuração é coerente, não se ela funciona no GCP.
- Um `plan` pode passar e ainda propor apagar um recurso, por isso a leitura humana antes da produção.

### 9. Publicação real no GCP

Decidido: além da execução local, publicar em um ambiente validado no GCP. É um extra; o case exige só a execução local.

Proposto, a confirmar:

- Decidido: banco local com PGlite (Postgres embutido, sem Docker) e Cloud SQL no GCP, para usar o mesmo SQL nos dois. Substitui a proposta de SQLite.
- Fonte simulada publicada como um serviço pequeno, com as respostas do anexo, porque a API do case não existe.
- Datas do cenário fixas (10 e 11/06/2026), com aviso de dados fictícios na tela.
- Um projeto no GCP e uma instância de banco, com bases separadas para homologação e produção, para reduzir custo.
- GitHub Actions acessa o GCP por Workload Identity Federation, sem chave salva no repositório.

### 10. Alertas

Decidido: alertar a operação em falha persistente e conflito. O detalhamento está em `system-design.md`. No GCP, a proposta é log estruturado do coletor, Cloud Monitoring e e-mail.

- Urgência definida pelo impacto: e-mail no fim da janela e chat da equipe se o dado ainda faltar antes do expediente.
- Tentativa extra de manhã (proposta: 7h), para recuperar o dado antes do uso.
- Falha persistente: alerta na terceira execução seguida com falha (cerca de 1 hora), sem esperar o fim da janela. Antes, uma queda longa só seria avisada no fim do dia. Conflito e erro de contrato alertam na hora, porque não se resolvem sozinhos. O limite de 3 é premissa nossa. Implementado e demonstrado com `npm run demonstracao`; o envio fica para o GCP.
- Escopo: falha persistente e conflito por e-mail. Chat, aviso de normalização e alerta por ausência ficam como evolução.

### 11. Execução serverless com Cloud Run

Decidido: painel no Cloud Run (serviço) e coletor no Cloud Run Jobs, iniciado pelo Cloud Scheduler. O Cloud SQL não é serverless: fica ligado e cobra mesmo parado.

Comparação com uma aplicação única em Next.js, em um servidor sempre ligado, com o cron no mesmo processo:

| | Só Next.js, sempre ligado | Serverless |
|---|---|---|
| Simplicidade | Melhor: uma peça só | Mais peças: serviço, job, agendador e permissões |
| Primeiro acesso | Sempre rápido | Pode demorar após um tempo sem uso |
| Custo de execução | Fixo, mesmo sem uso | Perto de zero com pouco uso (confirmar na calculadora) |
| Manutenção | Sistema, atualizações e reinícios por nossa conta | Por conta do provedor |
| Falha isolada | Um erro no coletor pode derrubar o painel | Coletor e painel falham separados |
| Mais de uma cópia | O cron roda repetido | O agendador inicia o job, fora do painel |
| Rollback | Processo próprio | Por revisão do Cloud Run |
| Dependência do provedor | Menor | Maior no agendador, nas permissões e nos alertas |

Justificativa, a partir do problema:

| Característica do problema | O que ela pede | Como o Cloud Run atende |
|---|---|---|
| A coleta dura pouco e roda poucas vezes por dia | Algo que ligue, trabalhe e desligue | Job iniciado pelo agendador |
| A falha da coleta não pode derrubar o painel | Separação entre os dois | Painel e coletor rodam separados |
| É preciso voltar à versão anterior com segurança | Versões guardadas | Revisões do Cloud Run |

Custo aceito: mais peças para configurar e uma primeira abertura mais lenta. O maior gasto tende a ser o banco, que fica ligado nas duas opções.

Escala não é o motivo da escolha: são duas séries e uma equipe interna. Para rodar localmente, serverless seria exagero, e por isso a versão local só precisa do Node.

Quando reconsiderar: tráfego constante, necessidade de resposta sempre imediata ou equipe que já mantém servidores próprios.

Cloud Run functions (equivalente ao Lambda) foi descartado: o Next.js é uma aplicação completa, e usar contêineres nos dois mantém um único processo de deploy.

### 12. Produto e extras

Os requisitos e critérios de aceite estão em `prd.md`. Decidido:

- Entram: página web, aviso orientativo, teste de recuperação e diagnóstico de fonte ou versão.
- IPCA com referência `05/2026` e 2 casas decimais; CDI com 3 casas.
- Horários e calendário fixos no cenário local.
- No GCP, link público (os dados são fictícios), agendador pausado e coleta iniciada manualmente.

### 13. Processo com Spec Kit e agentes

Decidido: cada entrega passa por especificação, plano, tarefas, análise, implementação e convergência. A implementação foi dividida entre três agentes de IA com arquivos separados (validação e coleta; banco; situação e saída). Um orquestrador definiu as interfaces antes, revisou o código, integrou e fez os commits.

A `feat/dominio` foi um protótipo anterior à especificação e serviu só de rascunho.

### 14. Revisão de segurança

Feita com o Codex em modo somente leitura, com os achados reproduzidos por nós:

| Achado | Situação |
|---|---|
| Resposta com 200 mil registros estourava a pilha e interrompia a coleta, sem registrá-la | Corrigido, com teste |
| Duas coletas simultâneas com valores diferentes: o primeiro valor é mantido, mas o conflito não é registrado | Não ocorre localmente. Resolver antes do GCP: impedir execuções paralelas e registrar o conflito na gravação |

Solução decidida para as coletas simultâneas, a implementar na etapa do GCP:

1. Buscar na fonte fora da transação, para não segurar a trava durante a espera da rede.
2. Na mesma transação, travar o indicador (`pg_advisory_xact_lock`), ler as observações, classificar e gravar.
3. A segunda coleta espera a primeira e compara com o valor já gravado. O primeiro valor é mantido, e o diferente fica registrado como conflito.

Evitar execuções paralelas no agendador ajuda, mas não garante: pode haver disparo duplicado ou coleta manual. Fila e Redis seriam mais uma peça para manter, e o Postgres já resolve.

Verificação: teste com Postgres real no Docker e duas conexões simultâneas. O PGlite usa uma só conexão e não provaria a trava.

Não foram encontrados caminhos para injeção de SQL, poluição de protótipo ou caracteres de controle no terminal.

Para a fonte real por HTTP: limitar o tamanho da resposta antes de interpretá-la e tratar timeout e erro de rede como fonte indisponível.

### 15. Aproveitar os itens válidos

Decidido pelo autor na revisão do código. Com 9 registros certos e 1 errado, a primeira versão descartava os 10. Agora os 9 são gravados, e a coleta registra 1 rejeitado.

Motivo: um erro isolado não deve deixar a equipe sem dados bons, e a regra fica igual à dos conflitos, que bloqueiam só a própria referência.

Custo: se a fonte mudar o contrato só em parte dos itens, continuamos usando o restante. O registro dos rejeitados serve para alguém perceber.

### 16. Página web

Decidido: a página mostra a mesma consulta do terminal, com os mesmos textos, sem rota de API e sem dependência nova.

- **O cenário é processado quando o servidor inicia.** Se fosse na primeira visita, abrir a página causaria uma coleta. No GCP, a coleta será um job separado, e a página lerá o Cloud SQL.
- **Na falha, nenhum valor aparece.** A pessoa vê uma mensagem, e o detalhe fica no log. Se a falha for na consulta, basta recarregar; se for na inicialização, é preciso reiniciar o servidor.
- **O código HTTP não indica essa falha.** A página responde 200 mesmo com a consulta indisponível, porque o início dela já foi enviado. O monitoramento no GCP deve usar o log ou uma checagem do conteúdo.
- **O status é sempre escrito.** A cor só reforça.
- **"Vigente" foi mantido e explicado.** É o termo do enunciado, mas o autor notou que não é intuitivo. A página acrescenta: "Este é o dado mais recente esperado até agora." "Em dia" se afastaria do texto do case, e "atualizado" poderia parecer que o dado chegou hoje. O terminal não mudou.

Ficaram fora gráficos e histórico: o case tem uma observação válida por série.

Verificado no Chrome: sem rolagem horizontal em 360 px, atraso legível em escala de cinza e Lighthouse com 100 em acessibilidade.

### 17. Visões do comercial e da operação

Decidido pelo autor: os mesmos dados atendem a dois públicos.

- **Comercial: texto pronto para o cliente.** Leva a referência e a ressalva junto do valor. Não há notificação, porque a equipe comercial não pode resolver a falha.
- **Operação: alertas com impacto e próxima ação, e a lista de coletas.** O alerta é calculado a partir dos dados gravados, como o status, e some quando o problema acaba.
- **Registro em JSON de cada coleta e alerta.** O e-mail do GCP partirá dele. O comando de terminal não escreve registros, para não mudar a saída exigida.

### 18. Código 200 e endereço de saúde

A página responde 200 mesmo com a consulta falhando, porque o envio começa antes dela. O autor questionou, e testamos fazer a página esperar: com `cacheComponents`, o código continuou 200.

Decidido: a página informa a pessoa, e `/api/saude` informa o monitoramento, com 200 ou 503. Uma série atrasada responde 200, porque o painel está funcionando. Isso separa falha da fonte de problema na versão ou no banco, como pede o plano de deploy.

### 19. Falha persistente e demonstração

O autor questionou esperar o fim do dia para avisar sobre uma fonte fora do ar. Decidido: alertar na terceira falha seguida e mostrar isso em um comando separado, porque o cenário do case tem uma única falha.

- **As falhas são contadas no histórico de coletas,** sem um contador gravado que poderia divergir dele.
- **O alerta não se repete** porque cada execução compara os problemas abertos antes e depois da coleta. A mesma comparação mostra quando ele foi encerrado.
- **O alerta só se encerra quando o dado chega.** Uma resposta sem o dado, no meio da queda, não o encerra.
- **Um alerta por dado que falta.** Se a fonte passa de 503 para 400, não há outro aviso; a visão da operação mostra o motivo atual. Se o dado chega com valores divergentes, o alerta de conflito substitui o de ausência.
- **Só a fonte e o horário são simulados.** O agendador e as tentativas com espera curta ficam para o GCP, e a demonstração não os comprova.

### 20. Página de demonstração

Decidido pelo autor: levar a demonstração também para o painel, em `/demonstracao`. Isso muda a decisão 19, que a deixava só no terminal.

- **Página própria, e não dentro das visões do case.** Os dados criados por nós têm banco, página e aviso separados.
- **As duas visões lado a lado.** O comercial vê o atraso na primeira falha, e a operação só é chamada na terceira.
- **O momento fica no endereço.** Recarregar durante a apresentação mantém o ponto. Testamos no Chrome: a troca não pisca nem perde o foco.
- **Os momentos são calculados quando o servidor inicia.** Abrir a página não faz coleta, e uma falha ali não afeta o resto do painel.
- **O comando de terminal continua,** como alternativa.
- **Textos do conflito refeitos.** O autor não entendeu o último momento, que mistura o dado de 12/06 com o valor revisado de 11/06. Agora os textos dizem a que data cada valor pertence, também na visão da operação e nos registros.

### 21. Memória dos testes

Cada banco embutido chega a 1,1 GB ao abrir. O Node.js rodava um arquivo de teste por núcleo, e até nove arquivos com banco podiam rodar juntos, quase 10 GB em uma máquina de 7,6 GB. A memória acabou, o sistema encerrou processos, e os testes falharam sem defeito no código.

Decidido: no máximo 2 arquivos de teste por vez. O tempo quase não mudou (35 s), e sobraram 3,5 GB livres.

### 22. Visual escuro

Decidido pelo autor depois de ver um protótipo: as três páginas usam um visual escuro, inspirado em uma referência que ele escolheu.

- **Cada cor tem um significado:** ciano é vigente, amarelo é atrasado e coral é alerta, sempre com o texto.
- **Ficaram de fora** gráficos, partículas e botões da referência. O case tem uma observação válida por série, e eles exigiriam dados inventados ou não teriam função.
- **A demonstração mostra a operação sendo avisada.** A notificação só aparece quando o alerta é novo e traz o log que a gerou. A decisão e o log são reais; só o envio é simulado. No GCP, o monitoramento transformará o log em mensagem. O canal (e-mail, chat, Telegram, WhatsApp) é configurável e pode mudar sem mexer no coletor; começamos pelo e-mail.
- **A notificação é um botão com sino,** pedido do autor: a mensagem abre ao clicar, e fecha de novo ao trocar de momento. O alerta aberto continua sempre visível, porque diz o que fazer. Na visão da operação, o sino fica na barra do topo, com o problema já escrito. Antes não haveria notificação ali; mudamos porque o servidor registra mesmo esse alerta no cenário do case, e o sino mostra o que sairia dele.
- **O aviso do topo mudou.** "Não use com clientes" contradizia o texto para o cliente.
- **Sem biblioteca nem fonte baixada.** São três páginas, e uma folha de estilos basta.

## Alternativas descartadas

| Alternativa | Por que não agora | Quando reconsiderar |
|---|---|---|
| Fila | Duas séries e poucas coletas; mais infraestrutura, custo e pontos de falha | Centenas de séries, vários consumidores ou picos de volume |
| Redis (cache) | Não substitui armazenamento durável; TTL pode apagar o último valor; o banco atende o volume | Muitos acessos simultâneos ou consultas pesadas, sempre na frente do banco |
| Circuit breaker | Poucas chamadas à fonte; o limite de tentativas já a protege | Painel chamando a fonte a cada acesso, ou centenas de séries na mesma fonte |

## Verificações

- O JSON do dia 1 gera uma única observação de CDI.
- Processar a mesma resposta duas vezes continua gerando uma só.
- O 503 do dia 2 conserva o CDI de 10/06 como atrasado, com o IPCA vigente.

## Deploy: falha da fonte ou problema na versão?

O plano completo está em [plano-de-deploy.md](plano-de-deploy.md). A checagem principal não depende da fonte: a versão publicada processa os exemplos do anexo e compara com o resultado conhecido.

- 503 aponta para a fonte. Timeout pode ser da fonte ou da rede da nova versão: chamar a fonte do mesmo ambiente, fora da aplicação, ajuda a separar.
- 400 ou erro de validação logo após o deploy sugere problema na versão publicada.

## Registro de uso de IA (candidato para o item 6)

- **Contexto dado:** enunciado do case em PDF e dúvidas sobre repetição, falha da fonte e atraso.
- **Discussão:** levantei idempotência, retry, fila, Redis e circuit breaker. A IA recomendou idempotência e retry, e sugeriu descartar fila, Redis e circuit breaker pelo baixo volume.
- **Decisão:** não usar circuit breaker, porque a coleta é diária/mensal e o fluxo é baixo.
- **Verificação:** `tests/cenario.test.ts` processa o 503 do dia 2 e confirma que o CDI de 10/06 é conservado como atrasado, com o IPCA vigente, sem nenhum desses componentes.

Outro episódio possível:

- **Contexto dado:** o protótipo das regras, gerado com IA, e o system design.
- **Sugestão recebida:** para uma referência nova com dois valores diferentes na mesma resposta, o protótipo gravava o primeiro.
- **Decisão:** não gravar nenhum e registrar o conflito, porque não há como saber qual é o correto.
- **Verificação:** `tests/coleta.test.ts` testa seis combinações de valores e ordem; nenhuma gera observação.

## Em aberto

- Custo: confirmar na calculadora o IP público do Cloud SQL e os preços de São Paulo.
- Registro de uso de IA: escolher o episódio e escrever o documento.
