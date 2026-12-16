# Painel de Indicadores Constitution

## Core Principles

### I. O dado confiável vem primeiro
Uma falha da fonte NUNCA apaga nem altera o último valor válido. Todo valor exibido DEVE vir com
unidade, referência e status. Um dado inválido ou em conflito NÃO PODE ser corrigido nem gravado em
silêncio.

**Motivo**: a equipe comercial usa esses números com clientes. Um valor errado é pior do que um
valor atrasado e identificado como tal.

### II. O enunciado é a fonte da verdade
Todo requisito DEVE indicar a origem: case, premissa nossa ou extra. Em caso de divergência, vale o
enunciado. Dados criados por nós DEVEM ser identificados e nunca misturados aos exemplos do anexo.

**Motivo**: quem avalia precisa separar o que foi pedido do que foi escolha do projeto.

### III. Regras isoladas e testadas
As regras de negócio NÃO PODEM depender do Next.js, do banco, da rede nem do relógio da máquina: a
data chega como parâmetro. Cada regra DEVE entrar no repositório junto com o teste que a verifica.

**Motivo**: o cenário do case tem datas fixas, e a mesma regra roda localmente e na nuvem.

### IV. Coleta e consulta separadas
A consulta DEVE ler apenas dados gravados e NUNCA chamar a fonte. Repetir qualquer coleta NÃO PODE
duplicar observações.

**Motivo**: a falha da coleta não pode derrubar o painel, e a retomada precisa ser segura.

### V. Proporcionalidade
Cada dependência, pasta ou serviço novo DEVE resolver um problema presente no PRD. O que for
descartado fica registrado com o motivo. O autor DEVE conseguir explicar cada escolha.

**Motivo**: são duas séries e uma equipe interna, e o case pede uma organização proporcional.

## Restrições do projeto

- TypeScript com Next.js 16 e Node.js 24.
- A execução local DEVE funcionar em uma cópia nova do repositório apenas com Node.js e npm, sem
  credenciais de nuvem.
- Segredos e endereços de e-mail NÃO PODEM entrar no repositório.
- Os extras do PRD (P3) só começam com P1 e P2 concluídos.

## Fluxo de trabalho e validação

1. Cada entrega passa por especificação, plano, tarefas, implementação e convergência.
2. O autor revisa o resultado de cada etapa antes da seguinte.
3. O trabalho sai da `develop` em uma branch curta e volta por PR.
4. Lint, tipos, testes e build DEVEM passar antes do merge.
5. Uma tarefa só é concluída quando o critério de aceite correspondente foi verificado.

## Governance

Esta constituição prevalece sobre as demais práticas do projeto, mas não sobre o enunciado do case.
Mudanças são feitas por PR, com o motivo na descrição. A versão segue o padrão semântico: MAJOR para
remover ou redefinir um princípio, MINOR para acrescentar, PATCH para ajustes de texto. Todo plano
DEVE verificar a conformidade com os princípios e justificar qualquer exceção.

**Version**: 1.0.0 | **Ratified**: 2026-12-16 | **Last Amended**: 2026-12-16
