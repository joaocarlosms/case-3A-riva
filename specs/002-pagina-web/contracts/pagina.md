# Contrato: página do painel

**Endereço**: `/`. Só leitura, sem parâmetros.

## Com dados (fim do dia 2)

```text
Painel de indicadores
Dados fictícios do case. Não use com clientes.
Situação no fim do dia 11/06/2026

CDI (diário)                              ATRASADO
0,040%
Referência  10/06/2026
Motivo      fonte indisponível em 11/06/2026
A atualização de 11/06/2026 não chegou. Ao usar este valor, informe a data de referência.

IPCA (mensal)                             VIGENTE
0,35%
Referência  05/2026
Este é o dado mais recente esperado até agora.
```

## Série sem dados

Status `SEM DADOS`, valor "sem valor confiável", referência "-", motivo e a orientação "Não há valor confiável para informar ao cliente."

## Consulta indisponível

```text
Não foi possível consultar os dados agora.
Recarregue a página em alguns instantes. Se continuar, avise a operação.
```

Nenhum valor, referência ou detalhe técnico aparece. A resposta HTTP continua 200, porque o início da página já foi enviado; quem monitora deve usar o log, e não o código HTTP.

## Estrutura e acessibilidade

- Um `h1` com o título e um `h2` por série, dentro de uma seção identificada por ele.
- Rótulos e valores em lista de definição (`dl`), para serem lidos juntos.
- O status é sempre escrito; a cor só reforça.
- Contraste mínimo de 4,5:1 e sem rolagem horizontal em 360 px.
- A mensagem de falha usa `role="alert"`.
