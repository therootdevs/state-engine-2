# ERP Architecture Contract

Last updated: May 9, 2026  
Status: Master Architectural Contract  
System: Multi-tenant SaaS Educational ERP

## Purpose

This document is the authoritative architecture contract for the ERP platform.  
All engineers and AI agents must follow this contract when implementing, refactoring, or extending the system.

Primary objective: evolve the ERP into a scalable, secure, multi-tenant SaaS platform without rewriting stable architecture.

## System Overview

- Backend: NestJS + TypeScript + Prisma + PostgreSQL
- Frontend: Next.js + TypeScript
- Architecture: Modular monolith with workflow/event-driven orchestration
- Security model: JWT + RBAC + tenant scoping
- API model: Versioned REST (`/api/v1`)

---

## 1. Core Architecture

### 1.1 Frontend/Backend Separation

1. Frontend and backend are separate deployable applications.
2. Frontend communicates with backend strictly via API contracts.
3. Domain logic, authorization, tenant enforcement, and persistence remain backend responsibilities.
4. Frontend handles presentation, UX state, and user interaction only.

### 1.2 Modular Monolith Approach

1. Backend remains a modular monolith under `src/modules/*`.
2. Each module owns its domain logic and API endpoints.
3. Shared concerns stay in `src/common/*`.
4. Cross-module orchestration occurs through services, workflows, and events.
5. Duplicate modules for overlapping domains are forbidden.

### 1.3 API Architecture

1. API prefix is `/api` with URI versioning (`/api/v1/...`).
2. Controllers expose transport-level endpoints and delegate to services.
3. DTOs define request validation and response contracts.
4. Stable contract evolution should be backward-compatible; breaking changes require explicit versioning.

### 1.4 Workflow Architecture

1. Long-running business processes must be modeled using workflow instances.
2. Workflow transitions must be state-machine driven and validated.
3. Approval-based processes use workflow approval tasks, not ad-hoc flags.
4. SLA, escalation, dead-letter, and recovery are first-class workflow concerns.

### 1.5 Event-Driven Patterns

1. Domain events represent business facts (e.g., payment received, workflow completed).
2. Events are emitted after successful state change/persistence.
3. Side effects (notifications, async reactions, realtime updates) should subscribe to events.
4. Events must be explicit, serializable, and version-safe.

---

## 2. Backend Rules

### 2.1 DTO Usage

1. Every write endpoint must use explicit DTO classes with validation decorators.
2. Query/path parameters requiring structure or conversion should also use DTOs where possible.
3. DTOs are transport contracts, not persistence models.

### 2.2 Service Boundaries

1. Business logic belongs to services.
2. Services own persistence access and domain invariants.
3. Controllers must not perform business orchestration.

### 2.3 Controller Responsibilities

Controllers are responsible only for:

1. endpoint mapping
2. auth/guard composition
3. request extraction and DTO binding
4. response return shape (if needed)
5. translating missing resources to framework exceptions

Controllers must not:

1. execute multi-step business rules
2. call Prisma directly
3. embed tenant-hardcoded behavior

### 2.4 Prisma Access Rules

1. Prisma access is allowed in services and dedicated infra classes (e.g., `PrismaService`) only.
2. No direct DB calls from controllers, decorators, or UI code.
3. Multi-step data mutation must use transactions when consistency is required.
4. Schema changes require Prisma migration discipline.

### 2.5 Validation Patterns

1. Global validation pipeline remains enabled (`whitelist`, `forbidNonWhitelisted`, `transform`).
2. Inputs must be validated at API boundary before service execution.
3. Service-level invariant checks still required for business correctness.

### 2.6 Error Handling

1. Use Nest exceptions (`NotFoundException`, `ForbiddenException`, etc.) for business/API errors.
2. Preserve global exception filter behavior.
3. Do not leak internal stack traces or secrets in response payloads.
4. Keep error messages actionable but safe.

---

## 3. Frontend Rules

### 3.1 App Router Structure

1. Keep route organization aligned to ERP domains/screens.
2. Route-level concerns should remain in page/layout segments.
3. Shared primitives/components should be reusable and colocated under frontend shared folders.

### 3.2 State Management Expectations

1. Use server state tools for API data synchronization and caching.
2. Use local/client state for UI state only.
3. Do not duplicate backend authorization/business rules as frontend source-of-truth.

### 3.3 API Integration Rules

1. API access goes through centralized client layer(s) in frontend libs.
2. Auth/session behavior must remain consistent with cookie/JWT strategy.
3. Handle `401/403` deterministically and redirect/recover as designed.
4. Tenant context headers must be forwarded when required by backend contract.

### 3.4 Reusable UI Conventions

