import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Usado só com o Cloud SQL configurado; o Node o carrega direto de node_modules.
  serverExternalPackages: ["@google-cloud/cloud-sql-connector"],
  // Sem estas duas opções, o `next dev` recria o AGENTS.md.
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default nextConfig;
