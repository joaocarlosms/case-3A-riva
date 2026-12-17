# Feature Specification: Publicação do painel no Cloud Run

**Feature Branch**: `feat/cloud-run`

**Created**: 2026-12-17

**Status**: Aprovada pelo autor em 2026-12-17

**Input**: User description: "Ter um Docker para subir a imagem aprovada no GitHub Actions para o Google Artifact Registry e depois publicá-la no Cloud Run."

**Origem**: extra (P3), parte do RF-16 do [PRD](../../docs/prd/README.md). Coloca em prática o [plano de deploy](../../docs/deploy/README.md) para o painel. O case exige só a execução local, que não muda.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Abrir o painel por um link (Priority: P1)

O gestor recebe um link e abre o painel no navegador, sem instalar nada. Ele vê o fim do dia 2, lido do banco de homologação.

**Why this priority**: é o resultado que a entrega busca.

**Independent Test**: abrir o link em uma janela anônima, em outra rede, e comparar com a execução local.

**Acceptance Scenarios**:

1. **Dado** o painel publicado, **Quando** o link é aberto sem login, **Então** as visões do comercial e da operação são iguais às da execução local.
2. **Dado** o painel publicado, **Quando** qualquer página é aberta, **Então** o aviso de dados fictícios aparece antes dos valores.
3. **Dado** o painel publicado, **Quando** a página de demonstração é aberta, **Então** os sete momentos são iguais aos da execução local, com o aviso de que os dados foram criados por nós.

---

### User Story 2 - Publicar só o que foi aprovado (Priority: P1)

Quando um PR entra na `develop`, a versão aprovada é montada uma vez, conferida e publicada sem receber acessos.

**Why this priority**: é o que torna a publicação confiável e repetível.

**Independent Test**: integrar um PR e acompanhar a execução até a versão candidata.

**Acceptance Scenarios**:

1. **Dado** que uma verificação falha, **Quando** o PR é integrado, **Então** nada é publicado.
2. **Dado** que as verificações passam, **Quando** a imagem é montada, **Então** ela é identificada pelo commit e conferida com os exemplos do anexo, sem usar a nuvem.
3. **Dado** uma imagem conferida, **Quando** ela é publicada, **Então** fica em um endereço de teste, e o link principal continua na versão anterior.
4. **Dado** um PR ainda aberto, **Quando** as verificações rodam, **Então** nada é publicado nem há acesso ao GCP.

---

### User Story 3 - Liberar ou voltar com um comando (Priority: P1)

O autor confere a versão candidata e decide liberá-la. Se algo der errado, volta para a anterior sem montar nada de novo.

**Why this priority**: evita que um erro chegue a quem usa o link.

**Independent Test**: liberar uma versão, voltar para a anterior e conferir o link nos dois momentos.

**Acceptance Scenarios**:

1. **Dado** uma versão candidata, **Quando** a conferência falha, **Então** ela não pode ser liberada.
2. **Dado** uma versão conferida, **Quando** o autor a libera, **Então** o link principal passa a mostrá-la.
3. **Dado** uma versão liberada com problema, **Quando** o autor volta, **Então** o link mostra a anterior, com a mesma imagem de antes.

---

### User Story 4 - Cada conta com o acesso de que precisa (Priority: P2)

O painel só lê o banco e a própria senha. O GitHub publica sem guardar senha nem chave.

**Why this priority**: a segurança faz parte da proposta, mas a publicação funciona antes da redução final.

**Independent Test**: listar os acessos de cada conta e publicar de novo com os acessos reduzidos.

**Acceptance Scenarios**:

1. **Dado** o GitHub publicando, **Quando** ele acessa o GCP, **Então** usa uma credencial temporária, aceita só para este repositório e para a `develop` ou a `main`.
2. **Dado** o painel publicado, **Quando** ele inicia, **Então** recebe só a senha do acesso de leitura.
3. **Dado** que a publicação já funcionou, **Quando** os papéis são reduzidos e a chave criada à mão é apagada, **Então** uma nova publicação continua funcionando.

### Edge Cases

- **Banco parado para economizar**: as páginas avisam que a consulta está indisponível, e a conferência impede a liberação.
- **Primeira publicação**: não há versão anterior. O link só é divulgado depois da conferência.
- **Duas publicações ao mesmo tempo**: a segunda espera a primeira.
- **Muitos acessos**: o painel tem um limite de instâncias, para proteger o custo e o banco.
- **Primeiro acesso depois de um tempo parado**: demora mais, porque o painel desliga sem uso.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: O painel publicado DEVE mostrar as visões do comercial e da operação e a checagem de saúde, lidas do banco de homologação. (RF-16, extra)
- **FR-002**: O painel publicado DEVE abrir sem login, porque os dados são fictícios, e mostrar esse aviso. (premissa)
- **FR-003**: A demonstração DEVE funcionar no painel publicado, sem ler nem gravar no banco de homologação, e o painel inteiro DEVE caber em 512 MB de memória. (extra)
- **FR-004**: Só uma versão integrada na `develop` e aprovada em todas as verificações PODE ser publicada. (premissa)
- **FR-005**: Cada versão DEVE ter uma única imagem, identificada pelo commit e usada da conferência à liberação. (premissa)
- **FR-006**: Antes de ir para a nuvem, a imagem DEVE processar os exemplos do anexo com o resultado conhecido. (parte do RF-20, extra)
- **FR-007**: A versão nova DEVE ser publicada sem acessos e conferida no endereço de teste: saúde, valores, referências e status. (RF-16, extra)
- **FR-008**: Liberar e voltar DEVEM ser ações do autor, sem montar outra imagem. (premissa)
- **FR-009**: O GitHub NÃO PODE guardar senha nem chave do GCP. (premissa)
- **FR-010**: O painel DEVE ter conta própria, com acesso só ao banco e à senha de leitura. (premissa)
- **FR-011**: O painel DEVE desligar sem uso e ter no máximo 2 instâncias. (premissa)
- **FR-012**: A execução local DEVE continuar igual, sem Docker nem conta na nuvem. (case)
- **FR-013**: Nenhuma senha, e-mail pessoal ou endereço de rede PODE entrar no repositório, na imagem ou no registro da publicação. (constituição)
- **FR-014**: Os documentos DEVEM indicar o link e separar o que foi publicado do que segue planejado. (premissa)

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: O link abre em uma janela anônima, e as duas visões são iguais às locais.
- **SC-002**: Uma versão com falha proposital não chega ao link principal.
- **SC-003**: Voltar para a versão anterior leva menos de 2 minutos.
- **SC-004**: Uma cópia nova, sem configuração, passa em todas as verificações atuais.
- **SC-005**: Depois da redução dos acessos, uma nova publicação funciona, e não resta chave criada à mão.
- **SC-006**: Uma busca no repositório e na imagem não encontra nenhuma senha.
- **SC-007**: O painel publicado atende às três páginas com menos de 512 MB, e os sete momentos são iguais com o armazenamento antigo e o novo.

## Assumptions

- Só existe o ambiente de homologação. Produção segue planejada.
- O banco é o da entrega 007, já preparado. Publicar não cria tabelas nem faz coletas.
- O repositório pode continuar privado até a entrega. O link do painel é público desde a primeira liberação.
- A conta usada pelo GitHub mantém os papéis atuais até a primeira publicação funcionar, por decisão do autor.
- Ficam fora: coletor, agendador, fonte simulada por HTTP, envio de alertas, domínio próprio e produção.
