# Plano de deploy em homologação

Este é o plano: **nada foi publicado ainda**. Os serviços estão na [proposta de infraestrutura](infraestrutura.md), que também lista [o que falta implementar](infraestrutura.md#o-que-falta-para-publicar) antes da primeira publicação.

A ideia central: a versão nova é publicada **sem receber acessos**, verificada em um endereço próprio e só depois liberada. A anterior continua pronta para voltar.

```text
Preparar → Publicar sem acessos → Verificar → Liberar → Acompanhar
                                      │                     │
                                      └── falhou ───────────┴──→ voltar à versão anterior
```

## 1. Preparar

- [ ] O CI passou no commit que será publicado: lint, tipos, testes e build.
- [ ] A imagem foi gerada uma única vez e identificada pelo commit.
- [ ] A versão atual do painel e a do coletor estão anotadas. É para elas que se volta.
- [ ] As configurações e senhas novas já existem em homologação.
- [ ] Há um backup recente do banco.
- [ ] Se o banco muda, a mudança só **acrescenta**, para a versão anterior continuar funcionando.
- [ ] O agendador de homologação está pausado, para nenhuma coleta começar no meio da publicação.

## 2. Publicar

A ordem importa: primeiro o que os outros usam.

1. **Banco:** aplicar a mudança de estrutura, se houver.
2. **Coletor:** trocar a imagem do job. Ele só roda quando alguém o inicia.
3. **Painel:** publicar sem acessos, com um endereço de teste.

```bash
gcloud run jobs update coletor --image IMAGEM_DO_COMMIT
gcloud run deploy painel --image IMAGEM_DO_COMMIT --no-traffic --tag candidata
```

## 3. Verificar

Em homologação, a fonte é simulada e devolve as respostas do anexo. Por isso o resultado certo é conhecido.

| # | Verificação | Resultado esperado |
|---|---|---|
| 1 | Rodar o diagnóstico da versão (seção abaixo) | A versão processa os exemplos corretamente |
| 2 | Abrir `/api/saude` no endereço de teste | 200 |
| 3 | Iniciar a coleta de CDI e IPCA de 10/06 e a de CDI de 11/06 | Duas com sucesso e uma com "fonte indisponível" |
| 4 | Repetir a coleta de CDI de 10/06 | Nenhuma observação nova |
| 5 | Abrir a visão do comercial | CDI 0,040%, ref. 10/06/2026, **atrasado**; IPCA 0,35%, ref. 05/2026, **vigente** |
| 6 | Abrir a visão da operação | Um alerta, o do CDI de 11/06, e as coletas feitas |
| 7 | Conferir o canal da operação | O alerta chegou |

Na verificação 5, é preciso olhar o **conteúdo**: a página responde 200 mesmo quando não consegue ler o banco.

Note que o 503 de 11/06 é o **resultado esperado**. Ele mostra que o painel se comporta bem quando a fonte falha, e não é motivo para voltar a versão.

## 4. Liberar e acompanhar

```bash
gcloud run services update-traffic painel --to-tags candidata=100
```

- Repetir as verificações 2 e 5 no endereço normal.
- Acompanhar os logs por 30 minutos, o intervalo entre duas coletas.
- Manter o agendador pausado: as datas do cenário são fixas. Com uma fonte real, ele seria reativado aqui.

A versão aprovada é a que pode seguir para a produção, com a mesma imagem. Os dados de homologação ficam onde estão.

## Foi a fonte ou a versão?

É a dúvida mais provável quando uma coleta falha logo após uma publicação. A resposta vem de um **diagnóstico que não depende da fonte**: a versão publicada processa os exemplos do anexo em um banco temporário e compara com o resultado conhecido, sem tocar nos dados gravados.

| Diagnóstico | Coleta | Conclusão | O que fazer |
|---|---|---|---|
| Passa | Funciona | Tudo certo | Seguir |
| **Passa** | **Falha** | A lógica está certa. O problema está na **fonte** ou no caminho até ela | Fazer a segunda checagem |
| **Falha** | Qualquer resultado | Problema na **versão** | Voltar à versão anterior |

**Segunda checagem:** chamar a fonte com a versão anterior do coletor, no mesmo ambiente.

- **As duas versões falham:** é a fonte. Não voltar. O painel mantém o último valor e avisa que está atrasado.
- **Só a nova falha:** é a versão, por exemplo com endereço ou configuração errados. Voltar.

O código da resposta já dá uma pista: 503 aponta para a fonte; 400 ou erro de contrato logo após a publicação apontam para a versão.

**O que já existe:** `npm run saida` processa os mesmos exemplos em um banco temporário, e `tests/cenario.test.ts` compara o resultado. Falta o comando que faz as duas coisas na versão publicada (RF-20 do [PRD](prd.md)).

## Quando voltar à versão anterior

| Voltar | Não voltar |
|---|---|
| O diagnóstico da versão falha | A fonte responde 503 e o diagnóstico passa |
| `/api/saude` responde 503 depois da publicação, e a versão anterior responde 200 | O CDI aparece atrasado porque a fonte falhou |
| Um valor, uma referência ou um status aparece errado | As duas versões falham do mesmo jeito |
| Uma observação foi duplicada ou alterada | |
| Só a versão nova recebe 400 ou erro de contrato | |

Na dúvida sobre um **valor errado**, voltar primeiro e investigar depois: é o erro que pode chegar a um cliente.

### Como voltar

Se a falha apareceu antes de liberar, o painel anterior nunca deixou de atender. Basta voltar o coletor. Se apareceu depois, voltar os dois:

```bash
gcloud run services update-traffic painel --to-revisions REVISAO_ANTERIOR=100
gcloud run jobs update coletor --image IMAGEM_ANTERIOR
```

Depois, repetir as verificações 2 e 5 e registrar o motivo. Se a volta foi por um valor errado, conferir se ele continua na tela. Se continuar, ele está gravado: corrigir à mão, com registro do motivo.

### O que a volta não desfaz

- **A estrutura do banco.** Por isso as mudanças só acrescentam, e a versão anterior convive com elas. Uma coluna sem uso só é removida em uma publicação seguinte, quando não for mais preciso voltar para a versão que a usava.
- **Os dados gravados pela versão com problema.** O histórico de coletas mostra o que entrou depois da publicação. Uma observação errada é corrigida à mão, com registro do motivo. Restaurar o backup é o último recurso, porque perde tudo o que veio depois dele.
