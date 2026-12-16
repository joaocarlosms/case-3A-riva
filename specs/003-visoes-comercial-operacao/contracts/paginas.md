# Contrato: páginas

As duas têm a navegação "Comercial" e "Operação", com a atual marcada por `aria-current="page"`, e o aviso "Dados fictícios do case. Não use com clientes."

## `/` (comercial)

O contrato da [entrega 002](../../002-pagina-web/contracts/pagina.md), mais, em cada série com valor:

```text
Texto para o cliente
CDI diário: 0,040%, referência 10/06/2026. A atualização de 11/06/2026 ainda não está disponível. (Dados fictícios)
[Copiar texto do CDI]
```

Depois de copiar: "Texto copiado." Se a cópia for bloqueada: "Não foi possível copiar. Selecione o texto acima."

## `/operacao`

```text
Visão da operação
Situação no fim do dia 11/06/2026

O que exige ação
  CDI de 11/06/2026 não foi recebido
  Impacto  O painel mostra 0,040%, referência 10/06/2026, como atrasado.
  Motivo   fonte indisponível em 11/06/2026
  Ação     Verificar a fonte e, se a falha continuar, avisar a equipe comercial.

Coletas
  Data        Série   Resultado            Novas  Repetidas  Conflitos  Rejeitadas
  11/06/2026  CDI     Fonte indisponível   0      0          0          0
  10/06/2026  IPCA    Sucesso              1      0          0          0
  10/06/2026  CDI     Sucesso              1      1          0          0
```

Outros alertas, que o cenário do case não gera:

```text
CDI de 10/06/2026 tem valores divergentes
Impacto  O painel mantém 0,040% para 10/06/2026 até alguém conferir.
Motivo   a fonte enviou 0,040% e depois 0,050% para a mesma referência
Ação     Conferir na publicação oficial qual valor está correto.

IPCA: resposta da fonte com problema
Impacto  O painel mostra 0,35%, referência 05/2026, como vigente.
Motivo   1 item fora do contrato em 10/06/2026
Ação     Verificar a última versão publicada e se o contrato da fonte mudou.
```

- Valores divergentes aparecem com todas as casas decimais, para a diferença não sumir no arredondamento.
- Motivo do problema de contrato, conforme a coleta: "1 item fora do contrato em 10/06/2026", "erro na chamada à fonte em 10/06/2026" ou "resposta da fonte fora do contrato em 10/06/2026".
- Conflito sem valor gravado: "Nenhum valor dessa referência foi gravado."
- Série sem dados: "O painel não mostra valor para esta série."
- Sem alertas: "Nenhum problema exige ação agora."
- Consulta indisponível: a mesma mensagem da entrega 002, sem alertas nem coletas.
