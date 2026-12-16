# PRD: painel de indicadores CDI e IPCA

Este documento define o que o painel faz e por quê. Como ele é construído está no [system design](system-design.md). As decisões e propostas em discussão estão nas [notas de decisões](notas-de-decisoes.md).

A fonte da verdade é o enunciado do case. Cada requisito indica se vem do case, de uma premissa nossa ou de um extra deste projeto.

## Problema e objetivo

A equipe comercial consulta CDI e IPCA antes de conversar com clientes. A fonte dos dados pode falhar ou enviar o mesmo registro mais de uma vez. Sem tratamento, o painel pode duplicar dados, sair do ar ou mostrar um valor antigo como se fosse atual.

O objetivo é mostrar, para cada série, o último valor confiável, com unidade, referência e um status que diga se ele está em dia. Uma falha da fonte não pode apagar o último valor válido nem derrubar o painel.

## Usuários

| Usuário | Origem | O que precisa |
|---|---|---|
| Equipe comercial | Case | Ver o último valor válido de cada série, a referência e se ele está atrasado, para não citar um dado desatualizado como atual |
| Operação | Premissa | Saber quando precisa agir: falha que não se resolve sozinha, conflito de valores ou resposta fora do contrato |

A equipe comercial não recebe alertas: ela vê o aviso no próprio painel. Os canais da operação estão no [system design](system-design.md#alertas).

## Escopo

### Exigido pelo case

1. System design de alto nível: [system-design.md](system-design.md).
2. Implementação local: identificação de registros repetidos e saída do fim do dia 2, com duas verificações automatizadas.
3. Organização do repositório: README com pré-requisitos e comandos, e histórico Git em etapas coerentes.
4. Proposta de infraestrutura: provedor, serviços, acessos, configurações, diagnóstico e custo inicial: [infraestrutura.md](infraestrutura.md).
5. Plano de deploy em homologação, com critério para voltar à versão anterior e uma checagem que separe falha da fonte de problema na versão: [plano-de-deploy.md](plano-de-deploy.md).
6. Registro de um episódio de uso de IA.

O item 6 ainda não tem documento próprio. O README deve indicar onde está cada um.

### Extras deste projeto

Nenhum extra é necessário para cumprir o case, e nenhum requisito exigido depende deles.

- Publicação em um ambiente validado no GCP, com a fonte simulada publicada como serviço (decidido).
- Alerta por e-mail à operação para falha persistente e conflito, no ambiente do GCP (decidido).
- Página web que mostra a mesma consulta da saída de terminal (decidido).
- Texto pronto para o cliente na visão do comercial, e visão da operação com alertas e coletas (decidido).
- Registro estruturado de cada coleta e alerta (decidido).
- Demonstração local da falha persistente, em um comando separado e em uma página própria (decidido).
- Comando de diagnóstico que ajuda a separar falha da fonte de problema na versão (decidido).
- Esteira de publicação com Terraform e deploy automático (decidido; entra depois da lógica e dos documentos obrigatórios).

### Fora do escopo

- Fila, Redis e circuit breaker: descartados pelo volume.
- Alertas por chat, aviso de normalização e alerta por ausência de execução: ficam como evolução.
- Sinalizar um valor em conferência e consultar o valor disponível em uma data passada: evolução.
- Novas tentativas (retry) na execução local: ela registra a falha e conserva o último valor.
- Fontes reais de CDI e IPCA e outras séries: o case usa apenas a API fictícia do anexo.

## Requisitos funcionais

Prioridade: **P1** é necessário para cumprir o case. **P2** é premissa nossa que sustenta o P1 e entra nesta entrega. **P3** é extra e só começa com P1 e P2 prontos.

| ID | Requisito | Prioridade | Origem | Critério de aceite |
|---|---|---|---|---|
| RF-01 | Usar as três respostas do anexo como entradas locais: CDI e IPCA de 10/06/2026 (200) e CDI de 11/06/2026 (503) | P1 | Case | Os três corpos estão no repositório, iguais aos do anexo, e a execução local não acessa a rede |
| RF-02 | Interpretar `valor` na unidade informada, sem conversão | P1 | Case | `0.04` com `"%"` é exibido como 0,040%, e não como 4% |
| RF-03 | Identificar registro repetido: mesma série, referência, valor e unidade geram uma única observação | P1 | Case | A resposta do CDI de 10/06 gera uma observação; processar a mesma resposta de novo continua gerando uma |
| RF-04 | Registrar a falha da fonte sem alterar as observações gravadas | P1 | Case | Após o 503 de 11/06, a observação do CDI de 10/06 continua igual e a coleta fica registrada como falha |
| RF-05 | Mostrar, para cada série, o último valor válido, a unidade, a referência e o status de atualização | P1 | Case | A saída do fim do dia 2 é a da seção [Saída esperada](#saída-esperada-no-fim-do-dia-2) |
| RF-06 | Calcular o status na consulta, comparando a última referência gravada com a referência esperada, e não com a idade do dado | P1 | Case (status); premissa (regra) | Vigente se a última referência é a esperada; atrasado se a esperada não foi gravada; sem dados se não há observação válida |
| RF-07 | Definir a referência esperada de cada série no momento da consulta | P2 | Premissa | No fim do dia 2, a esperada é 11/06/2026 para o CDI e 05/2026 para o IPCA. Regras no [system design](system-design.md#quando-cada-série-é-atualizada) |
| RF-08 | Informar o motivo do atraso junto do status | P2 | Premissa | O CDI no fim do dia 2 aparece como atrasado por fonte indisponível em 11/06/2026 |
| RF-09 | Mostrar a periodicidade de cada série (CDI diário, IPCA mensal) | P2 | Premissa | A saída identifica as séries como "CDI (diário)" e "IPCA (mensal)" |
| RF-10 | Validar cada observação: formato da referência por série, valor numérico e unidade `%` | P2 | Premissa | Uma observação fora do formato não é gravada, as válidas da mesma resposta são, e a coleta registra quantas foram rejeitadas |
| RF-11 | Em conflito (referência já gravada com valor ou unidade diferente), manter o valor gravado, registrar o conflito e gerar o evento de alerta | P2 | Premissa | Após receber outro valor para o CDI de 10/06, a saída continua mostrando 0,040% e há um conflito registrado |
| RF-12 | Se uma resposta trouxer dois valores diferentes para uma referência nova, não gravar nenhum e gerar o evento de alerta | P2 | Premissa | Nenhuma observação é criada para essa referência e o caso fica registrado |
| RF-13 | Verificação automatizada: o registro repetido não duplica a observação | P1 | Case | Existe um teste para isso, e `npm test` passa |
| RF-14 | Verificação automatizada: a falha conserva o último CDI válido com aviso de atraso, e o IPCA segue vigente | P1 | Case | Existe um teste para isso, e `npm test` passa |
| RF-15 | Página web com a mesma consulta e o aviso de dados fictícios | P3 | Extra | A página mostra os mesmos valores, referências e status da saída de terminal |
| RF-16 | Publicação no GCP, com coleta a partir da fonte simulada | P3 | Extra | Em homologação, o job de coleta, iniciado manualmente, grava os dados da fonte simulada, e a consulta retorna a mesma saída do fim do dia 2. O agendador existe, mas fica pausado, porque as datas do cenário são fixas |
| RF-17 | Alerta por e-mail à operação para falha persistente (3 execuções seguidas com falha, ou fim da janela sem o dado) e conflito | P3 | Extra | Cada alerta, disparado de propósito em homologação, chega por e-mail |
| RF-18 | Orientar a equipe comercial quando o dado estiver atrasado | P2 | Premissa | Junto do CDI atrasado aparece: "A atualização de 11/06/2026 não chegou. Ao usar este valor, informe a data de referência." |
| RF-19 | Verificação automatizada: quando a fonte volta, o CDI fica vigente e nada é duplicado | P2 | Premissa | Existe um teste para isso, com dados criados por nós e identificados como tal, e `npm test` passa |
| RF-20 | Diagnóstico que processa os exemplos do anexo em um banco temporário e compara com o resultado conhecido | P3 | Extra | O comando informa se a versão processa os exemplos corretamente, sem alterar os dados gravados |
| RF-21 | Texto pronto para o cliente, com botão de copiar, na visão do comercial | P3 | Extra | O texto do CDI atrasado traz valor, referência e a ressalva; uma série sem dados não tem texto |
| RF-22 | Visão da operação com os alertas que exigem ação e a lista de coletas | P3 | Extra | No fim do dia 2, mostra um alerta, o do CDI de 11/06/2026, com impacto e ação, e as três coletas |
| RF-23 | Registro estruturado de cada coleta e de cada alerta do fim do dia | P3 | Extra | O registro tem os mesmos dados da visão da operação, e abrir as páginas não cria registros |
| RF-24 | Endereço de saúde do painel, para o monitoramento e o deploy | P3 | Extra | Responde 200 se os dados gravados podem ser lidos, mesmo com série atrasada, e 503 se não podem |
| RF-25 | Alertar a falha persistente na terceira execução seguida com falha, com demonstração em um comando separado | P3 | Extra | O comando mostra 6 execuções simuladas e 2 alertas, um de falha persistente e um de conflito, com os dados identificados como criados por nós |
| RF-26 | Página de demonstração, separada das visões do case, que percorre a falha persistente e mostra o que o comercial e a operação veem em cada momento | P3 | Extra | Os 7 momentos seguem o roteiro do comando de terminal, com os dados identificados como criados por nós, e as visões do case não mudam |
| RF-27 | Visual escuro nas três páginas, com etiqueta de situação, valor em destaque e linha do tempo vertical na demonstração, que também simula a notificação à operação | P3 | Extra | Há 2 notificações nos sete momentos, identificadas como simuladas; mesmos valores, alertas e coletas de antes; sem erros de acessibilidade; os sete momentos cabem em 1366 × 768 |

## Requisitos não funcionais

| ID | Requisito | Origem | Como verificar |
|---|---|---|---|
| RNF-01 | A execução exigida é local e não depende do GCP | Case | Em uma cópia nova, os comandos do README geram a saída e passam as verificações sem credenciais de nuvem |
| RNF-02 | A consulta não chama a fonte; ela lê apenas os dados gravados | Premissa | O código da consulta não usa o acesso à fonte, e a saída do dia 2 sai com a fonte em 503 |
| RNF-03 | As regras de negócio não dependem do Next.js nem do banco | Premissa | As verificações de `src/domain` rodam sem iniciar o Next.js nem um banco |
| RNF-04 | Valores e datas no formato brasileiro | Premissa | Vírgula decimal e datas DD/MM/AAAA na saída |
| RNF-05 | O CI roda lint, tipos, testes e build em cada PR | Premissa | O workflow em `.github/workflows/ci.yml` passa no PR |

## Saída esperada no fim do dia 2

Valores, unidades e referências vêm da tabela do case. O status vem do próprio enunciado: a falha "conserva o último CDI válido com aviso de atraso, enquanto o IPCA segue vigente".

| Série | Valor | Referência | Status |
|---|---|---|---|
| CDI (diário) | 0,040% | 10/06/2026 | Atrasado (fonte indisponível em 11/06/2026) |
| IPCA (mensal) | 0,35% | 05/2026 | Vigente |

O case não define o formato visual da saída. Ela pode ser exibida no terminal, e o comando fica documentado no README.

## Critérios de sucesso

A entrega está pronta quando:

1. Em uma cópia nova do repositório, os comandos do README instalam, geram a saída acima e rodam as verificações.
2. `npm test` passa e inclui as duas verificações exigidas (RF-13 e RF-14).
3. Todos os requisitos P1 e P2 atendem ao critério de aceite.
4. O README indica onde estão o diagrama, a proposta de infraestrutura, o plano de deploy e o registro de IA.
5. Cada um dos seis itens do case tem um documento ou trecho de código correspondente.
6. O histórico Git mostra as etapas do trabalho em commits e PRs coerentes.
7. Nenhum requisito P1 depende de um extra para funcionar.

## Premissas

- A fonte é a API fictícia do anexo. As datas da tabela do case são os dias da coleta simulada.
- O "fim do dia 2" é uma consulta feita em 11/06/2026, depois do horário em que o CDI do dia já deveria ter sido publicado.
- Uma observação é identificada por série e referência. A data da coleta não faz parte dessa identidade.
- Os casos de conflito não aparecem no case. O tratamento (manter o valor gravado e alertar) é nosso.
- Um item fora do contrato é descartado sem impedir o uso dos válidos da mesma resposta.
- A única unidade aceita é `%`, a única que aparece no contrato.
- A operação existe como segundo usuário. O case cita apenas a equipe comercial.

## Riscos

- **Os extras consomem o tempo das entregas avaliadas.** O case sugere de 2 a 3 horas. Mitigação: P1 e P2 antes de qualquer P3.
- **Uma revisão legítima da fonte vira conflito.** Ela não entra sozinha e depende de análise manual.
- **Se o agendador parar, não há alerta.** O painel ainda mostra o atraso, com o motivo "coleta não executada".
- **Um calendário errado gera status errado.** Um feriado ou uma data do IBGE fora do calendário pode marcar como atrasado um dado em dia, ou o contrário.
- **O Cloud SQL cobra mesmo parado.** A estimativa inicial é de cerca de US$ 10 por mês ([conta](infraestrutura.md#custo-inicial)).

## Decisões sobre as dúvidas iniciais

| Dúvida | Decisão |
|---|---|
| Referência do IPCA | `05/2026`, com a periodicidade "mensal" ao lado |
| Casas decimais | CDI com 3 e IPCA com 2, como na tabela do case |
| Banco na execução local | PGlite, para usar o mesmo SQL do ambiente no GCP |
| Página web | Entra, depois da saída no terminal |
| Horários e calendário | Fixos para o cenário na execução local; a regra real fica descrita no system design |
| Acesso ao painel no GCP | Link público, apenas porque os dados são fictícios. Em uso real, exigiria login da empresa |
| Destino dos alertas por e-mail | Endereço definido por configuração, fora do repositório |

## Questões em aberto

1. Em uso real, qual é o horário de publicação do CDI e quando terminaria a janela de coleta do dia?
2. Em uso real, qual seria a fonte dos dias úteis e das datas de divulgação do IBGE?
