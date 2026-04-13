# Project management dashboard (Next.js + PostgreSQL)

Kanban task board with **SSR**, **`/api/tasks`** (GET/POST), and **Prisma + PostgreSQL** for persistence (local Docker or **Amazon RDS** in AWS).

## Local development

1. Start Postgres:

   ```bash
   docker compose up -d
   ```

2. Configure env:

   ```bash
   cp .env.example .env
   ```

3. Apply schema and run the app:

   ```bash
   npx prisma migrate dev
   npm run dev
   ```

Open [http://localhost:3000](http://localhost:3000).

## AWS (App Runner + RDS + CloudFront)

Step-by-step for **ICT504-style** deployment: [docs/AWS_APP_RUNNER_DEPLOYMENT.md](docs/AWS_APP_RUNNER_DEPLOYMENT.md).

## Docker (production image)

```bash
docker build -t dashboard-app .
# Requires DATABASE_URL at run time:
docker run -p 3000:3000 -e DATABASE_URL="postgresql://..." dashboard-app
```

The container runs **`prisma migrate deploy`**, **seed** (if empty), then **`node server.js`**.
