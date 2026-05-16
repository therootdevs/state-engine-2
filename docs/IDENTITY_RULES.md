# Identity Rules Contract

Last updated: May 9, 2026  
Status: Single Source of Truth for ERP Identity Standards  
Scope: All modules that generate, store, expose, or consume identities

## Purpose

Define enterprise-grade identity generation and governance standards across the ERP platform.

This contract ensures all IDs are:

1. deterministic where needed
2. collision-safe
3. human-auditable
4. machine-indexable
5. scalable across tenants, campuses, departments, and academic years

---

## Identity Domains Covered

1. Organization codes
2. Department codes
3. Section codes
4. Student registration numbers
5. Roll numbers
6. ERP login IDs
7. Invoice IDs
8. Receipt IDs
9. Employee IDs

Examples (reference formats):

- Organization: `NCER -> 6419`
- Admin login: `ADMIN-6419-001`
- Faculty login: `FAC-6419-CSE-001`
- Student login: `STU-6419-CSE-A-001`
- Registration no: `266419CSE00101`

---

## 1. Centralized Identity Generator Service

### Rule

All identity generation must be centralized in a dedicated Identity Generator Service (domain service), not scattered across module controllers/services.

### Responsibilities

1. format resolution
2. sequence allocation
3. collision handling
4. tenant-scoped uniqueness enforcement
5. audit metadata emission
6. dry-run validation for admin tools

### Design Expectations

1. Service should expose typed APIs per identity type (e.g., `generateStudentRegistration`, `generateInvoiceId`).
2. Service should support idempotent generation in transactional workflows.
3. Service must be reusable by admissions, students, users, HR, and finance modules.

---

## 2. Collision Prevention

### Required Controls

1. DB-backed sequence or counter table per identity type and scope.
2. Unique constraints/indexes at DB level as final safety layer.
3. Transactional increment + write for generated identities.
4. Retry strategy on unique violation collisions.

### Scope Key

Identity uniqueness must include appropriate scope dimensions:

1. `organizationId` (current `companyId` mapping)
2. optional `campusId`
3. optional `departmentId`
4. optional `academicYear`
5. `identityType`

---

## 3. Configurable Identity Formats

### Rule

Identity formats must be configurable at tenant/organization level with sane defaults.

### Configuration Model

Per organization:

1. prefix tokens (`ADMIN`, `FAC`, `STU`, `INV`, `RCPT`, etc.)
2. separator style (`-`, none)
3. sequence padding length
4. academic year token style (`26`, `2026`, `2026-27`)
5. department token source (`CSE`, `ECE`, etc.)

### Safety

1. Format changes must be versioned.
2. Existing IDs must remain immutable.
3. New format applies prospectively only.

---

## 4. Academic Year Mapping

### Standards

1. Academic year token must map to a canonical academic session record.
2. Token derivation must be deterministic (example: `2026-27 -> 26`).
3. Registration and roll-number generation must include academic-year context when required.

### Rule

Never infer year token from client input alone; resolve from active academic session/service.

---

## 5. Department Code Mapping

### Standards

1. Department code source of truth is department master data.
2. Codes must be uppercase, normalized, and unique per organization.
3. Historical code changes must not retroactively mutate issued IDs.

### Rule

When department code changes, new IDs use new code, old IDs remain unchanged.

---

## 6. Roll Number Generation

### Expectations

1. Roll numbers are section/batch scoped.
2. Sequence restarts must follow explicit policy:
   - per section per academic year, or
   - per program/batch per academic year
3. No gaps requirement is optional; uniqueness is mandatory.

### Recommended Pattern

`<section-scope>-<padded-sequence>` (internal logic), while display may remain numeric.

---

## 7. Registration Number Standards

### Required Properties

1. Unique per student lifecycle record (organization-scoped minimum).
2. Human-readable composition including tenant + department + sequence + academic context.
3. Stable immutable value once assigned.

### Example Composition

`<YY><ORGCODE><DEPT><SEQ><CHECK/VARIANT>`

Example: `266419CSE00101`

### Rule

Registration number generation must run only once for a finalized admission/enrollment stage unless an explicit correction workflow exists.

---

## 8. Login Username Conventions

### Role-wise Conventions (recommended)

