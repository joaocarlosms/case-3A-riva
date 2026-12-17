#!/usr/bin/env bash
# Cria a coleta agendada no GCP: fonte simulada, coletor e agendador. Pode ser repetido.
# Uso, depois do preparar-gcp.sh e de liberar uma versão: GCP_PROJETO=id-do-projeto bash scripts/preparar-coleta.sh
# Lê do .env.local a instância e a senha do coletor, sem exibi-las.
set -euo pipefail

: "${GCP_PROJETO:?Informe GCP_PROJETO}"
REGIAO=us-central1
SEGREDO=coletor-senha
COLETOR="coletor@$GCP_PROJETO.iam.gserviceaccount.com"
AGENDADOR="agendador@$GCP_PROJETO.iam.gserviceaccount.com"
export CLOUDSDK_CORE_PROJECT="$GCP_PROJETO" CLOUDSDK_CORE_DISABLE_PROMPTS=1

existe() { "$@" >/dev/null 2>&1; }
do_env() { node --env-file=.env.local -e 'process.stdout.write(process.env[process.argv[1]] ?? "")' "$1"; }

INSTANCIA=$(do_env CLOUD_SQL_INSTANCIA)
[ -n "$INSTANCIA" ] && [ -n "$(do_env CLOUD_SQL_SENHA_COLETOR)" ] || { echo "Preencha o .env.local"; exit 1; }

# A imagem que está no link: o coletor nunca usa uma versão que não foi liberada.
VERSAO=$(gcloud run services describe painel --region "$REGIAO" --format json |
  node -e 'const s=JSON.parse(require("fs").readFileSync(0));process.stdout.write(s.status.traffic.find((t)=>t.percent===100).revisionName)')
IMAGEM=$(gcloud run revisions describe "$VERSAO" --region "$REGIAO" --format "value(spec.containers[0].image)")

echo "Serviços e contas"
gcloud services enable cloudscheduler.googleapis.com
existe gcloud iam service-accounts describe "$COLETOR" || gcloud iam service-accounts create coletor --display-name "Coletor"
existe gcloud iam service-accounts describe "$AGENDADOR" || gcloud iam service-accounts create agendador --display-name "Agendador"
sleep 10 # uma conta nova demora a ser reconhecida
gcloud projects add-iam-policy-binding "$GCP_PROJETO" --member "serviceAccount:$COLETOR" \
  --role roles/cloudsql.client --condition None >/dev/null
if ! existe gcloud secrets describe "$SEGREDO"; then
  gcloud secrets create "$SEGREDO" --replication-policy automatic
  do_env CLOUD_SQL_SENHA_COLETOR | gcloud secrets versions add "$SEGREDO" --data-file=-
fi
gcloud secrets add-iam-policy-binding "$SEGREDO" --member "serviceAccount:$COLETOR" \
  --role roles/secretmanager.secretAccessor >/dev/null

# Pública, porque só responde os dados fictícios do case. Usa a conta agendador, que não lê banco nem senha.
echo "Fonte simulada"
gcloud run deploy fonte-simulada --region "$REGIAO" --image "$IMAGEM" --command node --args scripts/fonte-simulada.ts \
  --service-account "$AGENDADOR" --memory 256Mi --cpu 1 --min-instances 0 --max-instances 1 --max 1 --no-invoker-iam-check
FONTE=$(gcloud run services describe fonte-simulada --region "$REGIAO" --format "value(status.url)")

echo "Coletor"
gcloud run jobs deploy coletor --region "$REGIAO" --image "$IMAGEM" --command node --args scripts/coletar.ts \
  --service-account "$COLETOR" --memory 512Mi --cpu 1 --tasks 1 --max-retries 0 --task-timeout 5m \
  --set-env-vars "CLOUD_SQL_INSTANCIA=$INSTANCIA,FONTE_URL=$FONTE" --set-secrets "CLOUD_SQL_SENHA_COLETOR=$SEGREDO:1"
gcloud run jobs add-iam-policy-binding coletor --region "$REGIAO" --member "serviceAccount:$AGENDADOR" \
  --role roles/run.invoker >/dev/null

echo "Agendador: dias úteis, às 19:00 de Brasília"
existe gcloud scheduler jobs describe coleta --location "$REGIAO" && ACAO=update || ACAO=create
gcloud scheduler jobs "$ACAO" http coleta --location "$REGIAO" --schedule "0 19 * * 1-5" --time-zone "America/Sao_Paulo" \
  --uri "https://run.googleapis.com/v2/projects/$GCP_PROJETO/locations/$REGIAO/jobs/coletor:run" --http-method POST \
  --oauth-service-account-email "$AGENDADOR" >/dev/null

echo "Pronto. Para rodar na hora: gcloud scheduler jobs run coleta --location $REGIAO --project $GCP_PROJETO"
