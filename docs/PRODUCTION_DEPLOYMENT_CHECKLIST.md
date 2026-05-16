# ERP Production Deployment Checklist

This checklist upgrades the current ERP from development setup to production-safe deployment.

## 1. Environment and Secrets

Set these values in your deployment platform (never commit real values):

- `NODE_ENV=production`
- `DATABASE_URL` (managed PostgreSQL with SSL)
- `JWT_SECRET` (at least 32 chars, random)
- `JWT_EXPIRATION` (example: `15m` for access token)
- `CORS_ORIGINS` (comma-separated trusted frontend domains)
- `PORT` (usually `3000` inside container)

Rules:

- Rotate JWT secret on schedule.
- Restrict database user permissions to least privilege.
- Enforce encrypted secret storage in CI/CD and runtime.

## 2. Build and Runtime

Backend:

```bash
npm ci
npm run prisma:generate
npm run build
```

Frontend:

```bash
npm --prefix frontend ci
npm --prefix frontend run build
```

## 3. Database Migration Discipline

Before deployment:

```bash
npm run prisma:generate
npm run prisma:migrate
```

Guidelines:

- Apply migrations in staging first.
- Validate tenant-critical data paths after migration.
- Keep rollback strategy documented per release.

## 4. Container Deployment

Current Dockerfile is now multi-stage and non-root runtime:

- build stage compiles NestJS
- runtime stage installs production dependencies only
- runs as non-root user `erp`

For local smoke:

```bash
docker compose up --build
```

## 5. Security Controls

Backend production controls now enabled:

- strict env validation at startup
- `helmet` security middleware
- `x-powered-by` disabled
- trust proxy enabled for reverse-proxy deployments
- CORS explicitly controlled by `CORS_ORIGINS`
- graceful shutdown hooks

Frontend controls:

- security headers on all routes
- no-store cache for API route responses

## 6. Operational Readiness

Health endpoints:

- `/health`
- `/health/live`
- `/health/ready`

Use these in load balancer and orchestrator health checks.

## 7. Minimum Pre-Production Verification

1. `npm run build` passes.
2. `npm run test` passes or known baseline failures are documented.
3. Tenant isolation regression checks pass for changed flows.
4. Authentication and RBAC checks pass for protected modules.
5. Production env vars validated in staging boot.

## 8. Recommended Next Upgrades

1. Add API rate limiting and abuse protection.
2. Add centralized logging (JSON logs + log shipping).
3. Add tracing/metrics export (Prometheus/OpenTelemetry).
4. Add backup/restore drills for PostgreSQL.