1. Admin: `ADMIN-<ORG>-<SEQ>`
2. Faculty: `FAC-<ORG>-<DEPT>-<SEQ>`
3. Student: `STU-<ORG>-<DEPT>-<SECTION>-<SEQ>`
4. Employee non-faculty: `EMP-<ORG>-<DEPT>-<SEQ>`

### Rules

1. Login ID and email may both be supported; login ID uniqueness must be organization-scoped.
2. Case normalization policy must be enforced (store normalized canonical form).
3. Login IDs must be immutable by default after issuance; change via controlled admin workflow only.

---

## 9. Password Onboarding Flow

### Flow Requirements

1. Identity generation and account creation are separate concerns but linked in one onboarding transaction.
2. Initial credential strategy:
   - temporary password or invite token
   - mandatory first-login reset for privileged roles
3. Passwords are never derived from predictable identity tokens alone in production.

### Security Rules

1. Hash all passwords (bcrypt/approved algorithm).
2. Never log plaintext temporary passwords.
3. Expire temporary credentials by policy.

---

## 10. Human-Readable vs Machine-Readable IDs

### Rule

Every core entity must have:

1. machine ID: UUID (primary key, immutable)
2. business ID: human-readable generated identity (role/domain specific)

### Guidance

1. Internal relationships use UUID FK.
2. Human-readable IDs are for UI, documents, communication, and manual reconciliation.
3. Business IDs must not replace PK/FK relationships.

---

## 11. ID Indexing Strategy

### Required Indexes

1. Unique index on UUID PK.
2. Unique/composite index on generated business IDs with tenant scope.
3. Search indexes for common lookup fields (login ID, registration number, invoice ID, receipt ID, employee ID).

### Example Composite Indexes

1. `(organizationId, employeeLoginId)`
2. `(organizationId, registrationNo)`
3. `(organizationId, invoiceId)`
4. `(organizationId, receiptId)`

---

## 12. Cross-Module Identity Mapping

### Rule

Identity artifacts must map cleanly across modules through canonical references.

### Mapping Expectations

1. `User` <-> `StudentProfile` (student login ID + registration no)
2. `User` <-> `EmployeeProfile` (employee login ID + employee ID)
3. `StudentProfile` <-> Finance ledgers/invoices/receipts
4. Workflow instances/events carry both UUID references and relevant business IDs when useful

### Principle

Use UUID for integrity, business IDs for human workflow traceability.

---

## 13. Finance Identity References

### Standards

1. Invoice IDs must be unique at minimum per organization (optionally per FY + org).
2. Receipt IDs must be unique and sequentially auditable by policy.
3. Credit note/adjustment IDs should follow same generator conventions.

### Suggested Patterns

1. Invoice: `INV-<ORG>-<FY>-<SEQ>`
2. Receipt: `RCPT-<ORG>-<FY>-<SEQ>`

### Rules

1. Once issued in financial records, IDs are immutable.
2. Voided/cancelled financial IDs remain reserved and traceable.

---

## 14. Audit Traceability

Identity operations must be audit logged.

### Required Audit Fields

1. actor user ID
2. organization ID
3. identity type
4. generated value
5. target entity UUID
6. generation context (workflow/action)
7. timestamp

### Auditable Events

1. identity generated
2. identity reservation failed
3. identity format configuration changed
4. identity correction/reassignment (if allowed by policy)

---

## 15. Future Scalability

### Design Principles

1. Keep generator service stateless with DB-backed counters/sequence state.
2. Support high concurrency with transactional locking/sequence primitives.
3. Support tenant-specific format versioning.
4. Support multi-campus and multi-program expansions without pattern rewrite.
5. Support migration to distributed generation strategy if modular monolith is split later.

### Evolution Path

1. Phase 1: central service + DB constraints + tenant-scoped formats
2. Phase 2: tenant-configurable policies + admin tools
3. Phase 3: high-throughput optimizations + event-sourced identity logs

---

## Implementation Contract (Non-Negotiable)

1. No module may generate identities ad-hoc after this contract is adopted.
2. All generated IDs must pass through centralized identity generation APIs.
3. All identity queries must be tenant-scoped.
4. All identity formats must be configuration-driven or default-policy-driven, never hardcoded in controllers.
5. Existing issued IDs remain backward-compatible and immutable.

