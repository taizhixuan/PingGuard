# Stage 1: Build & bundle
# Installs the FULL pnpm workspace (pnpm does NOT hoist binaries like tsc into the root
# node_modules), then produces a self-contained runtime via esbuild + `pnpm deploy`.
FROM node:20-alpine AS builder
WORKDIR /app

# openssl is required so Prisma detects OpenSSL 3 and generates the correct engine.
RUN apk add --no-cache openssl
RUN npm install -g pnpm@9 esbuild@0.24.0

COPY . .
RUN pnpm install --frozen-lockfile

# Create a production-only deployment: a flat node_modules with prod deps (no devDeps),
# plus the backend's package.json and prisma/ schema.
RUN pnpm --filter @pingguard/backend deploy --prod /prod

# Generate the Prisma client into the deployment's node_modules.
# `pnpm deploy` does a fresh install from the store, so the client must be regenerated here.
RUN cd /prod && ./node_modules/.bin/prisma generate

# Bundle the backend into a single ESM file. @pingguard/shared (a source-only workspace
# package) is inlined via the alias; all npm dependencies stay external and resolve from
# the deployment's node_modules at runtime.
RUN esbuild apps/backend/src/index.ts \
      --bundle --platform=node --format=esm --target=node20 --packages=external \
      --alias:@pingguard/shared=/app/packages/shared/src/index.ts \
      --outfile=/prod/server.js

# Stage 2: Production
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production

RUN apk add --no-cache openssl && \
    addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 pingguard

COPY --from=builder /prod/server.js ./server.js
COPY --from=builder /prod/node_modules ./node_modules
COPY --from=builder /prod/prisma ./prisma
COPY --from=builder /prod/package.json ./package.json

RUN chown -R pingguard:nodejs /app

USER pingguard

EXPOSE 3001 9090

# Provision the database schema on boot, then start the server.
# Uses migrate deploy when migration files exist, otherwise syncs the schema
# directly (the project currently has no migrations and relies on db push).
CMD ["sh", "-c", "if [ -d prisma/migrations ] && [ -n \"$(ls -A prisma/migrations 2>/dev/null)\" ]; then node_modules/.bin/prisma migrate deploy; else node_modules/.bin/prisma db push --skip-generate; fi && node server.js"]
