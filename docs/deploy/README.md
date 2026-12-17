# Plano de deploy em homologação

A versão nova é publicada **sem receber acessos**, verificada e só depois liberada. A anterior fica pronta para voltar.

![Fluxo de publicação: o merge na develop inicia o GitHub Actions, que testa, monta e confere a imagem e a envia ao Artifact Registry. A imagem entra no Cloud Run como candidata, sem acessos. O autor libera por uma ação no GitHub, que atualiza o painel e o coletor. A mesma ação, com o commit anterior, volta a versão.](publicacao.png)

**Já funciona assim**, pelo GitHub Actions. As seções abaixo detalham o plano completo, com o que ainda é manual.

| Etapa | Como acontece |
|---|---|
| Publicar | O merge na `develop` testa, monta a imagem, confere com os exemplos do case e publica a candidata, sem acessos |
| Verificar | `scripts/verificar-painel.ts` confere valores, referências, status e alerta pelo endereço |
| Liberar | Ação **Liberar versão**, iniciada pelo autor: confere antes e depois, e atualiza o coletor e a fonte simulada com a mesma imagem |
| Voltar | A mesma ação, com o commit da versão anterior |

## 1. Preparar

- [ ] CI aprovado: lint, tipos, testes e build
- [ ] Imagem gerada uma vez e identificada pelo commit
- [ ] Versões atuais do painel e do coletor anotadas
- [ ] Configurações e senhas criadas; backup do banco feito
- [ ] Mudanças no banco só acrescentam, para a versão anterior continuar funcionando
- [ ] Agendador pausado

## 2. Publicar

Primeiro o banco, se houver mudança. Depois, o painel, ainda sem acessos:

```bash
gcloud run deploy painel --image IMAGEM_DO_COMMIT --no-traffic --tag candidata
```

## 3. Verificar

A fonte de homologação devolve as respostas do anexo, então o resultado certo é conhecido:

| Verificação | Resultado esperado |
|---|---|
| Diagnóstico da versão | Processa os exemplos corretamente |
| `/api/saude` | 200 |
| Coletas de 10/06 e 11/06 | Duas com sucesso e uma com "fonte indisponível" |
| Repetir a coleta de 10/06 | Nenhuma observação nova |
| Visão do comercial | CDI 0,040%, 10/06, **atrasado**; IPCA 0,35%, 05/2026, **vigente** |
| Visão da operação e canal de alerta | Alerta do CDI de 11/06 |

O 503 de 11/06 é **esperado**: mostra que o painel se comporta bem quando a fonte falha.

## 4. Liberar

```bash
gcloud run services update-traffic painel --to-tags candidata=100
gcloud run jobs update coletor --image IMAGEM_DO_COMMIT
```

O coletor muda junto com o painel, para os dois usarem sempre a mesma versão. Repetir a checagem de saúde e a da visão do comercial, e acompanhar os logs por 30 minutos.

## Foi a fonte ou a versão?

O **diagnóstico** não depende da fonte: a versão publicada processa os exemplos do anexo em um banco temporário e compara com o resultado conhecido.

| Diagnóstico | Coleta | Conclusão |
|---|---|---|
| Falha | Qualquer resultado | Problema na **versão**: voltar |
| Passa | Falha | Chamar a fonte com a versão anterior. Se ela também falhar, é a **fonte**: não voltar. Se só a nova falhar, é a **versão**: voltar |

Para o painel, isso já existe: antes de publicar, o GitHub Actions roda a imagem sem a nuvem e sem a fonte, e compara com o resultado conhecido. Para o coletor, ele só confere que o comando abre.

## Quando voltar

| Voltar | Não voltar |
|---|---|
| Valor, referência ou status errado | Fonte com 503 e diagnóstico aprovado |
| Diagnóstico falha ou `/api/saude` responde 503 após publicar | CDI atrasado por falha da fonte |
| Observação duplicada ou alterada | As duas versões falham igual |

```bash
gcloud run services update-traffic painel --to-revisions REVISAO_ANTERIOR=100
gcloud run jobs update coletor --image IMAGEM_ANTERIOR
```

**Voltar não desfaz o banco.** Um valor errado já gravado é corrigido à mão, com registro do motivo. Uma coluna sem uso só é removida em uma publicação seguinte.
