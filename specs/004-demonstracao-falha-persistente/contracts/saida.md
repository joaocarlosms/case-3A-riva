# Contrato: saída de `npm run -s demonstracao`

A saída é exatamente esta, em todas as execuções. Sem o `-s`, o npm imprime antes um cabeçalho próprio.

```text
DEMONSTRAÇÃO: os horários, as falhas e os valores depois de 10/06/2026 foram criados por nós e não fazem parte do case.

Ponto de partida, com a resposta do anexo
  Painel: CDI 0,040%, referência 10/06/2026, VIGENTE

11/06/2026 18:00 - Fonte indisponível
  Painel: CDI 0,040%, referência 10/06/2026, ATRASADO
  Falha 1 de 3: só registra

11/06/2026 18:30 - Fonte indisponível
  Painel: CDI 0,040%, referência 10/06/2026, ATRASADO
  Falha 2 de 3: só registra

11/06/2026 19:00 - Fonte indisponível
  Painel: CDI 0,040%, referência 10/06/2026, ATRASADO
  ALERTA: CDI de 11/06/2026 não foi recebido
    Impacto: O painel mostra 0,040%, referência 10/06/2026, como atrasado.
    Motivo: fonte indisponível em 11/06/2026
    Ação: Verificar a fonte e, se a falha continuar, avisar a equipe comercial.

11/06/2026 19:30 - Fonte indisponível
  Painel: CDI 0,040%, referência 10/06/2026, ATRASADO
  Continua falhando: já avisado, não repete

11/06/2026 20:00 - Sucesso
  Painel: CDI 0,041%, referência 11/06/2026, VIGENTE
  Alerta encerrado: o CDI de 11/06/2026 chegou

12/06/2026 18:00 - Sucesso
  Painel: CDI 0,042%, referência 12/06/2026, VIGENTE
  ALERTA: CDI de 11/06/2026 tem valores divergentes
    Impacto: O painel mantém 0,041% para 11/06/2026 até alguém conferir.
    Motivo: a fonte enviou 0,041% e depois 0,045% para a mesma referência
    Ação: Conferir na publicação oficial qual valor está correto.
```

- Os textos dos alertas são os mesmos da visão da operação e do registro.
- O comando termina com código 0 e não acessa a rede.
- Nenhum e-mail é enviado.
