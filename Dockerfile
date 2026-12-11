# Multi-stage production Dockerfile for RetroShot '96 (Frontend + Express/SQLite Backend)
FROM node:20-alpine AS frontend-builder
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm ci
COPY frontend ./
ENV VITE_API_URL=""
RUN npm run build

FROM node:20-alpine AS backend-builder
RUN apk add --no-cache python3 make g++
WORKDIR /app/backend
COPY backend/package*.json ./
RUN npm ci
COPY backend ./
RUN npm run build && npm prune --omit=dev

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=4000
ENV STATIC_DIR=/app/public
ENV DATABASE_PATH=/app/storage/retro_polaroid.db
ENV UPLOAD_DIR=/app/storage/uploads
ENV CORS_ORIGIN=*

COPY --from=backend-builder /app/backend/package*.json ./
COPY --from=backend-builder /app/backend/node_modules ./node_modules
COPY --from=backend-builder /app/backend/dist ./dist
COPY --from=frontend-builder /app/frontend/dist ./public

RUN mkdir -p /app/storage/uploads

EXPOSE 4000
CMD ["node", "dist/server.js"]
