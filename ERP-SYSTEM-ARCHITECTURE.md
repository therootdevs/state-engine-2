# ERP System Architecture - Complete Implementation Plan

**Version**: 1.0  
**Date**: April 4, 2026  
**Status**: Architecture Phase - Ready for Implementation

---

## 🎯 SYSTEM OVERVIEW

### Core Principles

1. **Real-time Sync**: WebSocket-based live data updates across all modules
2. **Workflow Engine**: State machine-based process management
3. **Multi-module Integration**: Seamless data flow across academics, finance, attendance, exams
4. **Role-based Access Control**: Different dashboards per user type
5. **Audit Trail**: All transactions immutable and tracked

---

## 📊 ARCHITECTURE LAYERS

### 1. **Backend Infrastructure** (NestJS)

#### Real-time Communication

```
┌─────────────┐
│  Socket.io  │  ← Events & subscriptions
│  Gateway    │
└─────────────┘
       ↓
┌─────────────────────────────────────────┐
│         Event Emitters                  │
├─────────────────────────────────────────┤
│ • StudentEnrollmentEvents              │
│ • AttendanceEvents                     │
│ • FinanceEvents                        │
│ • ExamEvents                           │
│ • NotificationEvents                   │
└─────────────────────────────────────────┘
```

#### New Backend Files to Create

- `src/gateways/socket.gateway.ts` - WebSocket gateway
- `src/events/student.events.ts` - Student event definitions
- `src/events/finance.events.ts` - Finance event definitions
- `src/events/attendance.events.ts` - Attendance event definitions
- `src/workflows/workflow.engine.ts` - Workflow state management
- `src/workflows/enrollment.workflow.ts` - Student enrollment workflow
- `src/workflows/payment.workflow.ts` - Payment approval workflow
- `src/workflows/exam.workflow.ts` - Exam workflow

### 2. **Frontend Data Layer** (Next.js + React Query)

#### State Management Structure

```
store/
├── auth.ts                 ← User authentication (Zustand)
├── realtime.ts             ← WebSocket connection (Zustand)
├── notifications.ts        ← Notification queue (Zustand)
├── workflows.ts            ← Workflow state (Zustand)
└── queryClient.ts          ← React Query config
```

#### React Query Hooks Structure

```
hooks/
├── useApi.ts               ← Base API hook (existing)
├── useAuth.ts              ← Authentication (existing)
├── api/
│   ├── useStudents.ts      ← Student queries
│   ├── useFinance.ts       ← Finance queries
│   ├── useAttendance.ts    ← Attendance queries
│   ├── useAcademics.ts     ← Academics queries
│   ├── useExams.ts         ← Exam queries
│   └── useWorkflows.ts     ← Workflow queries
├── socket/
│   ├── useRealtimeStudents.ts
│   ├── useRealtimeAttendance.ts
│   ├── useRealtimeFinance.ts
│   └── useRealtimeNotifications.ts
└── workflows/
    ├── useEnrollmentWorkflow.ts
    ├── usePaymentWorkflow.ts
    └── useExamWorkflow.ts
```

---

## 🔌 ENDPOINT MAPPING

### Academic Module

```
GET     /api/academics/branches              ← Branches list
GET     /api/academics/branches/:id          ← Branch details with sections
GET     /api/academics/departments           ← Departments list
GET     /api/academics/departments/:id       ← Department with sections
GET     /api/academics/sections/:id          ← Section with students
POST    /api/academics/enrollments           ← Enroll student
GET     /api/academics/enrollments/:studentId
```

### Student Module

```
GET     /api/students                        ← All students (paginated)
GET     /api/students/:id                    ← Student profile + relations
POST    /api/students                        ← Create student
PUT     /api/students/:id                    ← Update student
POST    /api/students/:id/enroll             ← Enroll in section
GET     /api/students/:id/transcript         ← Academic transcript
```

### Attendance Module

