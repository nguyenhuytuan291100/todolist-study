FROM node:24.24.0-bookworm-slim

RUN node --version \
    && npm --version \
    && node -e 'console.log("Node runtime OK")'

WORKDIR /app

RUN apt-get update \
    && apt-get install -y --no-install-recommends openssl \
    && rm -rf /var/lib/apt/lists/*

COPY package.json package-lock.json ./

RUN npm ci

COPY . .

RUN DATABASE_URL=postgresql://unused:unused@localhost:5432/unused \
    npx prisma generate --config prisma.config.ts

RUN npm run typecheck
RUN npm run build

ENV NODE_ENV=production

EXPOSE 3000

CMD ["node", "dist/server.js"]

