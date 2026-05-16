# SaaS Grade Baseline (May 8, 2026)

This project now includes SaaS platform baseline capabilities:

- Tenant context middleware via `x-company-id` and `x-request-id`
- Tenant mismatch protection for authenticated requests
- Request metrics collection endpoint: `GET /api/v1/metrics`
- Liveness and readiness probes:
  - `GET /health/live`
  - `GET /health/ready`
- Tenant-aware context endpoint:
  - `GET /api/v1/platform/tenant-context`
- CI pipeline in GitHub Actions (`.github/workflows/ci.yml`)
- Containerization (`Dockerfile`, `.dockerignore`, `docker-compose.yml`)

## Required request headers for multi-tenant APIs

- `Authorization: Bearer <token>`
- Optional `x-company-id: <tenant_id>`
  - If sent, it must match the authenticated user's company.
- Optional `x-request-id: <uuid>`
  - If absent, the system generates one and returns it in response headers.

## Remaining enterprise items to complete

- Per-tenant billing records and subscription ledger persisted in DB
- External observability integration (Prometheus/OpenTelemetry/Sentry)
- API rate-limiting and abuse controls
- Dedicated SSO/SCIM and enterprise identity integration
- Blue/green deployment + rollback automation
