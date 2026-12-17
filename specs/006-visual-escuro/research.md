# Research: Visual escuro do painel

## 1. Onde fica o visual

- **Decision**: variáveis de cor e classes em `globals.css`, como hoje.
- **Rationale**: são três páginas e poucos componentes. Trocar as variáveis já muda a maior parte.
- **Alternatives considered**: Tailwind ou biblioteca de componentes, que acrescentariam uma dependência para o mesmo resultado.

## 2. Cores com um só significado

- **Decision**: ciano é vigente, amarelo é atrasado e coral é alerta. Navegação, botões e foco usam branco e cinza.
- **Mudança em relação ao protótipo**: nele, a página atual do menu era sublinhada em ciano, que significa vigente. Passa a ser branco.
- **Na linha do tempo**: cada marca usa a cor da situação da série naquele momento, ou a do alerta, quando ele surge ali.
- **Contraste**: calculado para cada cor de texto sobre os fundos em que ela é usada; todas passam de 7:1. O coral não é usado em texto sobre o fundo de destaque, onde teria 6,6:1. Um teste lê as cores do CSS e refaz a conta, para uma troca futura não passar despercebida.

## 3. Setas do teclado

- **Decision**: um componente de navegador que, ao receber a seta, aciona o link "Anterior" ou "Próximo" que já está na página.
- **Rationale**: o destino continua definido em um só lugar, os links. O componente não precisa saber quantos momentos existem.
- **Não age** com Alt, Ctrl, Shift ou Meta, nem quando o link está desativado. Alt com seta é o "voltar" do navegador.
- **Alternatives considered**: guardar o momento no navegador, que perderia o ponto ao recarregar.

**Sem JavaScript**: a primeira versão deste plano dizia que os links bastariam. A verificação no Chrome mostrou que não. O Next.js envia o título primeiro e os dados depois, na mesma resposta, e um script os coloca no lugar. Isso vale desde a entrega 002, e mudar exigiria abrir mão desse envio em partes.

## 4. Ordem do conteúdo

- **Decision**: título, aviso, linha do tempo e cartões, nesta ordem, no documento. Em telas largas, a linha do tempo vai para a coluna da direita.
- **Rationale**: no celular e no leitor de tela, o aviso vem antes de tudo, o que o protótipo não fazia.

## 5. Caber na tela

- **Decision**: a área útil de 1366 × 768 é a referência, com o navegador em tela cheia (F11).
- **Atenção**: fora da tela cheia, as barras do navegador ocupam parte da altura, e pode haver rolagem em monitores pequenos.

## 6. Notificação simulada

- **Decision**: a página usa os alertas novos de cada execução, que o coletor já informa, e monta o registro com a mesma função que escreve no servidor.
- **Rationale**: a decisão de avisar e o conteúdo são os reais; só o envio é simulado. O assunto segue o exemplo do system design.
- **Registro**: fica fechado em um elemento `details`, que abre e fecha sem código nosso, e quebra em linhas, sem rolagem lateral própria, para não disputar as setas do teclado.
- **Alternatives considered**: notificação do navegador, que pediria permissão durante a apresentação; escrever no terminal do servidor, que misturaria os registros com os do case.

## 7. Fontes

- **Decision**: a fonte do sistema nos textos e a monoespaçada do sistema em horários e etiquetas.
- **Rationale**: nada é baixado, e a execução local continua sem depender da rede.
