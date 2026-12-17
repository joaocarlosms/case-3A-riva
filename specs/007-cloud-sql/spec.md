# Feature Specification: Conexão com o Cloud SQL

**Feature Branch**: `feat/cloud-sql`

**Created**: 2026-12-17

**Status**: Aprovada pelo autor em 2026-12-17

**Input**: User description: "Criei minha instância no Cloud SQL. Estabelecer a conexão com ela."

**Origem**: extra (P3), parte do RF-16 do [PRD](../../docs/prd/README.md). O case exige só a execução local, que não muda. As regras e os textos são os das entregas anteriores. A trava para coletas simultâneas é a decisão 14 das [notas](../../docs/decisoes/README.md).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Ver no painel os dados gravados na nuvem (Priority: P1)

O autor configura o acesso na própria máquina, abre o painel e vê o fim do dia 2 lido do banco de homologação no Cloud SQL.

**Why this priority**: é o objetivo da entrega e o que será mostrado na apresentação.

**Independent Test**: com o banco preparado, abrir as visões do comercial e da operação e comparar com as da execução em memória.

**Acceptance Scenarios**:

1. **Dado** o banco preparado uma vez, **Quando** as visões são abertas, **Então** mostram os mesmos valores, referências, status, alerta e três coletas da execução em memória.
2. **Dado** o banco preparado, **Quando** o painel é reiniciado, **Então** os dados continuam lá, e nenhuma coleta é criada.
3. **Dado** que o painel está aberto, **Quando** se consulta o registro do servidor, **Então** ele informa qual banco está em uso, sem mostrar endereço nem credencial.

---

### User Story 2 - Continuar rodando sem conta na nuvem (Priority: P1)

Quem avalia o case baixa o repositório e roda o painel só com Node.js e npm.

**Why this priority**: é a execução exigida pelo case. Um extra não pode atrapalhá-la.

**Independent Test**: em uma cópia nova, sem configuração, seguir o README.

**Acceptance Scenarios**:

1. **Dado** que não há configuração, **Quando** o painel ou um comando de terminal roda, **Então** usa o banco em memória e tem o mesmo resultado de antes.
2. **Dado** que há configuração, **Quando** a saída do case, a demonstração ou os testes rodam, **Então** continuam no banco em memória e não acessam a nuvem.

---

### User Story 3 - Preparar o banco com segurança (Priority: P1)

O autor roda um comando que cria as tabelas e executa as três coletas do case no banco de homologação.

**Why this priority**: sem dados gravados, não há o que mostrar.

**Independent Test**: rodar o comando duas vezes e contar as observações.

**Acceptance Scenarios**:

1. **Dado** um banco vazio, **Quando** o comando roda, **Então** há duas observações, CDI de 10/06/2026 e IPCA de 05/2026, e três coletas.
2. **Dado** um banco já preparado, **Quando** o comando roda de novo, **Então** continuam duas observações, com os mesmos valores, e as novas coletas ficam no histórico.
3. **Dado** que o acesso falha, **Quando** o comando roda, **Então** informa o motivo e termina com erro, sem mostrar credencial.

---

### User Story 4 - Cada parte com o acesso de que precisa (Priority: P2)

O painel só lê. A coleta lê e inclui, mas não altera nem apaga observações.

**Why this priority**: protege o último valor confiável até de um erro no código.

**Independent Test**: com cada acesso, tentar incluir, alterar e apagar uma observação.

**Acceptance Scenarios**:

1. **Dado** o acesso do painel, **Quando** ele tenta incluir, alterar ou apagar, **Então** o banco recusa.
2. **Dado** o acesso da coleta, **Quando** ela tenta alterar ou apagar uma observação, **Então** o banco recusa.

---

### User Story 5 - Não perder um conflito entre coletas simultâneas (Priority: P2)

Se duas coletas trouxerem valores diferentes para a mesma referência ao mesmo tempo, o primeiro é mantido e o outro fica registrado como conflito.

**Why this priority**: é um limite conhecido, que só aparece com um banco compartilhado.

**Independent Test**: executar duas coletas ao mesmo tempo, com valores diferentes criados por nós, em um banco de teste.

**Acceptance Scenarios**:

1. **Dado** uma referência nova, **Quando** duas coletas simultâneas trazem valores diferentes, **Então** há uma observação e um conflito registrado.
2. **Dado** uma referência nova, **Quando** duas coletas simultâneas trazem o mesmo valor, **Então** há uma observação e nenhum conflito.

### Edge Cases

- **Banco fora do ar ou acesso recusado**: as páginas avisam que a consulta está indisponível, e a checagem de saúde responde 503. O painel não passa para o banco em memória em silêncio, porque mostraria dados de outra origem.
- **Banco volta depois de uma falha**: o painel volta a mostrar os dados sem ser reiniciado.
- **Banco sem tabelas**: tratado como consulta indisponível, e o registro do servidor orienta a preparar o banco.
- **Configuração incompleta**: o painel informa o que falta e não usa o banco em memória no lugar.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Sem configuração, o painel DEVE usar o banco em memória, com o mesmo resultado de antes. (case)
- **FR-002**: Com configuração, as visões do comercial e da operação e a checagem de saúde DEVEM ler do banco de homologação. (RF-16, extra)
- **FR-003**: A saída do case, a demonstração e os testes comuns DEVEM usar sempre o banco em memória. (premissa)
- **FR-004**: Um comando separado DEVE criar as tabelas e executar as três coletas do case, e repeti-lo NÃO PODE duplicar nem alterar observações. (RF-03 e RF-16)
- **FR-005**: Iniciar o painel com o banco de homologação NÃO PODE criar tabelas nem fazer coletas. (RNF-02)
- **FR-006**: O acesso do painel DEVE permitir só leitura, e o da coleta, leitura e inclusão. (premissa)
- **FR-007**: Coletas simultâneas da mesma série DEVEM manter o primeiro valor e registrar como conflito um valor diferente. (RF-11, premissa)
- **FR-008**: Uma falha do banco DEVE aparecer como consulta indisponível, com saúde 503, sem troca silenciosa de banco. (RF-24, extra)
- **FR-009**: Nenhuma credencial, e-mail ou endereço de rede PODE entrar no repositório nem aparecer no registro do servidor. (constituição)
- **FR-010**: A conexão DEVE ser criptografada e não pode exigir que o banco aceite qualquer endereço da internet. (premissa)
- **FR-011**: Os documentos DEVEM separar o que está no Cloud SQL do que continua planejado. (premissa)

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: As duas visões mostram os mesmos valores, referências, status e alertas com os dois bancos.
- **SC-002**: Após duas preparações, há exatamente 2 observações e 6 coletas no histórico.
- **SC-003**: Uma cópia nova, sem configuração, roda o painel e passa em todas as verificações atuais.
- **SC-004**: As tentativas de alterar ou apagar observações são recusadas nos dois acessos.
- **SC-005**: Em 20 disputas simultâneas com valores diferentes, há sempre 1 observação e 1 conflito.
- **SC-006**: Uma busca no repositório não encontra credencial, e-mail de acesso ou endereço de rede.

## Assumptions

- O painel continua rodando na máquina do autor. Publicá-lo no Cloud Run é outra entrega.
- O banco de homologação guarda só os dados fictícios do case, separado do banco padrão da instância.
- As datas do cenário são fixas, então o painel mostra sempre o fim do dia 2.
- Repetir a preparação aumenta o histórico de coletas, porque cada execução é registrada. Para a apresentação, basta prepará-lo uma vez.
- Ficam fora: Cloud Run, agendador, chamada HTTP à fonte, envio de alertas, diagnóstico da versão e produção.
