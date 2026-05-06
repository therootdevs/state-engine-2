# ERP Frontend Foundation

Frozen on `2026-03-30`

This document is the UI product guardrail for the first frontend milestone. The backend contract lives in [docs/core-api-contract-v1.md](./core-api-contract-v1.md).

## 1. User flows drive the UI

### Admin flow

Login -> Dashboard -> View stats -> Manage students -> View finance

What the admin is trying to do:

- confirm the system is healthy
- spot action items quickly
- move into student operations without digging through menus
- understand fee demand and payment position at a glance

### Faculty flow

Login -> Today’s classes -> Mark attendance -> Submit

What the faculty user is trying to do:

- find the next class fast
- mark attendance in one pass
- avoid losing work or re-marking students

### Student flow

Login -> View attendance -> View performance -> View fees

What the student is trying to do:

- check current standing quickly
- understand attendance risk
- see fee obligations without confusion

## 2. Build only 3 screens first

### Dashboard

Primary user:

- admin

Primary question:

- "What needs my attention right now?"

Must include:

- KPI cards
- alerts or exceptions
- quick navigation to students, attendance, and finance

### Students page

Primary user:

- admin

Primary question:

- "How do I find and manage a student fast?"

Must include:

- searchable list
- create student action
- student detail entry point

Backed by:

- `GET /students`
- `POST /students`

### Attendance page

Primary user:

- faculty

Primary question:

- "How do I mark today’s class attendance with the fewest clicks?"

Must include:

- today’s sessions
- fast mark-present/absent flow
- clear submit state

Backed by:

- `GET /attendance?date=YYYY-MM-DD`
- `POST /attendance`
- `POST /attendance/:id/mark`
- `POST /attendance/:id/mark-bulk`

## 3. Stack decision

Frontend stack for this milestone:

- Next.js with App Router
- Tailwind CSS
- ShadCN UI
- `fetch` or Axios
- Zustand

No extra state libraries, charting systems, or design frameworks should be introduced before these 3 screens feel stable.

## 4. UX rule

Every screen must answer:

`What is the user trying to do right now?`

Not:

`What features do we have?`

Working rule for implementation:

- reduce decisions on busy screens
- keep the main action visible above the fold
- make status obvious
- prefer one strong path over five weak options

## 5. Delivery sequence

1. Freeze API contract
2. Build login and route users by role
3. Build admin dashboard
4. Build students management page
5. Build faculty attendance page
6. Expand into finance, performance, and student self-service only after those feel smooth
