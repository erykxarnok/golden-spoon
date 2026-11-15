FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app ./
EXPOSE 3000
# Applies pending migrations, then serves the app (with the worker when RUN_WORKER_IN_PROCESS=true).
CMD ["sh", "-c", "npx tsx scripts/migrate.ts && npx next start -p ${PORT:-3000}"]
