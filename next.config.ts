import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Só o Dockerfile define esta variável; o build local continua igual.
  output: process.env.MONTAR_IMAGEM ? "standalone" : undefined,
  cacheComponents: true,
  partialPrefetching: true,
  // Usado só com o Cloud SQL configurado; o Node o carrega direto de node_modules.
  serverExternalPackages: ["@google-cloud/cloud-sql-connector"],
  // Sem estas duas opções, o `next dev` recria o AGENTS.md.
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default nextConfig;
