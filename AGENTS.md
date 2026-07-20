# AGENTS.md

This document defines how AI agents must operate in this ERP repository.

Scope: entire repository (`n:\PROJECTS\erp`), including backend (`src`), frontend (`frontend`), Prisma (`prisma`), tests (`tests`), and docs (`docs`).

## 1. Mission

Agents must extend the existing multi-tenant SaaS ERP architecture safely and incrementally.

Non-goal: architectural rewrites.

## 2. Stack Snapshot

- Backend: NestJS + TypeScript
- ORM/DB: Prisma + PostgreSQL
- Frontend: Next.js + React + TypeScript
- Events/Realtime: `@nestjs/event-emitter`, Socket gateway
- Scheduling: `@nestjs/schedule`
- Auth: JWT + cookies + RBAC

## 3. Setup Commands

Run from project root unless specified.

1. Install backend dependencies

```bash
npm ci
```

2. Install frontend dependencies

```bash
npm --prefix frontend ci
```

3. Generate Prisma client

```bash
npm run prisma:generate
```

4. Run migrations (dev)

```bash
npm run prisma:migrate
```

5. Seed data (if needed)

```bash
npm run prisma:seed
```

6. Start backend (dev)

```bash
npm run start:dev
```

7. Start frontend (dev)

```bash
npm run web:dev
```

8. Build backend

```bash
npm run build
```

9. Run backend tests

```bash
npm run test
```

10. Run integration helpers

```bash
npm run test:integration
npm run test:validate
```

## 4. Core Architecture Rules

1. Preserve module boundaries under `src/modules/*`.
2. Preserve DTO/controller/service separation.
3. Controllers must stay thin:
   - parse input
   - call service methods
   - return response
4. No business logic in controllers.
5. No direct database calls outside services and dedicated infrastructure classes (`PrismaService`).
6. Do not duplicate modules or services; extend existing modules first.
7. Reuse `CommonModule` shared concerns (guards, Prisma, audit, security services).
8. Keep global app wiring centralized in `src/app.module.ts` and `src/main.ts`.
9. Preserve API versioning and global prefix conventions (`/api/v1`).

## 5. Module Structure Convention

Each business module should follow:

```text
src/modules/<module>/
  <module>.module.ts
  controllers/
  services/
  dtos/
  listeners/      (optional, event-driven)
  gateways/       (optional, realtime)
```

Rules:

1. New endpoints go in existing module controllers whenever domain fits.
2. New business rules go in services.
3. DTOs define request/response contracts and validation.
4. Cross-module orchestration should happen via service collaboration or events, not controller chaining.

## 6. RBAC and Access Control Rules

1. Preserve `JwtAuthGuard`, `RolesGuard`, permission guard patterns.
2. Keep `@Roles`, permission metadata decorators, and company/user decorators intact.
3. Never bypass guards with ad-hoc auth checks unless required for bootstrap/health endpoints.
4. Authorization logic belongs in guards/services, not in random utility code.

## 7. Tenant Isolation Rules (Critical)

1. Every tenant-scoped read/write must include `companyId` filtering.
2. Never hardcode tenant IDs, company codes, or fallback tenant constants.
3. Use request/company decorators and authenticated context (`companyId` / `tenantId`).
4. If `x-company-id` is provided by client, it must match authenticated tenant context.
5. Cross-tenant operations are forbidden unless explicitly designed as platform-admin flows.
6. Tenant context checks must happen before business mutations.
7. Prefer compound unique constraints and indexes including `companyId` for tenant-safe identity.

## 8. Prisma and Data Access Rules

1. Keep Prisma usage in services (or dedicated infra services).
2. Use transactions for multi-step writes that must remain consistent.
3. Prefer typed Prisma methods over raw SQL.
4. If raw SQL is unavoidable, justify and parameterize it safely.
5. Update Prisma schema + migrations together; never edit schema without migration discipline.
6. Keep soft-delete semantics consistent where already used.
7. Preserve auditability fields (`createdAt`, `updatedAt`, actor references) when extending models.

