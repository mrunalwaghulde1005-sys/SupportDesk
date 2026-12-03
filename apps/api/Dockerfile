FROM node:24-bookworm-slim AS build

WORKDIR /app
ENV DATABASE_URL=postgresql://build:build@localhost:5432/build

COPY package.json package-lock.json ./
RUN npm ci

COPY prisma ./prisma
COPY prisma7.config.ts ./
COPY tsconfig.json ./
COPY src ./src
RUN npx prisma generate --config prisma7.config.ts

RUN npx tsc --noEmit false --allowImportingTsExtensions false --rewriteRelativeImportExtensions --outDir dist

FROM node:24-bookworm-slim AS production

ENV NODE_ENV=production
ENV PORT=3000
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts && npm cache clean --force

COPY --from=build --chown=node:node /app/dist ./dist

USER node
EXPOSE 3000

CMD ["node", "dist/src/server.js"]