```
GET     /api/attendance/timetable/:sectionId ← Weekly schedule
GET     /api/attendance/sessions             ← Active sessions
POST    /api/attendance/sessions             ← Create session
POST    /api/attendance/sessions/:id/records ← Record attendance
GET     /api/attendance/reports/:studentId   ← Student attendance report
GET     /api/attendance/reports/batch/:sectionId ← Batch report
```

### Finance Module

```
GET     /api/finance/fee-demands/:studentId  ← Student fees due
POST    /api/finance/fee-payments            ← Record payment
GET     /api/finance/ledger/:studentId       ← Student ledger
GET     /api/finance/reports/balance         ← Company balance
GET     /api/finance/reports/collections     ← Collection report
PUT     /api/finance/fee-demands/:id         ← Update fee status
POST    /api/finance/fee-demands/:id/approve ← Approve fee demand
```

### Exam Module

```
GET     /api/exams/schedules/:sectionId      ← Exam schedule
POST    /api/exams/schedules                 ← Create exam
GET     /api/exams/results/:studentId        ← Student results
POST    /api/exams/results                   ← Record result
GET     /api/exams/reports/performance       ← Performance report
```

### Timetable Module

```
GET     /api/timetable/:sectionId            ← Section timetable
POST    /api/timetable                       ← Create timetable
GET     /api/timetable/slots/:id             ← Timetable slots
PUT     /api/timetable/:id                   ← Update timetable
```

### Notifications

```
GET     /api/notifications                   ← User notifications
POST    /api/notifications/:id/read          ← Mark read
ws      /socket.io                           ← WebSocket connection
```

---

## ⚙️ WORKFLOW ENGINE ARCHITECTURE

### Workflow State Machine Pattern

```
┌─────────────┐
│   Initial   │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│  Pending    │ ← Waiting for action
└──────┬──────┘
       │
       ├──────────► Approved ──────────┐
       │                               ▼
       ├──────────► Rejected ──────────┤
       │                               ▼
       └──────────► Processing → Completed
```

### Workflow Types

#### 1. Student Enrollment Workflow

- **Triggers**: POST /students/enroll
- **States**: PENDING → APPROVED → ENROLLED → COMPLETED
- **Approvers**: HOD, ADMIN
- **Actions**:
  - Create enrollment record
  - Update section capacity
  - Send notifications
  - Update dashboard

#### 2. Payment Approval Workflow

- **Triggers**: POST /finance/fee-payments
- **States**: SUBMITTED → VERIFIED → APPROVED → COMPLETED
- **Validators**: FINANCE_OFFICER, ADMIN
- **Actions**:
  - Validate payment amount
  - Update ledger
  - Generate receipt
  - Send confirmation

#### 3. Exam Scheduling Workflow

- **Triggers**: POST /exams/schedules
- **States**: DRAFT → SCHEDULED → ONGOING → COMPLETED
- **Roles**: ADMIN, HOD
- **Actions**:
  - Create schedule
  - Allocate invigilators
  - Create result sheets
  - Lock for grading

#### 4. Attendance Workflow

- **Triggers**: POST /attendance/sessions
- **States**: PENDING → ACTIVE → LOCKED → COMPLETED
- **Roles**: FACULTY, HOD
- **Actions**:
  - Create attendance session
  - Record attendance
  - Generate report
  - Update grade

---

## 📡 REAL-TIME COMMUNICATION

### WebSocket Events

#### Student Events

```typescript
// Emitted when student enrolled
'student:enrolled' → {
  studentId, sectionId, enrollmentId,
  timestamp, updatedBy
}

// Emitted when student data updated
'student:updated' → {
  studentId, changes, updatedAt
}

// Emitted for batch operations
'students:batch-processed' → {
  count, operation, status, timestamp
}
```

#### Attendance Events

```typescript
// Real-time attendance recording
'attendance:recorded' → {
  sessionId, studentId, status,
  recordedBy, timestamp
}

// Session status change
'attendance:session-changed' → {
  sessionId, status, sectionId
}

// Batch report ready
'attendance:report-ready' → {
  reportId, sectionId, url
}
```

#### Finance Events

