# Feature Specification: Último valor confiável

**Feature Branch**: `feat/ultimo-valor-confiavel`

**Created**: 2026-12-16

**Status**: Aprovada pelo autor em 2026-12-16

**Input**: User description: "Implementar localmente a identificação de registros repetidos e a saída do fim do dia 2, com os requisitos P1 e P2 do PRD que não dependem da página web nem da nuvem."

**Origem**: [PRD](../../docs/prd/README.md), requisitos RF-01 a RF-14, RF-18 e RF-19.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Consultar o último valor confiável (Priority: P1)

Antes de falar com um cliente, uma pessoa da equipe comercial consulta CDI e IPCA. Ela vê o último valor válido de cada série, com unidade, referência e status, mesmo que a fonte tenha falhado.

**Why this priority**: é o objetivo do painel e a saída exigida pelo case.

**Independent Test**: processar as três respostas do anexo e consultar no fim do dia 2. A saída deve ser igual à do PRD.

**Acceptance Scenarios**:

1. **Dado** que o CDI de 10/06/2026 foi recebido e a fonte falhou em 11/06/2026, **Quando** a consulta é feita no fim do dia 2, **Então** o CDI aparece como 0,040%, referência 10/06/2026, atrasado por fonte indisponível em 11/06/2026.
2. **Dado** que o IPCA de 05/2026 foi recebido e não se espera um novo, **Quando** a consulta é feita no fim do dia 2, **Então** o IPCA aparece como 0,35%, referência 05/2026, vigente.
3. **Dado** que o CDI está atrasado, **Quando** a consulta é feita, **Então** aparece a orientação: "A atualização de 11/06/2026 não chegou. Ao usar este valor, informe a data de referência."

---

### User Story 2 - Receber o mesmo registro sem duplicar (Priority: P1)

A fonte pode enviar o mesmo registro mais de uma vez, na mesma resposta ou em coletas diferentes. O histórico guarda uma única observação por referência.

**Why this priority**: é a segunda exigência da implementação no case e torna segura a repetição de uma coleta.

**Independent Test**: processar a resposta do CDI de 10/06/2026 uma e depois duas vezes. Deve existir uma observação nos dois casos.

**Acceptance Scenarios**:

1. **Dado** que não há observações, **Quando** a resposta do CDI com dois registros iguais é processada, **Então** existe uma única observação do CDI de 10/06/2026.
2. **Dado** que essa resposta já foi processada, **Quando** ela é processada de novo, **Então** continua existindo uma única observação.
3. **Dado** que o CDI de um dia tem o mesmo valor do dia anterior, **Quando** ele é recebido, **Então** é gravado como uma nova observação.

---

### User Story 3 - Não exibir dado duvidoso (Priority: P2)

A equipe não deve ver um número que o sistema não consegue confirmar. Dados fora do contrato são rejeitados, e valores divergentes ficam registrados para análise da operação.

**Why this priority**: o case não traz esses casos, mas sem eles o valor exibido não é confiável.

**Independent Test**: enviar respostas inválidas e divergentes e confirmar que o valor exibido não muda.

**Acceptance Scenarios**:

1. **Dado** que o CDI de 10/06/2026 foi gravado com 0,040%, **Quando** a fonte envia outro valor para a mesma referência, **Então** o valor gravado é mantido e o conflito é registrado.
2. **Dado** que uma referência ainda não foi gravada, **Quando** a mesma resposta traz dois valores diferentes para ela, **Então** nenhum é gravado e o conflito é registrado.
3. **Dado** que uma resposta tem itens válidos e um item fora do contrato, **Quando** ela é processada, **Então** os válidos são gravados, o inválido é descartado e a quantidade de rejeitados fica registrada na coleta.
4. **Dado** que nenhum item da resposta atende ao contrato, **Quando** ela é processada, **Então** nada é gravado e a coleta é registrada como erro de contrato.

---

### User Story 4 - Voltar ao normal após a falha (Priority: P2)

Quando a fonte volta, o valor que faltava é recuperado e o aviso de atraso desaparece.

**Why this priority**: comprova que a retomada descrita no system design funciona.

**Independent Test**: após o fim do dia 2, processar uma resposta com a referência que faltava, criada por nós e identificada como tal.

**Acceptance Scenarios**:

1. **Dado** que o CDI está atrasado, **Quando** a fonte envia as referências de 10/06/2026 e 11/06/2026, **Então** só a de 11/06/2026 é acrescentada e o CDI fica vigente.

