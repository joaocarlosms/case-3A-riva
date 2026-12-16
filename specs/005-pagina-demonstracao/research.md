# Research: Página de demonstração

## 1. Como trocar de momento

- **Decision**: links comuns para `/demonstracao?momento=N`, com a página montada no servidor.
- **Rationale**: cada momento tem endereço, então recarregar, compartilhar e usar o botão voltar funcionam sem código próprio.
- **Testado em um protótipo, no Chrome**: a troca levou cerca de 30 ms, sem recarregar a página, sem piscar e sem perder o foco do teclado.
- **Rolagem**: os links usam `scroll={false}`, para a página não voltar ao topo a cada passo.
- **Alternatives considered**: um componente de navegador que guarda o passo na memória. Perderia o ponto ao recarregar, ou exigiria manter o endereço em dia.

## 2. Quando calcular

- **Decision**: uma vez, na inicialização do servidor, depois do cenário do case.
- **Rationale**: abrir a página não pode causar coleta (princípio IV). O resultado é sempre o mesmo, então não há o que recalcular.
- **Alternatives considered**: calcular no build, que deixaria os valores fixos no pacote sem passar pelo banco em execução; calcular na visita, que violaria o princípio.
- **Custo**: o servidor leva um pouco mais para iniciar. Medido na validação: 2,5 s, contra 1,6 s antes, com o mesmo pico de memória (1,2 GB).

## 3. Separação dos dados do case

- **Decision**: um segundo banco em memória, encerrado depois do cálculo, e nenhum registrador.
- **Rationale**: a página guarda só o resultado. Não há como um dado da demonstração chegar às visões do case, e os registros do servidor continuam com três coletas e um alerta.

## 4. Falha isolada

- **Decision**: a demonstração tem preparação e tratamento de erro próprios. O endereço de saúde não a consulta.
- **Rationale**: um extra não pode derrubar o que o case pede.

## 5. Alertas abertos em cada momento

- **Decision**: a execução passa a informar também os alertas abertos depois da coleta, que ela já calcula.
- **Rationale**: às 19:30 não há alerta novo, mas o das 19:00 continua aberto, e a operação precisa vê-lo.

## 6. Texto para o cliente

- **Decision**: o cartão é o mesmo do comercial, com o texto visível e sem o botão de copiar.
- **Rationale**: mostra o que o comercial veria, sem facilitar o envio de um valor criado por nós.

## 7. Testar links fora do Next.js

- **Decision**: o apoio dos testes passa a encontrar o `next/link`, que o Node.js não acha pelo nome sem extensão.
- **Rationale**: testado; o link vira um `<a>` comum, o que basta para conferir o endereço e o passo atual.