1. Shared UI elements should be composable and domain-agnostic where possible.
2. Avoid duplicated component logic across modules.
3. Keep presentation separated from API orchestration code.

---

## 4. ERP Domain Structure

### 4.1 Core Domain

- `auth`: authentication/session lifecycle
- `users`: user profile and account management
- `RBAC`: roles, permissions, and data-scope enforcement
- `organizations`: tenant/company context, org-level configuration
- `workflows`: process orchestration, approvals, transitions, SLA

### 4.2 Academic Domain

- `admissions`: application lifecycle and onboarding
- `students`: student identity/profile and lifecycle
- `attendance`: sessions, recording, analytics, corrections
- `exams`: exam scheduling and result lifecycle
- `timetable`: scheduling and classroom allocation

### 4.3 Operational Domain

- `finance`: fees, invoices, payments, ledger and reporting
- `employees`: staff/faculty lifecycle and role-linked operations
- `notifications`: in-app and communication orchestration

Rule: each domain extends existing modules first; no parallel duplicate domains.

---

## 5. Workflow Engine Rules

1. Workflow types and states are controlled vocabulary and must remain explicit.
2. Allowed transitions must be validated before persistence.
3. Approval requirements must be configurable per workflow definition.
4. Rejections require reason capture.
5. Completion transitions must emit completion events.
6. SLA monitoring must be measurable and escalations auditable.
7. Dead-letter items must support safe replay/recovery without data corruption.

---

## 6. Event Bus Conventions

1. Event naming should reflect business facts, not UI actions.
2. Event payloads should contain:
   - entity identity
   - tenant/company context
   - actor identity
   - timestamp
3. Emit events only after successful domain persistence.
4. Event handlers should be idempotent where feasible.
5. Cross-module side effects should prefer event subscriptions over direct coupling when asynchronous behavior is acceptable.

---

## 7. Audit Logging Rules

1. Sensitive domain mutations must produce audit records.
2. Audit entries should include:
   - actor user ID
   - tenant/company ID
   - action
   - entity and entity ID
   - before/after values when applicable
   - timestamp
3. Audit logs are immutable historical records.
4. Reads may be audited for privileged/security-sensitive views when required by policy.

---

## 8. File Storage Rules

1. File handling must go through storage-related services.
2. Upload paths and access patterns must be tenant-safe.
3. Malware scanning and validation must run for untrusted uploads.
4. Metadata linking files to business entities must be persisted and auditable.
5. Never expose raw server filesystem internals in public APIs.

---

## 9. AI Integration Readiness

1. AI/automation features must consume stable service interfaces and DTO contracts.
2. AI-assisted operations must remain tenant-scoped.
3. Any AI-triggered mutation must produce audit logs and, when appropriate, workflow records.
4. AI components must not bypass RBAC, permission checks, or validation.
5. Prompt/tool integrations should be isolated from core domain logic and treated as adapters.

---

## 10. Scalability Rules

1. Preserve modular monolith boundaries to support future service extraction by domain.
2. Keep domain APIs cohesive and independent of UI-specific coupling.
3. Enforce indexed tenant filters for high-cardinality tables.
4. Use async/event workflows for non-blocking side effects.
5. Maintain observability hooks (health, readiness, metrics, request IDs).
6. Design new features with horizontal read/write growth in mind.

---

## 11. Security Architecture

1. Authentication: JWT/session strategy as implemented by auth module.
2. Authorization: RBAC + permission/data-scope enforcement via guards/services.
3. Tenant isolation: every tenant-bound read/write must enforce `companyId`.
4. Input security: strict DTO validation and explicit sanitization where needed.
5. Secrets: no hardcoded secrets; environment-driven configuration only.
6. Logging: do not log credentials, tokens, or sensitive PII.
7. Session hardening and refresh-token lifecycle must remain enforced.

---

## 12. Deployment Readiness

1. Maintain CI checks for install, lint, build, and tests.
2. Keep environment configuration explicit in `.env.example`.
3. Containerization artifacts (`Dockerfile`, compose) must stay aligned with runtime requirements.
4. Support health/readiness probes for deployment platforms.
5. Migration strategy must be deterministic and automated in deployment pipeline.
6. Release process must preserve backward compatibility for active tenants.

---

## Non-Negotiable Engineering Constraints

1. No business logic in controllers.
2. No direct DB calls outside services/infrastructure layers.
3. No hardcoded tenant logic.
4. No duplicate service/module creation for existing domains.
5. AI agents must extend architecture, not rewrite it.

---

## Contract Enforcement

Any pull request or AI-generated change that violates this contract must be considered non-compliant until corrected.

Recommended enforcement:

1. architecture review checklist against this document
2. tenant-isolation test coverage for new endpoints
3. workflow/event/audit verification for process-impacting features
4. automated static checks for layering violations where feasible