### Edge Cases

- Nenhuma observação válida foi gravada: a série aparece como "sem dados", sem valor.
- A coleta prevista não foi executada: o CDI aparece atrasado, com o motivo "coleta não executada".
- A fonte respondeu sem a referência esperada: o CDI aparece atrasado, com o motivo "referência não publicada".
- A referência esperada chegou com valores divergentes e não foi gravada: a série aparece atrasada, com o motivo "valores divergentes".
- A referência esperada não foi gravada e a coleta teve itens rejeitados: a série aparece atrasada, com o motivo "resposta da fonte fora do contrato".
- A resposta traz uma referência posterior à data da coleta: é tratada como fora do contrato.
- A fonte recusa a chamada por erro nosso: é registrada separadamente da indisponibilidade da fonte.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: O sistema DEVE usar as três respostas do anexo como entradas locais, sem acessar a rede. (RF-01, case)
- **FR-002**: O sistema DEVE interpretar o valor na unidade informada, sem conversão. (RF-02, case)
- **FR-003**: O sistema DEVE guardar uma única observação por série e referência, ignorando repetições na mesma resposta ou em coletas diferentes. (RF-03, case)
- **FR-004**: O sistema DEVE registrar a falha da coleta sem alterar as observações gravadas. (RF-04, case)
- **FR-005**: O sistema DEVE mostrar, para cada série, o último valor válido, a unidade, a referência e o status. (RF-05, case)
- **FR-006**: O sistema DEVE calcular o status no momento da consulta, comparando a última referência gravada com a esperada: vigente, atrasado ou sem dados. (RF-06 e RF-07, case e premissa)
- **FR-007**: O sistema DEVE informar o motivo do atraso e a orientação de uso. (RF-08 e RF-18, premissa)
- **FR-008**: O sistema DEVE identificar a periodicidade de cada série e exibir valores e datas no formato brasileiro, com 3 casas decimais para o CDI e 2 para o IPCA. (RF-09 e RNF-04, premissa)
- **FR-009**: O sistema DEVE descartar os itens fora do contrato, aproveitar os válidos e registrar na coleta quantos foram rejeitados. (RF-10, premissa)
- **FR-010**: O sistema DEVE manter o valor gravado quando a fonte enviar outro para a mesma referência, e registrar o conflito. (RF-11, premissa)
- **FR-011**: O sistema NÃO PODE gravar uma referência nova que chegue com valores diferentes na mesma resposta, e DEVE registrar o conflito. (RF-12, premissa)
- **FR-012**: O sistema DEVE recuperar a referência que faltava quando a fonte voltar, sem duplicar as demais. (RF-19, premissa)
- **FR-013**: A entrega DEVE incluir verificações automatizadas para a repetição (FR-003) e para a falha com atraso (FR-004 a FR-006). (RF-13 e RF-14, case)

### Key Entities *(include if feature involves data)*

- **Observação**: valor de uma série em uma referência, com unidade. É identificada por série e referência.
- **Coleta**: tentativa de obter dados de uma série em uma data, com o resultado e, se houver, os conflitos encontrados.
- **Situação da série**: resultado da consulta, com o último valor válido, o status, o motivo e a orientação. É calculada e não fica gravada.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A saída do fim do dia 2 coincide em 100% dos campos com a tabela "Saída esperada" do PRD.
- **SC-002**: Processar a resposta do CDI de 10/06/2026 uma ou duas vezes resulta em exatamente 1 observação.
- **SC-003**: Após a falha de 11/06/2026, 0 observações são alteradas ou removidas.
- **SC-004**: Todos os cenários de aceite e casos de borda desta especificação têm uma verificação automatizada que passa.
- **SC-005**: Uma pessoa com uma cópia nova do repositório obtém a saída e executa as verificações seguindo apenas o README, sem conta em nuvem.

## Assumptions

- O "fim do dia 2" é uma consulta em 11/06/2026, depois do horário previsto de publicação do CDI.
- As referências esperadas nesse momento são fixas para o cenário: 11/06/2026 para o CDI e 05/2026 para o IPCA.
- A única unidade aceita é `%`, a única que aparece no contrato.
- A execução local não faz novas tentativas: ela registra a falha e conserva o último valor.
- Ficam fora desta entrega a página web, o diagnóstico, a nuvem e o envio de alertas. O conflito é registrado aqui e vira alerta em uma entrega futura.
