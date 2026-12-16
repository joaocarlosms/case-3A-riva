# Research: Último valor confiável

Os itens marcados como **testado** foram executados com Node.js 24.24.0 e PGlite 0.6.3 antes deste plano.

## 1. Banco local

- **Decision**: PGlite em memória, criado a cada execução.
- **Rationale**: usa SQL do Postgres, como o Cloud SQL previsto, e instala com `npm ci`. Em memória, a saída é sempre a mesma e não sobra arquivo na máquina.
- **Alternatives considered**: SQLite (SQL diferente do ambiente na nuvem); Postgres com Docker (mais um pré-requisito para quem avalia); somente um `Map` em memória (não demonstra a unicidade garantida pelo banco).
- **Custo**: cerca de 27 MB em `node_modules` e perto de 2 segundos para iniciar (testado).
- **Atenção**: o PGlite 0.6.3 usa o Postgres 19. A versão do Cloud SQL pode ser outra, então o SQL fica restrito a recursos básicos.

## 2. Gravação idempotente

- **Decision**: as regras classificam cada registro como novo, repetido ou conflito; o banco tem `UNIQUE (indicador, referencia)` e a gravação usa `ON CONFLICT DO NOTHING`.
- **Rationale**: o código diferencia repetição de conflito, e o banco impede a duplicata. Na segunda gravação da mesma chave, nenhuma linha foi criada e não houve erro (testado).
- **Alternatives considered**: só a restrição (não distingue conflito); só o código (não protege contra duas execuções simultâneas).
- **Limite**: se duas execuções simultâneas trouxerem valores diferentes, a segunda é ignorada sem registrar o conflito. Não ocorre localmente. Na nuvem, o coletor não deve rodar em paralelo; isso será tratado na entrega de infraestrutura.

## 3. Tipo do valor

- **Decision**: coluna `numeric`, convertida para `float8` na leitura.
- **Rationale**: o `numeric` guarda o decimal exato. O PGlite o devolve como texto (`'0.04'`), e a conversão na consulta devolve o número `0.04` (testado). Não há cálculos com o valor, só comparação e exibição.
- **Alternatives considered**: `float8` na tabela (guarda aproximação); biblioteca de decimais (desnecessária sem cálculos).

## 4. Referência e datas

- **Decision**: referência e data da coleta como texto, em `AAAA-MM-DD` ou `AAAA-MM`.
- **Rationale**: é o formato do contrato, ordena corretamente dentro da série e evita a mudança de dia por fuso horário ao usar `Date`.
- **Alternatives considered**: tipo `date` (não representa `AAAA-MM` sem inventar um dia).

## 5. Registro de conflitos

- **Decision**: guardar os conflitos na coluna `conflitos` (JSON) da tabela `coletas`.
- **Rationale**: o conflito é um resultado da coleta, e o case não pede uma tela para ele.
- **Alternatives considered**: tabela própria (só se houver um fluxo de análise).

## 6. Execução de TypeScript

- **Decision**: Node.js 24 executa os arquivos `.ts` diretamente; os imports relativos usam a extensão `.ts`.
- **Rationale**: evita ferramentas extras. Exige `allowImportingTsExtensions` no `tsconfig.json`. O protótipo confirmou que o build do Next.js aceita esses imports (testado).
- **Alternatives considered**: `tsx` ou compilar antes (mais uma dependência ou etapa).
- **Atenção**: o atalho `@/` não funciona fora do Next.js; por isso, `domain`, `services`, `containers`, `configs` e `common/utils` usam caminhos relativos.

## 7. Itens fora do contrato

- **Decision**: aproveitar os itens válidos e registrar na coleta a quantidade de rejeitados.
- **Rationale**: um item com erro não deve impedir o uso dos demais. É o mesmo critério dos conflitos, que bloqueiam só a própria referência. A contagem evita que o problema passe em silêncio.
- **Alternatives considered**: descartar a resposta inteira, que era a regra da primeira versão. É mais simples, mas perde dados bons por causa de um erro isolado. O autor mudou a regra na revisão do código.
- **Limite**: só a quantidade é guardada, não o conteúdo rejeitado, para não gravar dados não confiáveis no banco.