```typescript
// Payment received
'finance:payment-received' → {
  paymentId, studentId, amount,
  balanceAfter, timestamp
}

// Fee demand created
'finance:fee-demanded' → {
  demandId, studentId, amount,
  dueDate, status
}

// Balance updated
'finance:balance-updated' → {
  studentId, oldBalance, newBalance,
  reason, timestamp
}
```

#### Workflow Events

```typescript
// Workflow state changed
'workflow:state-changed' → {
  workflowId, workflowType,
  previousState, newState, timestamp
}

// Awaiting approval
'workflow:awaiting-approval' → {
  workflowId, approvers, deadline
}

// Completed
'workflow:completed' → {
  workflowId, result, completedAt
}
```

---

## 🎨 FRONTEND UI STRUCTURE

### Dashboard Layouts (Role-based)

#### Admin Dashboard

```
┌──────────────────────────────────────────┐
│  System Health | Quick Actions | Alerts  │
├──────────────────────────────────────────┤
│  Students: 1,245  │  Enrollment: 15     │
│  Revenue: ₹45L    │  Attendance: 92%    │
├──────────────────────────────────────────┤
│  Pending Approvals (3)                   │
│  • Fee Demand Approval x2                │
│  • Enrollment Request x1                 │
├──────────────────────────────────────────┤
│  Activity Feed (Real-time)               │
│  → Student John enrolled in 10-A         │
│  → Payment of ₹5000 received from Raj    │
│  → Exam scheduled for Math               │
└──────────────────────────────────────────┘
```

#### HOD Dashboard

```
┌──────────────────────────────────────────┐
│  Department Overview | My Sections       │
├──────────────────────────────────────────┤
│  Students: 320  │  Sections: 12         │
│  Attendance: 89% │  Exams: 4 Active    │
├──────────────────────────────────────────┤
│  Today's Timetable  │  Attendance Today │
│  9 AM - English     │  Present: 18/20  │
│  11 AM - Math       │  Absent: 2       │
├──────────────────────────────────────────┤
│  Pending Actions                         │
│  • Approve Exam Results (5)              │
│  • Review Attendance (2)                 │
└──────────────────────────────────────────┘
```

#### Student Dashboard

```
┌──────────────────────────────────────────┐
│  My Profile | My Courses | Messages      │
├──────────────────────────────────────────┤
│  Attendance: 92%  │  GPA: 7.8           │
│  Fees Due: ₹2000  │  Exams: 3           │
├──────────────────────────────────────────┤
│  Today's Schedule                        │
│  9 AM  - English (Room 101)    LIVE     │
│  11 AM - Math (Room 202)                │
│  1 PM  - Science (Room 303)             │
├──────────────────────────────────────────┤
│  Notifications                           │
│  📢 Exam scheduled for Math             │
│  💰 Fee payment due in 5 days           │
│  ✓ Attendance marked (Present)          │
└──────────────────────────────────────────┘
```

### Page Structure

```
frontend/src/app/
├── dashboard/
│   ├── admin/        ← Admin-only dashboard
│   ├── hod/          ← HOD dashboard
│   ├── student/      ← Student dashboard
│   └── page.tsx      ← Role-based redirect
├── academics/
│   ├── branches/
│   ├── sections/
│   ├── enrollments/  ← NEW - Workflow page
│   └── page.tsx
├── attendance/
│   ├── sessions/
│   ├── records/      ← NEW - Live recording
│   ├── reports/
│   └── page.tsx
├── finance/
│   ├── fees/
│   ├── payments/     ← NEW - Payment processing
│   ├── ledgers/
│   └── page.tsx
├── exams/
│   ├── schedules/
│   ├── results/      ← NEW - Result entry
│   └── page.tsx
└── workflows/        ← NEW - Workflow dashboard
    ├── enrollment/
    ├── payments/
    └── page.tsx
```

---

## 🔐 DATABASE SCHEMA UPDATES

### New Tables (Workflow-related)

