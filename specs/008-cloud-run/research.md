# Research: Publicação do painel no Cloud Run

## 1. Demonstração com menos memória

- **Decision**: listas em memória, com as mesmas regras de gravação do banco.
- **Rationale**: medido em um processo separado, o PGlite chega a 1.126 MB e as listas, a 82 MB, com os sete momentos idênticos.
- **Alternatives considered**: calcular os momentos ao montar a imagem, o que criaria um arquivo para manter atualizado; contratar mais memória.

## 2. Imagem

- **Decision**: Dockerfile em duas etapas, com a saída `standalone` do Next.js ligada só nessa montagem.
- **Rationale**: a imagem leva só os arquivos necessários, e o `npm start` local não muda.
- **Alternatives considered**: publicar direto do código, que montaria uma imagem diferente da conferida.

Fonte: `node_modules/next/dist/docs/app/api-reference/config/next-config-js/output.md`.

## 3. Acesso do GitHub

- **Decision**: Workload Identity Federation com a conta `github-actions`, aceita só para este repositório, na `develop` e na `main`.
- **Rationale**: a credencial é temporária, e não há chave para guardar.
- **Alternatives considered**: a chave em JSON, que vale até alguém apagar.

Fonte: [google-github-actions/auth](https://github.com/google-github-actions/auth).

## 4. Configuração separada da publicação

- **Decision**: senha, conta, memória e limites são definidos na preparação. O GitHub só troca a imagem.
- **Rationale**: depois da redução, a conta do GitHub não precisa do papel de administrador. Trocar a configuração é uma ação do autor.

Fonte: [papéis do Cloud Run](https://docs.cloud.google.com/run/docs/reference/iam/roles).

## 5. Primeira versão

- **Decision**: criar o serviço com a página de exemplo do Google.
- **Rationale**: a documentação descreve a publicação sem acessos para um serviço que já existe, e não diz se funciona na primeira vez.

Fonte: [versões e direcionamento](https://docs.cloud.google.com/run/docs/rollouts-rollbacks-traffic-migration).

## 6. Link público

- **Decision**: desligar a checagem de acesso do serviço, a forma recomendada pelo Google.
- **Rationale**: os dados são fictícios, e o gestor não precisa de conta. O endereço da candidata também é público.

Fonte: [acesso público](https://docs.cloud.google.com/run/docs/authenticating/public).

## 7. Senha do banco

- **Decision**: Secret Manager, em uma versão fixa, lida só pela conta do painel.
- **Rationale**: é a recomendação do Google para variáveis. Trocar a senha passa a exigir uma nova versão, que pode ser conferida.

Fonte: [segredos no Cloud Run](https://docs.cloud.google.com/run/docs/configuring/services/secrets).

## 8. Liberação manual

- **Decision**: uma ação do GitHub iniciada pelo autor, com o commit da versão.
- **Rationale**: a mesma ação serve para liberar e voltar, e fica registrada. Só aparece no GitHub depois que o arquivo chega à branch padrão.
- **Alternatives considered**: liberar sozinho depois da conferência, que tira do autor a decisão.

## 9. Preparação do GCP

- **Decision**: um script com comandos `gcloud`, que pode ser repetido.
- **Rationale**: fica versionado e é simples de explicar.
- **Alternatives considered**: Terraform, que vale a pena com mais ambientes; a tela do GCP, que não deixa registro no repositório.
