# Education ERP Current Status

Last Updated: 2026-04-05

## 1. Executive Summary

- Core ERP backend and frontend are running and integrated.
- Major campus feature suite has been implemented end-to-end (database, API, UI).
- RBAC hardening has been started and integrated into key modules with runtime permission checks.
- Faculty and student login flows were validated through API after environment and auth fixes.

## 2. Completed Work

### 2.1 Campus+ Feature Expansion (Full Stack)

Implemented with DB models, NestJS service/controller APIs, and frontend page integration:

- Online Feedback
- LMS materials
- Inventory and logs
- Mentoring assignments
- TNP jobs and applications
- Hostel blocks, rooms, allocations
- Certificate requests with OTP flow
- ID card template and generation

Backend module added:

- Campus module with DTOs, service, controller, and module registration in app bootstrap.

Frontend updates:

- New Campus page with operational sections/forms.
- Navigation entry for Campus+.
- ID card preview improvements.

### 2.2 RBAC Core Hardening (Current Phase)

Implemented:

- Permission decorator and runtime permission guard.
- Guard integration on key controllers:
  - Attendance
  - Finance
  - Students enhanced endpoints
  - Campus
- Default role-permission bootstrap in auth service.
- Admin endpoint to bootstrap permissions on demand.

Default role matrix includes:

- ADMIN: Full access
- HOD: Department-level management, no delete by default
- FACULTY: Section/department scoped operational permissions
- STUDENT: Self-service focused permissions
- FINANCE and PARENT baseline permissions included to avoid regressions

### 2.3 Leave Workflow (Campus)

Implemented API layer for:

- Student/faculty leave request creation
- Leave listing with role-aware visibility
- Leave review (approve/reject)

Scope enforcement:

- Admin can review all
- HOD can review departmental leaves
- Faculty can review student leaves within own department

### 2.4 Data Scope Tightening in Student Views

Enhanced student APIs now enforce:

- Faculty department-scoped student visibility
- Student self-only quick stats access

### 2.5 Login and Environment Validation

- Backend connectivity issue was resolved (Prisma client mode correction).
- Verified successful faculty login via employee login ID flow.
- Verified successful student login via email flow.

Validated credentials for current testing:

- Faculty (Nikita Rathod):
  - Login ID: 6419ET00101
  - Password: Faculty@123
- Student:
  - Login ID: student1@globaledu.com
  - Password: Student@123

## 3. Important Clarification

- The expected faculty ID 6419CS00101 does not exist in current data.
- Existing Nikita employee record is mapped to Electronics department and has login ID: 6419ET00101.

## 4. Current Runtime Status

- Frontend available on port 3001.
- Backend available on port 3000.
- Auth API endpoint /api/auth/login is responding successfully.

## 5. Known Risks / Pending Follow-ups

- Add frontend UI for leave request and review to complete leave feature UX.
- Add explicit immutable field protection in student update flows (registration/UUID/PRN constraints).
- Add integration tests for:
  - Permission guard behavior
  - Role hierarchy and scope checks
  - Leave approval path
- Optional UX improvement: show clearer login error states (network vs invalid ID/password).

## 6. Recommended Next Steps

1. Implement leave management UI in frontend Campus section.
2. Lock immutable student identity fields in service-level update logic.
3. Add RBAC and leave integration tests.
4. Run full regression pass across auth, attendance, students, finance, and campus modules.

## 7. Notes

- Temporary test credentials above should be rotated or changed after validation.
- This file is intended as the latest implementation snapshot and handoff reference.

## 8. Student Dashboard (Exact UI/Data/API/Structure)

### 8.1 UI Structure Implemented

- Top section:
  - Welcome heading with student name.
  - Profile avatar (image fallback to icon).
- Main grid (4 cards):
  - Attendance card: percentage with color rules.
  - Fees card: pending amount and fee status.
  - Subjects card: enrolled subjects count.
  - Notifications card: unread count.
- Second section:
  - Recent activity timeline (last 5 events), vertical timeline style.
  - Quick actions: View Attendance, Pay Fees, View Profile.

### 8.2 Data Mapping

- Attendance:
  - Source: `/attendance?studentId=me`
  - Mapping: `attendancePercentage` from API payload.
  - Tone rules:
    - Green: > 75
    - Yellow: 60-75
    - Red: < 60
- Fees:
  - Source: `/finance/fee-demands?studentId=me`
  - Mapping: compute `pendingAmount` and `totalAmount` from returned fee demands.
  - Status derivation: `PAID`, `PARTIAL`, `OVERDUE`.
- Subjects:
  - Source: `/students/me`
  - Mapping: unique subject count from enrollment -> section -> sectionSubjects.
- Notifications + timeline:
  - Source: `/notifications`
  - Mapping: `unreadCount` + recent activity list.

### 8.3 API Usage (Student Dashboard Contract)

- `GET /students/me`
  - Added and enabled for student self-profile only.
- `GET /attendance?studentId=me`
  - Added self-mode branch and student role support.
- `GET /finance/fee-demands?studentId=me`
  - Enabled student role access and own-data mode.
- `GET /notifications`
  - Added current-user notification feed endpoint with unread count and recent activity.

### 8.4 Role Protection

- Frontend dashboard checks authenticated role.
- Only `STUDENT` can stay on student dashboard.
- Non-student users are redirected to default dashboard route.

### 8.5 File Structure Implemented

- `frontend/src/app/students/dashboard/page.tsx`
- `frontend/src/hooks/useStudentData.ts`
- `frontend/src/components/Card.tsx` (added reusable `MetricCard`)
- Backend support updates:
  - `src/modules/students/controllers/students.controller.ts`
  - `src/modules/students/services/students.service.ts`
  - `src/modules/attendance/controllers/attendance.controller.ts`
  - `src/modules/attendance/services/attendance.service.ts`
  - `src/modules/finance/controllers/finance.controller.ts`
  - `src/modules/finance/services/finance.service.ts`
  - `src/modules/notifications/controllers/notifications.controller.ts`
  - `src/modules/notifications/services/notifications.service.ts`
  - `src/common/guards/permission.guard.ts`