```sql
-- Workflow instances
CREATE TABLE WorkflowInstance (
  id UUID PRIMARY KEY,
  workflowType VARCHAR,        -- ENROLLMENT, PAYMENT, EXAM
  status VARCHAR,              -- PENDING, APPROVED, REJECTED
  initiatedBy UUID,
  approvedBy UUID,
  data JSONB,                  -- Workflow-specific data
  createdAt TIMESTAMP,
  completedAt TIMESTAMP
);

-- Workflow transitions (audit trail)
CREATE TABLE WorkflowTransition (
  id UUID PRIMARY KEY,
  workflowId UUID REFERENCES WorkflowInstance,
  fromStatus VARCHAR,
  toStatus VARCHAR,
  reason TEXT,
  performedBy UUID,
  timestamp TIMESTAMP
);

-- Real-time event log
CREATE TABLE EventLog (
  id UUID PRIMARY KEY,
  eventType VARCHAR,          -- student:enrolled, payment:received, etc
  entityType VARCHAR,         -- Student, Payment, etc
  entityId UUID,
  data JSONB,
  timestamp TIMESTAMP
);
```

---

## 📋 IMPLEMENTATION CHECKLIST

### Phase 1: Backend Infrastructure

- [ ] Install Socket.io & dependencies
- [ ] Create WebSocket gateway
- [ ] Implement event emitters
- [ ] Add workflow engine
- [ ] Create workflow types (enrollment, payment, exam, attendance)
- [ ] Update database schema for workflows & events

### Phase 2: Frontend Infrastructure

- [ ] Install React Query & Socket.io client
- [ ] Create React Query client config
- [ ] Set up Zustand stores
- [ ] Create WebSocket hook
- [ ] Implement real-time connection management

### Phase 3: API Client Layer

- [ ] Create axios interceptors
- [ ] Build React Query hooks for all endpoints
- [ ] Implement error handling & retry logic
- [ ] Add optimistic updates

### Phase 4: Workflow Implementation

- [ ] Build workflow engine UI components
- [ ] Implement enrollment workflow flow
- [ ] Implement payment workflow flow
- [ ] Implement exam workflow flow
- [ ] Add workflow state visualization

### Phase 5: Dashboard Implementation

- [ ] Build admin dashboard with metrics
- [ ] Build HOD dashboard with department overview
- [ ] Build student dashboard with personal info
- [ ] Add real-time updates to all dashboards
- [ ] Implement activity feed

### Phase 6: Module Implementation

- [ ] Academic module pages (branches, sections, enrollments)
- [ ] Attendance module pages (sessions, recording, reports)
- [ ] Finance module pages (fees, payments, ledgers)
- [ ] Exam module pages (schedules, results)
- [ ] Timetable pages

### Phase 7: Real-time Features

- [ ] Implement live notifications
- [ ] Add real-time attendance tracking
- [ ] Implement live balance updates
- [ ] Add activity stream
- [ ] Implement presence indicators

### Phase 8: Testing & Optimization

- [ ] End-to-end workflow tests
- [ ] Real-time sync tests
- [ ] Performance optimization
- [ ] Security audit
- [ ] Production deployment

---

## 📦 DEPENDENCIES TO ADD

### Backend

```bash
npm install @nestjs/websockets @nestjs/socket.io socket.io socket.io-client
npm install @nestjs/event-emitter events
npm install class-validator class-transformer
```

### Frontend

```bash
npm install @tanstack/react-query @tanstack/react-query-devtools
npm install zustand
npm install socket.io-client
npm install immer
npm install lucide-react  # Already installed
```

---

## 🚀 NEXT STEPS

1. **Start**: Backend Socket.io setup & event infrastructure
2. **Then**: Frontend React Query & WebSocket integration
3. **Then**: API client layer with hooks
4. **Then**: Dashboard implementation
5. **Finally**: All module pages with real-time updates

**Estimated Timeline**: 2-3 days for complete implementation

---

## 📞 SUPPORT

All workflow diagrams and endpoint documentation included in this specification.
Ready to implement - awaiting confirmation to proceed.
