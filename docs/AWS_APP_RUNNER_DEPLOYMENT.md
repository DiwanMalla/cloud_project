# Next.js dashboard on AWS App Runner (full stack)

This guide matches the architecture in your slides: **CloudFront + S3** (static / CDN), **App Runner** (Next.js SSR + API), **RDS PostgreSQL** (persistent tasks).

## Prerequisites

- AWS account (set a **billing alarm** in Billing → Budgets).
- GitHub repository with this project (for source-based App Runner).
- Replace placeholders on your title slide: name, student ID, institution.

## 1. Network and database (RDS)

1. Create a **VPC** (or use the default VPC for a class demo only).
2. Create **RDS PostgreSQL** (e.g. `db.t3.micro`, **PostgreSQL 16**).
   - Place the instance in **private subnets** for a production-style diagram; for a minimal class lab, some teams use **publicly accessible** RDS temporarily (tighten security groups; do **not** use `0.0.0.0/0` in real production).
3. Create a **DB subnet group** and **security group** for RDS:
   - Inbound **5432** from the **App Runner VPC connector** security group only (recommended), not from the whole internet.
4. Optional but aligned with your slides: set **SSL** on RDS (`rds.force_ssl=1`) and use  
   `DATABASE_URL=...?sslmode=require`.

**Connection string format:**

```text
postgresql://DB_USER:DB_PASSWORD@your-host.region.rds.amazonaws.com:5432/tasks?schema=public&sslmode=require
```

Create the empty database `tasks` (or adjust the URL to your DB name).

## 2. VPC connector for App Runner

App Runner must reach **private** RDS through a **VPC connector**:

1. In **App Runner** → **VPC connectors** → create a connector in the **same VPC** as RDS subnets.
2. Choose **private subnets** and a **security group** for the connector.
3. On the **RDS** security group, allow **inbound TCP 5432** from this connector security group.

If the connector is misconfigured, the symptom is **connection timeout** from the app to RDS (your “Technical challenges” slide).

## 3. Deploy from GitHub (Dockerfile)

1. Push this repo to GitHub.
2. **App Runner** → **Create service** → **Source**: GitHub, authorize, select repo/branch.
3. **Deployment settings**: **Use a Dockerfile** (root `Dockerfile`).
4. **Port**: `3000`.
5. **Environment variables**:
   - `DATABASE_URL` — store as a **secret** (reference from Secrets Manager or App Runner secret), not plain text in slides.
6. **Networking**: attach the **VPC connector** from step 2.
7. Create the service and wait until status is **Running**.

App Runner will build the image, run the container, and your `docker-entrypoint.sh` will run **`prisma migrate deploy`** then **seed** (if the table is empty), then **`node server.js`**.

## 4. CloudFront + S3 (slide architecture)

**Typical student-friendly story:**

| Piece | Role |
|--------|------|
| **App Runner** | Default origin for the **dynamic** app (SSR + `/api/tasks`). |
| **S3** | Optional second origin for **truly static** objects (e.g. slide PDF, logos, marketing HTML under a path prefix). |
| **CloudFront** | One distribution, **low latency**, HTTPS with **ACM** certificate (custom domain optional). |

**Minimal path for the demo:**

1. Create a **CloudFront distribution** with **custom origin** = your App Runner **default domain** (HTTPS, origin protocol HTTPS).
2. Optionally add a second origin (S3) and a **cache behavior** for `/static/*` or similar if you upload files to S3.

**Demo URL for slides:** use either the **CloudFront domain** (`https://d1234abcd.cloudfront.net`) or **App Runner URL** if you skip CloudFront for time.

## 5. CI/CD narrative (for your deck)

1. Code locally (VS Code + TypeScript).
2. **Commit & push** to `main` on GitHub.
3. **Docker** multi-stage build produces a lean production image.
4. **App Runner** detects the push (if auto-deploy is on) and **redeploys**.
5. **Live** site with **managed HTTPS** and **auto scaling** on App Runner.

## 6. Cost and lifecycle notes

- **App Runner** is billed for **active** CPU/memory time; pause or delete the service when not presenting to save money.
- **RDS** stopped/started rules apply (storage still billed); delete after the term if allowed.
- **Industry context:** AWS has announced **App Runner** is **closed to new customers** after **30 Apr 2026**; existing services continue. For future work, your slide’s **ECS Express Mode** migration story is appropriate.

## 7. Local rehearsal (before AWS)

```bash
cp .env.example .env
docker compose up -d
npx prisma migrate dev
npm run dev
```

Open `http://localhost:3000`, add a task, and confirm rows in the DB (`npm run db:studio` or RDS query editor).

## 8. Presentation checklist

- [ ] Live **dashboard** + **add task** on CloudFront or App Runner URL.
- [ ] Screenshot or short clip of **RDS** showing a new row after adding a task.
- [ ] Architecture diagram: Client → CloudFront → App Runner → RDS (+ S3 as needed).
- [ ] Mention **VPC connector** + **security groups** when explaining RDS connectivity.
