# Feature Specification: Coleta agendada por HTTP

**Feature Branch**: `feat/coleta-agendada`

**Created**: 2026-12-17

**Status**: Aprovada pelo autor em 2026-12-17

**Input**: "Temos tempo para o cron e http"

**Origem**: extra, RF-16 do PRD. Não é exigido pelo case.

## Visão geral

Hoje, os dados da nuvem foram gravados uma vez, à mão. Nesta entrega, um agendador inicia um coletor, que chama a fonte por HTTP e grava o resultado no banco. Como a API do case é fictícia, uma **fonte simulada** responde exatamente o que está no anexo.

Cada execução repete as três coletas do case: CDI e IPCA de 10/06/2026 e CDI de 11/06/2026. Assim, o painel continua com o resultado do enunciado, e a repetição mostra, na prática, que nada é duplicado.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Coletar sem ação manual (Priority: P1)

Como operação, quero que a coleta rode sozinha, para não depender de alguém.

**Independent Test**: iniciar o agendador e acompanhar a visão da operação.

1. **Given** o horário agendado, **When** ele chega, **Then** o coletor roda, e as três coletas aparecem na visão da operação.
2. **Given** as observações já gravadas, **When** a coleta se repete, **Then** nenhuma observação é criada ou alterada.
3. **Given** a fonte com 503 para o CDI de 11/06/2026, **When** a coleta termina, **Then** a falha fica registrada, o CDI de 10/06/2026 continua no painel como atrasado e o IPCA, como vigente.

### User Story 2 - Sobreviver a uma falha rápida da fonte (Priority: P1)

Como operação, quero novas tentativas automáticas, para uma oscilação não virar falha.

**Independent Test**: fonte de teste que falha e depois responde.

1. **Given** uma falha temporária, **When** a tentativa seguinte funciona, **Then** a coleta é registrada como sucesso, uma vez.
2. **Given** uma fonte que não responde, **When** as tentativas acabam, **Then** a coleta é registrada como "fonte indisponível", e as outras séries são coletadas.
3. **Given** um erro do pedido, como 400, **When** a fonte responde, **Then** não há nova tentativa.

### User Story 3 - Coletor com acesso mínimo (Priority: P2)

1. **Given** a conta do coletor, **When** ela acessa o banco, **Then** lê e inclui, mas não altera nem apaga.
2. **Given** a conta do agendador, **When** ela é usada, **Then** só consegue iniciar o coletor.

### Edge Cases

- Duas execuções ao mesmo tempo: a trava por série impede a duplicação.
- Resposta que não é JSON ou grande demais: registrada como resposta inválida.
- Banco fora do ar: a execução termina com erro, visível no GCP.
- Muitas coletas acumuladas: a visão da operação mostra só as mais recentes.

## Requirements *(mandatory)*

- **FR-001**: O coletor DEVE chamar a fonte por HTTP, em um endereço definido por configuração.
- **FR-002**: Cada chamada DEVE ter limite de tempo e até 3 tentativas, só para falha de rede, 429 e 5xx.
- **FR-003**: A falha de uma coleta NÃO PODE impedir as outras.
- **FR-004**: A fonte simulada DEVE responder o conteúdo do anexo, sem mudança, e se identificar como simulada.
- **FR-005**: Um agendador DEVE iniciar o coletor uma vez por dia útil, às 19:00 de Brasília, e permitir iniciar na hora.
- **FR-006**: Repetir a coleta NÃO PODE criar nem alterar observações.
- **FR-007**: O coletor DEVE usar as mesmas regras e o mesmo registro em log da execução local.
- **FR-008**: O coletor DEVE usar a mesma imagem aprovada do painel e mudar de versão junto com ele.
- **FR-009**: Coletor e agendador DEVEM ter contas próprias, com o acesso mínimo.
- **FR-010**: A visão da operação DEVE mostrar as 10 coletas mais recentes e informar quando houver mais.
- **FR-011**: A execução local e as saídas do case NÃO PODEM mudar.
- **FR-012**: Os documentos DEVEM dizer o que está no ar e o que continua planejado.

## Success Criteria *(mandatory)*

- **SC-001**: Depois de 3 execuções na nuvem, há 9 coletas novas e as mesmas 2 observações.
- **SC-002**: O painel continua aprovado na conferência com os valores do case.
- **SC-003**: Uma falha temporária se recupera sem ação manual, em teste automático.
- **SC-004**: As contas do coletor e do agendador são recusadas em ações fora do seu papel.
- **SC-005**: O custo extra fica dentro da estimativa da infraestrutura.

## Fora do escopo

Envio do alerta por e-mail ou chat, coleta com a data do dia, calendário de dias úteis, novas tentativas ao longo da noite e produção.

## Assumptions

- A coleta com a data de hoje não faz sentido com a fonte do anexo, que só tem 10/06 e 11/06/2026.
- Se a entrega não estiver pronta até as 17:00 de 2026-12-17, ela não entra na versão enviada ao gestor.
