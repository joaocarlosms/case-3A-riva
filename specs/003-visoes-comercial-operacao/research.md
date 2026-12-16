# Research: Visões do comercial e da operação

## 1. Alertas calculados ou gravados

- **Decision**: calcular na consulta, como o status, a partir das situações, coletas e observações.
- **Rationale**: o alerta some sozinho quando o problema acaba (US2/AC4), sem uma segunda fonte da verdade para manter em dia.
- **Alternatives considered**: tabela de alertas, útil para histórico, responsável e encerramento manual, que estão fora do escopo.

## 2. Um alerta por problema

- **Decision**: três tipos. `referencia_ausente`, por série; `conflito`, por série e referência; `erro_de_contrato`, por série, só pela coleta mais recente.
- **Regras para não repetir**:
  - se a referência esperada falta por causa de um conflito nela, só o conflito aparece;
  - se ela falta por chamada recusada ou item fora do contrato, só a ausência aparece, com a ação desse motivo;
  - o mesmo conflito recebido em várias coletas é um só;
  - um conflito deixa de existir se todos os valores recebidos forem iguais ao gravado.
- **Rationale**: segue a regra "um aviso por problema" do system design.

## 3. Quando a falha vira alerta

- **Decision**: a ausência só é avaliada com a referência esperada do fim do dia. Uma falha durante o dia gera apenas o registro da coleta.
- **Rationale**: o cenário do case é consultado no fim do dia 2, quando a janela já terminou.
- **No GCP**: uma falha isolada continua só no registro, mas três execuções seguidas com falha alertam antes do fim da janela, como define o system design. O cenário local tem uma única falha, então essa regra ficou para a [entrega 004](../004-demonstracao-falha-persistente/spec.md).

## 4. Registro estruturado

- **Decision**: uma linha JSON por evento na saída padrão do servidor, com `severity` e `message`. O registrador é passado ao painel; sem ele, nada é escrito.
- **Rationale**: no Cloud Run, o Cloud Logging lê linhas JSON e usa esses dois campos, então o RF-17 pode partir deste registro. O comando de terminal não passa o registrador, e a saída exigida não muda.
- **Alternatives considered**: biblioteca de log, desnecessária para dois eventos; escrever direto no coletor, que sujaria a saída de terminal.

## 5. Alerta registrado uma vez

- **Decision**: registrar no fim da preparação do cenário, e não na consulta.
- **Rationale**: registrar na visita repetiria o alerta a cada pessoa que abre a página (FR-009).
- **No GCP**: conflito e erro de contrato serão registrados na própria coleta, porque alertam na hora, como define o system design. A falta da referência alerta na terceira execução seguida com falha ou, se não houve alerta, na última execução do dia. Localmente não há diferença, porque o cenário roda de uma vez.

## 6. Copiar o texto

- **Decision**: um componente de navegador com `navigator.clipboard.writeText`. O texto fica sempre visível, e o resultado é anunciado em uma região `role="status"`.
- **Rationale**: se o navegador bloquear a cópia, a pessoa ainda seleciona o texto. O recurso exige HTTPS ou `localhost`, e os dois casos são atendidos.
- **Alternatives considered**: `document.execCommand("copy")`, obsoleto.

## 7. Navegação e testes

- **Decision**: `next/link` só em `navegacao.tsx`, usado pelos arquivos de página, que informam qual é a visão atual.
- **Rationale**: o `node:test` não carrega `next/link` (testado). Os componentes com regra continuam testáveis, e a navegação é verificada no servidor real.

## 8. Tabela no celular

- **Decision**: a tabela rola dentro de uma área própria, que recebe foco pelo teclado; a página não rola para o lado.
- **Rationale**: são sete colunas. Manter a tabela preserva a leitura por leitor de tela.

## 9. Código HTTP e endereço de saúde

- **Decision**: manter a página como está e criar `/api/saude`, que lê os dados antes de responder: 200 se conseguiu, 503 se não.
- **Rationale**: a página responde 200 mesmo com a consulta falhando, porque o envio começa antes dela. Testado em uma cópia com Next.js 16.5.2: com `cacheComponents`, a página que espera a consulta (`instant = false`) também respondeu 200; `/api/saude` respondeu 503.
- **Alternatives considered**: desligar `cacheComponents`, que mudaria o modelo do projeto só por isso; checar o banco antes de cada página, que dobraria as consultas.
- **O que ele não diz**: uma série atrasada responde 200, porque o painel está funcionando. A falta do dado é tratada pelo alerta.
