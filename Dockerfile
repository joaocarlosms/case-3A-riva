# Usado só para publicar no Cloud Run. Para rodar na sua máquina, basta o "npm run dev".
FROM node:24-slim AS montagem
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# Saída reduzida do Next.js: só os arquivos que o servidor usa.
ENV MONTAR_IMAGEM=1 NEXT_TELEMETRY_DISABLED=1
RUN npm run build

FROM node:24-slim
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 HOSTNAME=0.0.0.0 PORT=8080
COPY --from=montagem --chown=node:node /app/.next/standalone ./
COPY --from=montagem --chown=node:node /app/.next/static ./.next/static
# O coletor e a fonte simulada usam a mesma imagem, com outro comando.
COPY --chown=node:node src ./src
COPY --chown=node:node scripts ./scripts
USER node
EXPOSE 8080
CMD ["node", "server.js"]
