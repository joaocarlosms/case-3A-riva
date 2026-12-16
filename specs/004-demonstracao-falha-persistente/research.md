# Research: Demonstração da falha persistente

## 1. Como contar as falhas

- **Decision**: contar, entre as coletas já gravadas da série na data prevista para a referência esperada, as que terminaram seguidas com `fonte_indisponivel`.
- **Rationale**: a coleta não guarda a referência que buscava, mas a expectativa liga a referência à data. Sem contador gravado, não há um segundo estado para manter em dia.
- **Alternatives considered**: uma coluna com o contador, que precisaria ser zerada e poderia divergir do histórico.

## 2. Como não repetir o alerta

- **Decision**: comparar os alertas abertos antes e depois de cada coleta. Dois alertas são o mesmo problema quando têm a mesma série, o mesmo tipo e a mesma referência.
- **Rationale**: a mesma comparação informa o que é novo e o que foi encerrado, sem uma tabela de alertas enviados.
- **Motivo que muda**: se a fonte passa de 503 para 400 com o alerta aberto, não há outro aviso, porque falta o mesmo dado. O custo é a operação só ver o novo motivo na tela.
- **Conflito no dado que faltava**: o alerta de conflito substitui o de ausência, que não é informado como encerrado, porque nada foi gravado.
- **Limite**: se o coletor cair entre gravar a coleta e registrar o alerta, a execução seguinte o verá como já aberto. No GCP, o alerta de "coletor terminou com erro", previsto no system design, cobre esse caso.

## 3. Uma resposta no meio da queda

- **Decision**: a ausência passa a exigir ação quando houve três falhas seguidas **em algum momento** da janela, e só deixa de exigir quando o dado chega. O mesmo vale para chamada recusada e resposta fora do contrato.
- **Rationale**: se valesse só a sequência atual, uma resposta sem o dado depois da terceira falha encerraria o alerta com o dado ainda faltando, e o fim da janela avisaria de novo.
- **Na contagem mostrada**: aparece a sequência atual, que recomeça em 1 depois de qualquer resposta.

## 4. O que espera o fim da janela

- **Decision**: durante a janela, não alertam a coleta ainda não executada, a fonte que respondeu sem publicar a referência e menos de três falhas seguidas. No fim da janela, vale a regra atual, de `src/domain/alertas.ts`.
- **Rationale**: nesses casos, a próxima execução ainda pode resolver.

## 5. Como simular o tempo

- **Decision**: a hora é um texto do roteiro, usado só na saída. O comando não espera nem muda o relógio.
- **Rationale**: as regras dependem da ordem das coletas, e não da hora.
- **Alternatives considered**: esperas curtas para dar efeito, que deixariam a demonstração mais lenta e os testes menos estáveis.

## 6. De onde vêm as respostas simuladas

- **Decision**: uma fonte que entrega as respostas do roteiro, na ordem. O ponto de partida é a resposta do CDI de 10/06/2026 do anexo, usada sem alteração.
- **Rationale**: a fonte já é trocável no painel, então coletor, regras e banco são os reais.
- **O que a demonstração não prova**: o agendador, as tentativas com espera curta e a decisão do coletor de não chamar a fonte quando nada falta. Essas partes ainda não existem no código e ficam para a etapa do GCP.

## 7. Por que não na página

- **Decision**: só no terminal. Mudou na [entrega 005](../005-pagina-demonstracao/spec.md), que cria uma página separada, com aviso e dados próprios.
- **Rationale**: a página mostra o resultado do case. Dados criados por nós ali poderiam ser confundidos com os do enunciado.
