# Stage 1: Build
# Installs the FULL pnpm workspace so every package gets its own node_modules/.bin
# (pnpm does NOT hoist binaries into the root node_modules). This mirrors the CI build job.
FROM node:20-alpine AS builder
WORKDIR /app

RUN npm install -g pnpm@9

# Copy the entire workspace. node_modules / dist / .next are excluded via .dockerignore.
COPY . .

# Install all workspace dependencies (creates apps/frontend/node_modules incl. .bin/next).
RUN pnpm install --frozen-lockfile

# Build the Next.js app. Requires output: 'standalone' in next.config.js (see below) so the
# production stage can copy .next/standalone.
RUN pnpm --filter @pingguard/frontend build

# Stage 2: Production
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production

RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nextjs

# Next.js standalone output bundles a minimal node_modules + server.js.
# In a monorepo the traced output is nested under the workspace path.
# (No public/ directory exists in this app, so it is not copied.)
COPY --from=builder /app/apps/frontend/.next/standalone ./
COPY --from=builder /app/apps/frontend/.next/static ./apps/frontend/.next/static

RUN chown -R nextjs:nodejs /app

USER nextjs

EXPOSE 3000

ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

CMD ["node", "apps/frontend/server.js"]
