# Notas de decisões

Resumo do que foi decidido e por quê. As discussões completas estão no histórico do Git.

| # | Decisão | Motivo |
|---|---|---|
| 1 | Uma observação por série e referência | Repetir uma coleta não duplica dados |
| 2 | O painel só lê o banco | A falha da fonte não derruba o painel |
| 3 | Status calculado na consulta | O atraso aparece mesmo se o coletor não rodar |
| 4 | Agendador com novas tentativas | Cobre falhas rápidas e longas sem fila |
| 5 | Next.js com TypeScript | É o que a empresa usa, segundo informação recebida |
| 6 | Google Cloud | A empresa já utiliza |
| 7 | Pastas baseadas em um [artigo sobre Next.js](https://vinniciusgomes.medium.com/arquitetando-uma-aplica%C3%A7%C3%A3o-next-js-4e30f45d69ac), com `domain/` acrescentada | As regras são testadas sem o Next.js |
| 8 | `develop` publica em homologação e `main` guarda a versão aprovada, com PR e CI | Histórico em etapas e validação antes do merge |
| 9 | PGlite no local e Cloud SQL na nuvem, com as mesmas consultas | Os dois são Postgres, e o local só precisa do Node.js |
| 10 | Alertar só o que exige ação, uma vez por problema | Alerta demais acaba ignorado |
| 11 | Cloud Run em vez de servidor sempre ligado | A coleta é curta, e coletor e painel falham separados |
| 12 | CDI com 3 casas e IPCA com 2; periodicidade sempre visível | As duas taxas não são comparáveis diretamente |
| 13 | Spec Kit: especificação, plano, tarefas e código | Cada etapa é aprovada antes da seguinte |
| 14 | Coletas simultâneas: trava por série no Postgres | Sem ela, um conflito poderia não ser registrado |
| 15 | Um item inválido não descarta os válidos | Um erro isolado não deixa a equipe sem dados |
| 16 | Na falha da consulta, nenhum valor aparece | Melhor uma mensagem do que um dado duvidoso |
| 17 | Visões separadas para comercial e operação | Um precisa do valor; o outro, da próxima ação |
| 18 | `/api/saude` para o monitoramento | A página responde 200 mesmo com a consulta falhando |
| 19 | Alerta na terceira falha seguida | O fim do dia seria tarde; a primeira falha, cedo demais |
| 20 | Página de demonstração separada | Dados criados por nós não se misturam aos do case |
| 21 | No máximo 2 arquivos de teste por vez | Cada banco em memória chega a 1,1 GB |
| 22 | Visual escuro, com um significado por cor | Situação reconhecida de longe, sempre com texto |
| 23 | Conector do Google e dois usuários criados por SQL: um só lê, outro lê e inclui | Dispensa liberar IP, e nenhum dos dois consegue alterar o último valor válido |
| 24 | Cloud SQL fora do ar mostra aviso, sem trocar para a memória | A troca mostraria dados de outra origem sem ninguém perceber |
| 25 | Demonstração em listas na memória, sem o PGlite | O pico cai de 1,1 GB para 82 MB, com os mesmos sete momentos |
| 26 | A imagem conferida no GitHub Actions é a mesma que vai ao ar | Nada é montado de novo depois da aprovação |
| 27 | Versão nova entra sem acessos, e o autor libera | Uma versão com erro não chega a quem usa, e voltar é a mesma ação |
| 28 | GitHub acessa o GCP com credencial temporária | Nenhuma chave fica guardada no GitHub |
| 29 | A coleta agendada repete as três coletas do case | A fonte só tem esses dias, e a repetição mostra que nada é duplicado |
| 30 | Falha da fonte não é erro do coletor | Ela fica registrada e aparece no painel; erro é não conseguir gravar |

## Descartado

| Alternativa | Por que não agora | Quando reconsiderar |
|---|---|---|
| Fila | Duas séries e poucas coletas | Centenas de séries ou vários consumidores |
| Redis | O banco atende, e o cache poderia expirar o último valor | Muitos acessos simultâneos |
| Circuit breaker | O limite de tentativas já protege a fonte | Fonte chamada a cada acesso |
| Gráficos | Uma observação válida por série | Quando houver histórico |

## Em aberto

- Horário real de publicação do CDI e fonte do calendário de dias úteis e do IBGE.
- Custo do IP público do Cloud SQL e preços de São Paulo.
