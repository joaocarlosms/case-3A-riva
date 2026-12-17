# Quickstart: Publicação do painel no Cloud Run

## Na máquina do autor

1. Montar a imagem e rodá-la sem configuração. Conferir com `verificar-painel.ts`. Esperado: tudo certo.
2. Rodar com a configuração do Cloud SQL e limite de 512 MB. Esperado: tudo certo e memória abaixo do limite.

## No GCP, uma vez

1. Rodar `scripts/preparar-gcp.sh`. Esperado: termina sem erro e pode ser repetido.
2. Criar no GitHub as duas variáveis do [contrato](./contracts/publicacao.md).

## Publicar

1. Integrar um PR na `develop`. Esperado: candidata publicada e conferida; o link principal não muda.
2. Levar a `develop` para a `main`, para o GitHub mostrar a ação "Liberar versão".
3. Liberar a candidata. Esperado: o link mostra o painel em uma janela anônima.
4. Publicar e liberar uma segunda versão e voltar para a primeira. Esperado: menos de 2 minutos.
5. Publicar a imagem aprovada com o nome do banco errado, sem acessos. Esperado: a conferência impede a liberação. Restaurar a configuração em seguida.

## Fechar

1. Reduzir os papéis da conta `github-actions` e apagar a chave criada à mão.
2. Publicar de novo. Esperado: funciona.
