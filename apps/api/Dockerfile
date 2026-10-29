# Multi-stage production Dockerfile for VeriCred API
FROM node:20-alpine AS builder

WORKDIR /app

# Install build dependencies
RUN apk add --no-cache python3 make g++ openssl

# Copy root workspace manifests
COPY package.json package-lock.json* ./
COPY packages/shared-types/package.json ./packages/shared-types/
COPY packages/contracts/package.json ./packages/contracts/
COPY apps/api/package.json ./apps/api/

# Install dependencies across monorepo
RUN npm ci

# Copy shared-types and build them
COPY packages/shared-types ./packages/shared-types
RUN npm run build --workspace=packages/shared-types

# Copy API source and prisma schema
COPY apps/api ./apps/api

# Generate Prisma Client & Build NestJS API
WORKDIR /app/apps/api
RUN npx prisma generate
RUN npm run build

# Production runner image
FROM node:20-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=4000

RUN apk add --no-cache openssl dumb-init

# Create non-root system user for security
RUN addgroup -S appgroup && adduser -S appuser -G appgroup

# Copy node_modules and built dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/packages/shared-types ./packages/shared-types
COPY --from=builder /app/apps/api/node_modules ./apps/api/node_modules
COPY --from=builder /app/apps/api/dist ./apps/api/dist
COPY --from=builder /app/apps/api/prisma ./apps/api/prisma
COPY --from=builder /app/apps/api/package.json ./apps/api/package.json

WORKDIR /app/apps/api

USER appuser

EXPOSE 4000

CMD ["dumb-init", "node", "dist/main"]
