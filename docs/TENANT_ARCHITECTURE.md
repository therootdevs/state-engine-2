# Tenant Architecture Contract

Last updated: May 9, 2026  
Status: Multi-tenant SaaS Extension Contract  
Scope: Extends existing ERP architecture without rewriting current module system

## Purpose

Define the target tenant architecture for evolving the ERP into a true multi-tenant SaaS platform with strict isolation, hierarchical academic structure, and scalable operations.

This document is additive to existing architecture contracts and must preserve current modular backend patterns.

---

## Target Hierarchy

```text
SUPER ADMIN (Platform)
  -> ORGANIZATION / TENANT
      -> CAMPUS
          -> DEPARTMENT
              -> PROGRAM
                  -> SECTION
                      -> USERS / STUDENTS / FACULTY
```

Notes:

1. Current code uses `companyId` as tenant boundary.  
2. `organizationId` in this document maps to current `companyId` until explicit rename/migration is planned.  
3. New hierarchy entities must be introduced incrementally and backward-compatibly.

---

## 1. Super Admin Layer

Super Admin is platform-level authority outside any single tenant domain.

### Responsibilities

1. Platform management (global configs, feature rollouts, maintenance controls)
2. Tenant creation/provisioning
3. Tenant suspension/reactivation
4. Module enable/disable per tenant
5. Platform analytics and health insights
6. Tenant monitoring (usage, incidents, SLA status)

### Rules

1. Super Admin flows must remain isolated from tenant data paths by default.
2. Super Admin actions affecting tenant state must be fully auditable.
3. Tenant data access by Super Admin must be explicit, traceable, and policy-gated.
4. Super Admin capabilities should live in dedicated platform/admin modules, not mixed into regular tenant modules.

---

## 2. Organization/Tenant Structure

Each organization is a logical tenant boundary.

### Tenant Metadata Expectations

1. Unique organization code per tenant
2. Tenant status (`ACTIVE`, `SUSPENDED`, `TRIAL`, `ARCHIVED`)
3. Domain mapping (custom domain/subdomain to tenant)
4. Subscription plan and billing state
5. Tenant settings (timezone, locale, branding, feature toggles)

### Rules

1. Tenant resolution must happen early in request lifecycle.
2. Domain/header/token-based resolution must converge to one canonical tenant context.
3. Plan and module flags must control access to premium/optional modules.
4. Tenant-level settings must be read through scoped services, not hardcoded config.

---

## 3. Academic Hierarchy

Hierarchy under each tenant:

1. Department
2. Program
3. Semester
4. Section
5. Batch

### Design Expectations

1. Departments can exist across one or multiple campuses depending on tenant model.
2. Programs belong to departments and define academic tracks.
3. Semesters belong to programs/session structures.
4. Sections are delivery units for program/semester combinations.
5. Batches represent student cohorts tied to section/program/session timelines.

### Rules

1. All hierarchy entities must include tenant key (`organizationId` / current `companyId`).
2. Campus-aware entities must include `campusId` where applicable.
3. Referential integrity must enforce same-tenant relationships across hierarchy.

---

## 4. Access Scopes

### Scope Matrix

1. Super Admin: platform-wide, cross-tenant control (operational, not default data browsing)
2. Tenant Admin: full access inside one tenant
3. HOD: department-scoped access inside tenant/campus
4. Faculty: section/course/student-scoped operational access
5. Student: self-scoped access

### Enforcement Rules

1. Role checks + data-scope checks are both required.
2. Scope evaluation must happen before service-level mutation.
3. Scope elevation must never be inferred from client input alone.
4. Access scope and tenant scope must both pass for any protected operation.

---

## 5. Tenant Isolation Rules

Critical non-negotiables:

1. `organizationId` (currently `companyId`) must exist on all tenant-owned records.
2. Every query/mutation must be tenant-scoped.
3. No cross-tenant joins without explicit platform/admin path and audit trail.
4. No tenant resolution from untrusted client fields alone.
5. Caching layers must use tenant-aware cache keys.
6. Background jobs/events/workflows must carry tenant context.
7. Exports/reports must be tenant-filtered by default.

---

## 6. Database Design Expectations

### Core Expectations

1. Tenant key on all domain tables (`organizationId` or mapped `companyId`)
2. Compound unique constraints with tenant key where appropriate
3. Tenant key indexes on high-volume tables
4. FK constraints that preserve same-tenant boundaries
5. Soft delete and lifecycle metadata for critical entities

### Migration Strategy

1. Introduce new tenant hierarchy tables additively.
2. Avoid destructive schema rewrites for existing modules.
3. Use phased migrations:
   - schema addition
   - backfill
   - code adoption
   - constraint hardening

---

## 7. Multi-Campus Support

### Model

1. One organization can own multiple campuses.
2. Campus inherits tenant policies and settings with optional campus overrides.
3. Academic and operational entities can be campus-bound.

### Rules

1. Campus must never break tenant boundary.
2. Campus-scoped roles/users must still include tenant context.
3. Cross-campus data access inside one tenant must be role/scope controlled.
4. Reporting must support tenant-level and campus-level aggregation.

---

## 8. SaaS Scaling Rules

1. Keep modular monolith boundaries clear to enable future service extraction.
2. Keep tenant-heavy queries indexed and paginated.
3. Prefer event-driven side effects for non-blocking operations.
4. Keep workflow processing tenant-aware and idempotent.
5. Isolate storage/logging/metrics by tenant dimensions.
6. Prepare for plan-based limits (users, campuses, modules, API volume).

---

## 9. Organization Lifecycle

Standard lifecycle:

1. `PROVISIONING`
2. `ACTIVE`
3. `SUSPENDED`
4. `ARCHIVED`
5. `DELETED` (policy-driven)

### Lifecycle Rules

1. Provisioning creates baseline tenant config, admin user, default roles, and key master data.
2. Suspension blocks login/write operations per policy while preserving data.
3. Reactivation restores service without data drift.
4. Archival locks operations and preserves records for compliance windows.
5. Deletion must follow retention and legal policy; avoid immediate hard delete.

---

## 10. Tenant Onboarding Workflows

Onboarding must be workflow-driven, auditable, and recoverable.

### Recommended Stages

1. Tenant registration request
2. Tenant record creation
3. Plan assignment
4. Domain/subdomain mapping
5. Admin user bootstrap
6. Default modules/roles provisioning
7. Campus/department/program seed setup
8. Verification and go-live

### Workflow Rules

1. Use existing workflow engine patterns for orchestration and approvals.
2. Each step must record actor, timestamp, tenant context, and status.
3. Failures should route to dead-letter/retry-capable paths.
4. Completion emits events for notifications, analytics, and monitoring hooks.

---

## Extension-Without-Rewrite Principles

1. Preserve current module boundaries (`auth`, `users`, `finance`, `students`, etc.).
2. Extend existing data model incrementally from `companyId` toward full organization hierarchy.
3. Add platform/super-admin capabilities as new modules/services, not invasive rewrites.
4. Keep controllers thin, services authoritative, and Prisma access service-bound.
5. Preserve RBAC and workflow/event architecture as core extension mechanisms.

---

## Compliance Checklist for New Features

Any new tenant-related feature is compliant only if:

1. Tenant scope is explicit and enforced
2. Access scope is validated
3. Queries are tenant-filtered
4. Events/workflows include tenant context
5. Auditing is included for privileged actions
6. Changes are additive and backward-compatible with current modules

