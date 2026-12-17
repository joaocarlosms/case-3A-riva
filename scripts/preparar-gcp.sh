#!/usr/bin/env bash
# Prepara o GCP para publicar o painel. Pode ser repetido.
# Uso: GCP_PROJETO=id-do-projeto bash scripts/preparar-gcp.sh
# Lê do .env.local a instância e a senha de leitura, sem exibi-las.
set -euo pipefail

: "${GCP_PROJETO:?Informe GCP_PROJETO}"
REGIAO=us-central1
REGISTRO=painel-indicadores-registry
REPOSITORIO=joaocarlosms/case-3A-riva
SEGREDO=painel-senha-leitura
PAINEL="painel@$GCP_PROJETO.iam.gserviceaccount.com"
GITHUB="github-actions@$GCP_PROJETO.iam.gserviceaccount.com"
export CLOUDSDK_CORE_PROJECT="$GCP_PROJETO" CLOUDSDK_CORE_DISABLE_PROMPTS=1

existe() { "$@" >/dev/null 2>&1; }
do_env() { node --env-file=.env.local -e 'process.stdout.write(process.env[process.argv[1]] ?? "")' "$1"; }

INSTANCIA=$(do_env CLOUD_SQL_INSTANCIA)
[ -n "$INSTANCIA" ] && [ -n "$(do_env CLOUD_SQL_SENHA_PAINEL)" ] || { echo "Preencha o .env.local"; exit 1; }

echo "Serviços"
gcloud services enable run.googleapis.com artifactregistry.googleapis.com secretmanager.googleapis.com \
  sqladmin.googleapis.com iam.googleapis.com iamcredentials.googleapis.com sts.googleapis.com

echo "Registro de imagens: mantém as 10 mais recentes"
existe gcloud artifacts repositories describe "$REGISTRO" --location "$REGIAO" ||
  gcloud artifacts repositories create "$REGISTRO" --location "$REGIAO" --repository-format docker
POLITICA=$(mktemp)
cat > "$POLITICA" <<'JSON'
[
  { "name": "manter-recentes", "action": { "type": "Keep" }, "mostRecentVersions": { "keepCount": 10 } },
  { "name": "apagar-antigas", "action": { "type": "Delete" }, "condition": { "tagState": "any", "olderThan": "1d" } }
]
JSON
gcloud artifacts repositories set-cleanup-policies "$REGISTRO" --location "$REGIAO" --policy "$POLITICA" --no-dry-run >/dev/null

echo "Conta do painel: conecta ao banco e lê a própria senha"
existe gcloud iam service-accounts describe "$PAINEL" ||
  gcloud iam service-accounts create painel --display-name "Painel"
existe gcloud iam service-accounts describe "$GITHUB" ||
  gcloud iam service-accounts create github-actions --display-name "GitHub Actions"
sleep 10 # uma conta nova demora a ser reconhecida
gcloud projects add-iam-policy-binding "$GCP_PROJETO" --member "serviceAccount:$PAINEL" \
  --role roles/cloudsql.client --condition None >/dev/null

if ! existe gcloud secrets describe "$SEGREDO"; then
  gcloud secrets create "$SEGREDO" --replication-policy automatic
  do_env CLOUD_SQL_SENHA_PAINEL | gcloud secrets versions add "$SEGREDO" --data-file=-
fi
gcloud secrets add-iam-policy-binding "$SEGREDO" --member "serviceAccount:$PAINEL" \
  --role roles/secretmanager.secretAccessor >/dev/null

echo "Acesso do GitHub: credencial temporária, só deste repositório, na develop e na main"
existe gcloud iam workload-identity-pools describe github --location global ||
  gcloud iam workload-identity-pools create github --location global --display-name "GitHub Actions"
existe gcloud iam workload-identity-pools providers describe case-3a-riva --location global --workload-identity-pool github ||
  gcloud iam workload-identity-pools providers create-oidc case-3a-riva --location global --workload-identity-pool github \
    --issuer-uri "https://token.actions.githubusercontent.com" \
    --attribute-mapping "google.subject=assertion.sub,attribute.repository=assertion.repository" \
    --attribute-condition "assertion.repository == '$REPOSITORIO' && assertion.ref in ['refs/heads/develop', 'refs/heads/main']"
POOL=$(gcloud iam workload-identity-pools describe github --location global --format "value(name)")
gcloud iam service-accounts add-iam-policy-binding "$GITHUB" --role roles/iam.workloadIdentityUser \
  --member "principalSet://iam.googleapis.com/$POOL/attribute.repository/$REPOSITORIO" >/dev/null

echo "Serviço: nasce com a página de exemplo do Google, para toda versão nossa entrar sem acessos"
endereco() { gcloud run services describe painel --region "$REGIAO" --format "value(status.url)" 2>/dev/null || true; }
# Sem endereço, o serviço não existe ou falhou ao nascer.
[ -n "$(endereco)" ] ||
  gcloud run deploy painel --region "$REGIAO" --image us-docker.pkg.dev/cloudrun/container/hello \
    --service-account "$PAINEL" --memory 512Mi --cpu 1 --min-instances 0 --max-instances 2 --max 2 \
    --set-env-vars "CLOUD_SQL_INSTANCIA=$INSTANCIA" --set-secrets "CLOUD_SQL_SENHA_PAINEL=$SEGREDO:1" \
    --no-invoker-iam-check

[ -n "$(endereco)" ] || { echo "O serviço não ficou pronto"; exit 1; }
echo "Pronto: $(endereco)"