## 9. Identity Generation Constraints

1. Continue using UUID-based identifiers for primary entities, consistent with existing models.
2. Do not switch ID strategy per-module without explicit architectural approval.
3. External-facing tokens/secrets must be cryptographically strong and never reversible.
4. Passwords must remain hashed (`bcrypt`) and never logged.
5. Any tenant-specific “human-readable code” must be unique within tenant scope.

## 10. Workflow and Event Conventions

1. Preserve workflow engine architecture in `src/workflows/workflow.engine.ts`.
2. New workflow types/states must be additive and backward compatible.
3. State transitions must be validated against allowed transition maps.
4. Emit domain events for cross-module side effects (notifications, realtime updates, async reactions).
5. Keep event payloads explicit and serializable.
6. Long-running or approval-driven processes must use workflow instances rather than ad-hoc status flags.

## 11. Frontend/Backend Boundary Rules

1. Backend contracts are source-of-truth for domain logic and authorization.
2. Frontend must consume APIs; frontend must not replicate backend business rules as source-of-truth.
3. No frontend direct DB access under any condition.
4. Shared API clients should remain under `frontend/src/lib` (and corresponding backend helper libs).
5. Keep auth/session handling consistent with current cookie/JWT strategy.
6. UI-only derivations are allowed, but financial, attendance, enrollment, and permission decisions stay server-side.

## 12. Coding Conventions

1. TypeScript-first, explicit types for public service/controller contracts.
2. Follow existing path alias style (`@/...`) and folder naming patterns.
3. Prefer small, composable service methods over oversized monolithic functions.
4. Throw framework exceptions (`NotFoundException`, `ForbiddenException`, etc.) for API errors.
5. Keep logs meaningful, no sensitive data in logs.
6. Minimize breaking response-shape changes; if unavoidable, version explicitly.

## 13. Testing Expectations

Minimum expectations for agent-generated changes:

1. Build passes:

```bash
npm run build
```

2. Relevant tests updated or added:
   - unit tests for pure business logic
   - integration tests for API flow changes
3. For security/tenant changes, include negative tests:
   - unauthorized access
   - cross-tenant access rejection
4. For workflow changes, include transition-validity tests and event emission assertions.
5. Do not silently ignore existing failing tests; report known baseline failures clearly.

## 14. Security Rules

1. Never commit secrets or tokens.
2. Validate and sanitize all inputs through DTO validation and/or explicit checks.
3. Enforce least privilege for routes and operations.
4. Protect file upload paths and scanning flows using existing storage/malware services.
5. Avoid leaking internal errors in API responses.
6. Maintain secure cookie/cors/session behavior consistency.

## 15. Change Management Rules for Agents

1. Extend architecture; do not rewrite major modules unless explicitly requested.
2. Prefer incremental refactors with compatibility shims over big-bang replacements.
3. Preserve existing API contracts unless task explicitly includes contract evolution.
4. If a rule conflict appears, prioritize:
   - data safety
   - tenant isolation
   - backward compatibility
5. Document architectural-impacting decisions in `docs/` when adding platform-level features.

## 16. Explicit Anti-Patterns (Do Not Do)

1. Business logic in controllers.
2. Prisma queries from controllers/guards/decorators.
3. Hardcoded tenant/company identifiers.
4. Duplicate module creation for existing domain concerns.
5. Bypassing RBAC/guard stack for convenience.
6. Writing cross-module side effects without events/workflow where needed.
7. Replacing architecture patterns with one-off utility scripts in production paths.

## 17. Definition of Done for Agent Work

A change is considered done only if:

1. It follows module + service + DTO conventions.
2. Tenant isolation is preserved for all new data access.
3. RBAC/permission behavior is preserved or intentionally improved.
4. Build succeeds.
5. Tests for changed behavior are added/updated (or gap explicitly documented).
6. No unrelated rewrites are introduced.
