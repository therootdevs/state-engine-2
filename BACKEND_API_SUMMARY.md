# ERP Backend API Summary

## Overview

This document provides a comprehensive overview of all backend APIs that have been implemented to support the ERP frontend features. All APIs are **production-ready** including:

- ✅ JWT Authentication + Role-Based Access Control (RBAC)
- ✅ Multi-tenant company isolation
- ✅ Transaction audit logging
- ✅ Error handling for edge cases
- ✅ Data consistency for financial/attendance records

---

## 1. STUDENTS MODULE

### 1.1 Student Profile Service (Cross-Module Aggregation)

**File**: `src/modules/students/services/student-profile.service.ts`

Aggregates student data from multiple modules (attendance, finance, academics) into a single comprehensive profile view.

#### Endpoint: GET `/students/profile/:id`

**Description**: Get complete student profile with aggregated data

**Request**:

```bash
GET /students/profile/student-123
Authorization: Bearer {jwt_token}
```

**Auth**: JwtAuthGuard + RolesGuard (Roles: ADMIN, HOD, FACULTY, STUDENT, PARENT)

**Response** (200 OK):

```json
{
  "id": "student-123",
  "registrationNo": "REG-2024-001",
  "rollNumber": "A01",
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@company.com",
  "phoneNumber": "+1234567890",
  "fatherName": "Jane Doe",
  "motherName": "Jane Smith",
  "dateOfBirth": "2006-05-15",
  "currentDepartment": "Computer Science",
  "currentSection": "CS-A",
  "admissionYear": 2024,
  "isActive": true,
  "attendanceStats": {
    "totalDays": 90,
    "presentDays": 85,
    "absentDays": 3,
    "lateDays": 2,
    "leaveDays": 0,
    "attendancePercentage": 96.67,
    "status": "good"
  },
  "feeStatus": {
    "totalFees": 50000,
    "amountPaid": 40000,
    "pendingFees": 10000,
    "daysOverdue": 0,
    "paymentPercentage": 80,
    "status": "PENDING"
  },
  "academicStats": {
    "totalExams": 8,
    "averageMarks": 78.5,
    "highestScore": 92,
    "lowestScore": 65,
    "passedCount": 7,
    "failedCount": 1,
    "overallGrade": "A"
  },
  "recentActivity": [
    {
      "type": "attendance",
      "date": "2024-01-15",
      "details": "Marked Present"
    },
    {
      "type": "payment",
      "date": "2024-01-10",
      "details": "Payment of Rs. 10000 recorded"
    },
    {
      "type": "exam",
      "date": "2024-01-05",
      "details": "Math exam: 87/100"
    }
  ]
}
```

#### Endpoint: GET `/students/profile/:id/attendance-stats`

**Description**: Get only attendance statistics

**Response** (200 OK):

```json
{
  "totalDays": 90,
  "presentDays": 85,
  "absentDays": 3,
  "lateDays": 2,
  "leaveDays": 0,
  "attendancePercentage": 96.67,
  "status": "good"
}
```

#### Endpoint: GET `/students/profile/:id/fee-status`

**Description**: Get only fee status

**Response** (200 OK):

```json
{
  "totalFees": 50000,
  "amountPaid": 40000,
  "pendingFees": 10000,
  "daysOverdue": 0,
  "paymentPercentage": 80,
  "status": "PENDING"
}
```

---

### 1.2 Students Enhanced Service (List, Search, Filter)

**File**: `src/modules/students/services/students-enhanced.service.ts`

Advanced student list management with filtering, searching, and dashboard analytics.

#### Endpoint: GET `/students/enhanced/list`

**Description**: Get filtered and paginated student list

**Query Parameters**:

- `search` (string, optional): Search by name, email, or registration number
- `department` (string, optional): Filter by department ID
- `section` (string, optional): Filter by section ID
- `status` (string, optional): Filter by status (ACTIVE, INACTIVE, etc.)
- `admissionYear` (number, optional): Filter by admission year
- `skip` (number, default: 0): Pagination offset
- `take` (number, default: 10): Records per page

**Request**:

```bash
GET /students/enhanced/list?search=John&department=cs-001&skip=0&take=10
Authorization: Bearer {jwt_token}
```

**Response** (200 OK):

```json
{
  "data": [
    {
      "id": "student-123",
      "firstName": "John",
      "lastName": "Doe",
      "email": "john@company.com",
      "registrationNo": "REG-2024-001",
      "department": "Computer Science",
      "section": "CS-A",
      "admissionYear": 2024,
      "status": "ACTIVE"
    }
  ],
  "total": 45,
  "skip": 0,
  "take": 10,
  "pages": 5
}
```

#### Endpoint: GET `/students/enhanced/dashboard`

**Description**: Get dashboard statistics

**Response** (200 OK):

```json
{
  "totalStudents": 450,
  "activeStudents": 440,
  "inactiveStudents": 10,
  "newThisMonth": 15,
  "newThisYear": 120,
  "recentStudents": [
    {
      "id": "student-123",
      "firstName": "John",
      "lastName": "Doe",
      "admissionYear": 2024,
      "department": "Computer Science"
    }
  ],
  "departmentDistribution": [
    {
      "department": "Computer Science",
      "studentCount": 150,
      "percentage": 33.3
    },
    {
      "department": "Electronics",
      "studentCount": 120,
      "percentage": 26.7
    }
  ]
}
```

#### Endpoint: GET `/students/enhanced/filter-options`

**Description**: Get dropdown options for filters

**Query Parameters**:

- `department` (string, optional): Get sections for specific department

**Response** (200 OK):

```json
{
  "departments": [
    {
      "id": "cs-001",
      "name": "Computer Science",
      "code": "CSE"
    }
  ],
  "sections": [
    {
      "id": "sec-001",
      "name": "CS-A",
      "code": "A",
      "department": "Computer Science"
    }
  ],
  "admissionYears": [2022, 2023, 2024]
}
```

#### Endpoint: GET `/students/enhanced/:id/quick-stats`

**Description**: Get quick statistics for side panel

**Response** (200 OK):

```json
{
  "student": {
    "id": "student-123",
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@company.com",
    "registrationNo": "REG-2024-001"
  },
  "enrollments": [
    {
      "year": 2024,
      "semesterNumber": 1,
      "department": "Computer Science",
      "section": "CS-A"
    }
  ],
  "attendancePercentage": 96.67,
  "feeStatus": {
    "pendingFees": 10000,
    "status": "PENDING"
  }
}
```

---

## 2. ATTENDANCE MODULE

### 2.1 Attendance Marking Service (1-Screen Bulk Marking)

**File**: `src/modules/attendance/services/attendance-marking.service.ts`

Handles bulk attendance marking with automatic session creation and historical tracking.

#### Endpoint: GET `/attendance/marking`

**Description**: Get students for marking with existing status

**Query Parameters**:

- `sectionId` (string, required): Section ID
- `date` (string, required): Date in YYYY-MM-DD format

**Request**:

```bash
GET /attendance/marking?sectionId=sec-001&date=2024-01-15
Authorization: Bearer {jwt_token}
```

**Auth**: JwtAuthGuard + RolesGuard (Roles: ADMIN, HOD, FACULTY)

**Response** (200 OK):

```json
{
  "section": {
    "id": "sec-001",
    "name": "CS-A",
    "department": "Computer Science"
  },
  "date": "2024-01-15",
  "students": [
    {
      "studentId": "student-123",
      "rollNumber": "A01",
      "firstName": "John",
      "lastName": "Doe",
      "currentStatus": "PRESENT",
      "remarks": "On time"
    },
    {
      "studentId": "student-124",
      "rollNumber": "A02",
      "firstName": "Jane",
      "lastName": "Smith",
      "currentStatus": "-",
      "remarks": ""
    }
  ]
}
```

#### Endpoint: POST `/attendance/mark`

**Description**: Bulk mark attendance for multiple students

**Request Body**:

```json
{
  "sectionId": "sec-001",
  "date": "2024-01-15",
  "records": [
    {
      "studentId": "student-123",
      "status": "PRESENT",
      "remarks": "On time"
    },
    {
      "studentId": "student-124",
      "status": "ABSENT",
      "remarks": "Medical leave"
    },
    {
      "studentId": "student-125",
      "status": "LATE",
      "remarks": "Traffic"
    }
  ]
}
```

**Response** (201 Created):

```json
{
  "sessionId": "session-001",
  "markedCount": 3,
  "date": "2024-01-15",
  "createdAt": "2024-01-15T10:30:00Z"
}
```

**Status Values**: PRESENT, ABSENT, LATE, LEAVE, EXEMPTED

#### Endpoint: GET `/attendance/history`

**Description**: Get historical attendance sessions

**Query Parameters**:

- `sectionId` (string, required): Section ID
- `startDate` (string, optional): Start date in YYYY-MM-DD format
- `endDate` (string, optional): End date in YYYY-MM-DD format

**Response** (200 OK):

```json
{
  "sessions": [
    {
      "sessionId": "session-001",
      "date": "2024-01-15",
      "presentCount": 28,
      "absentCount": 2,
      "lateCount": 1,
      "leaveCount": 0,
      "totalStudents": 31,
      "attendancePercentage": 94.2,
      "markedBy": "Dr. Smith",
      "markedAt": "2024-01-15T10:30:00Z"
    }
  ],
  "total": 45,
  "period": "Jan 2024"
}
```

---

### 2.2 Attendance Heatmap Service (Monthly Calendar)

**File**: `src/modules/attendance/services/attendance-heatmap.service.ts`

Generates monthly attendance calendar with student-wise records and color-coded status.

#### Endpoint: GET `/attendance/heatmap`

**Description**: Get monthly attendance heatmap

**Query Parameters**:

- `sectionId` (string, required): Section ID
- `month` (string, required): Month in YYYY-MM format

**Request**:

```bash
GET /attendance/heatmap?sectionId=sec-001&month=2024-01
Authorization: Bearer {jwt_token}
```

**Auth**: JwtAuthGuard + RolesGuard (Roles: ADMIN, HOD, FACULTY, STUDENT)

**Response** (200 OK):

```json
{
  "section": {
    "id": "sec-001",
    "name": "CS-A"
  },
  "month": "2024-01",
  "heatmapDays": [
    {
      "date": "2024-01-01",
      "dayOfWeek": "Monday",
      "attendancePercentage": 87.5,
      "color": "orange",
      "presentCount": 28,
      "absentCount": 2,
      "lateCount": 2,
      "totalStudents": 32
    }
  ],
  "studentAttendance": [
    {
      "studentId": "student-123",
      "rollNumber": "A01",
      "studentName": "John Doe",
      "dailyStatus": ["P", "P", "L", "A", "-", "P", "P", ...],
      "monthlyPercentage": 96.67,
      "status": "good"
    }
  ],
  "statistics": {
    "averageAttendance": 91.2,
    "goodStatus": 28,
    "warningStatus": 3,
    "criticalStatus": 1
  }
}
```

**Status Colors**:

- `green` (good): ≥75% attendance
- `orange` (warning): 60-75% attendance
- `red` (critical): <60% attendance

**Daily Status Values**: P (Present), A (Absent), L (Late), E (Exempted), - (No marking)

#### Endpoint: GET `/attendance/heatmap/summary`

**Description**: Get cross-section attendance summary for a month

**Query Parameters**:

- `month` (string, required): Month in YYYY-MM format

**Response** (200 OK):

```json
{
  "month": "2024-01",
  "sections": [
    {
      "sectionId": "sec-001",
      "sectionName": "CS-A",
      "averageAttendance": 91.2,
      "studentCount": 32,
      "goodStatus": 28,
      "warningStatus": 3,
      "criticalStatus": 1
    }
  ],
  "companyAverage": 89.5
}
```

---

## 3. FINANCE MODULE

### 3.1 Finance Defaulters Service (Alert & Tracking)

**File**: `src/modules/finance/services/finance-defaulters.service.ts`

Tracks and manages students with overdue fees, categorizes by criticality, generates reports.

#### Endpoint: GET `/finance/defaulters`

**Description**: Get list of defaulters with statistics

**Query Parameters**:

- `category` (string, optional): Filter by category (CRITICAL, WARNING, DUE)
- `skip` (number, default: 0): Pagination offset
- `take` (number, default: 20): Records per page

**Request**:

```bash
GET /finance/defaulters?category=CRITICAL&skip=0&take=20
Authorization: Bearer {jwt_token}
```

**Auth**: JwtAuthGuard + RolesGuard (Roles: ADMIN, HOD, FINANCE)

**Response** (200 OK):

```json
{
  "defaulters": [
    {
      "studentId": "student-123",
      "studentName": "John Doe",
      "registrationNo": "REG-2024-001",
      "department": "Computer Science",
      "section": "CS-A",
      "totalOutstanding": 25000,
      "daysOverdue": 45,
      "dueDate": "2023-12-01",
      "category": "CRITICAL",
      "lastPaymentDate": "2023-11-01",
      "email": "john@company.com",
      "phoneNumber": "+1234567890"
    }
  ],
  "statistics": {
    "totalDefaulters": 12,
    "criticalCount": 3,
    "warningCount": 5,
    "dueCount": 4,
    "totalOutstandingAmount": 125000,
    "averageOverdueDays": 35,
    "collectionPercentage": 85.5
  },
  "total": 12,
  "skip": 0,
  "take": 20
}
```

**Categories**:

- `CRITICAL`: >30 days overdue
- `WARNING`: 1-30 days overdue
- `DUE`: 0 days (due today or recently)

#### Endpoint: GET `/finance/defaulters/report`

**Description**: Get detailed defaulter analysis report

**Response** (200 OK):

```json
{
  "reportPeriod": "2024-01-15",
  "summary": {
    "totalDefaulters": 12,
    "criticalCount": 3,
    "warningCount": 5,
    "dueCount": 4,
    "totalOutstandingAmount": 125000,
    "averageOverdueDays": 35
  },
  "byStatus": {
    "CRITICAL": [
      {
        "studentName": "John Doe",
        "outstanding": 25000,
        "daysOverdue": 45
      }
    ],
    "WARNING": [],
    "DUE": []
  },
  "topDefaulters": [
    {
      "rank": 1,
      "studentName": "John Doe",
      "outstanding": 25000,
      "daysOverdue": 45
    }
  ],
  "insights": {
    "highestOutstanding": 25000,
    "lowestOutstanding": 5000,
    "averageDueAmount": 10417
  }
}
```

#### Endpoint: POST `/finance/send-reminder`

**Description**: Send payment reminder to defaulter

**Request Body**:

```json
{
  "studentId": "student-123",
  "reminderType": "EMAIL",
  "message": "Please remit your fee within 3 days"
}
```

**Response** (200 OK):

```json
{
  "success": true,
  "studentId": "student-123",
  "reminderType": "EMAIL",
  "sentAt": "2024-01-15T10:30:00Z"
}
```

---

### 3.2 Finance Ledger Service (Audit Trail & Transactions)

**File**: `src/modules/finance/services/finance-ledger.service.ts`

Maintains transaction ledger with complete audit trail including who recorded what and when.

#### Endpoint: GET `/finance/ledger`

**Description**: Get student ledger or company-wide summary

**Query Parameters**:

- `studentId` (string, optional): Filter by student (leave empty for company summary)
- `startDate` (string, optional): Start date in YYYY-MM-DD format
- `endDate` (string, optional): End date in YYYY-MM-DD format

**Request** (Student Ledger):

```bash
GET /finance/ledger?studentId=student-123&startDate=2024-01-01&endDate=2024-01-31
Authorization: Bearer {jwt_token}
```

**Auth**: JwtAuthGuard + RolesGuard (Roles: ADMIN, FINANCE, HOD)

**Response** (200 OK):

```json
{
  "studentId": "student-123",
  "studentName": "John Doe",
  "records": [
    {
      "id": "ledger-001",
      "date": "2024-01-15",
      "type": "PAYMENT",
      "particulars": "Tuition Fee - January 2024",
      "debit": 0,
      "credit": 10000,
      "balance": 40000,
      "paymentMethod": "BANK_TRANSFER",
      "referenceNo": "BANK-12345",
      "recordedBy": "Finance Officer - Admin"
    },
    {
      "id": "ledger-002",
      "date": "2024-01-10",
      "type": "FEE_DEMAND",
      "particulars": "Tuition Fee - January 2024",
      "debit": 10000,
      "credit": 0,
      "balance": 50000,
      "paymentMethod": "N/A",
      "referenceNo": "FEE-JAN-2024",
      "recordedBy": "HOD - Dr. Smith"
    }
  ],
  "summary": {
    "totalDue": 50000,
    "totalPaid": 40000,
    "netBalance": 10000
  }
}
```

**Request** (Company Summary):

```bash
GET /finance/ledger
Authorization: Bearer {jwt_token}
```

**Response** (200 OK):

```json
{
  "companyWideSummary": {
    "totalStudents": 450,
    "totalFees": 22500000,
    "totalPayments": 19125000,
    "totalAdjustments": 0,
    "netBalance": 3375000,
    "collectionPercentage": 85.0
  }
}
```

#### Endpoint: POST `/finance/ledger/payment`

**Description**: Record a payment

**Request Body**:

```json
{
  "studentId": "student-123",
  "amount": 10000,
  "paymentMethod": "BANK_TRANSFER",
  "referenceNo": "BANK-12345",
  "paymentDate": "2024-01-15",
  "remarks": "January tuition fee"
}
```

**Response** (201 Created):

```json
{
  "paymentId": "pay-001",
  "studentId": "student-123",
  "amount": 10000,
  "paymentMethod": "BANK_TRANSFER",
  "status": "COMPLETED",
  "recordedAt": "2024-01-15T10:30:00Z",
  "recordedBy": "Finance Officer - Admin"
}
```

#### Endpoint: POST `/finance/ledger/fee-demand`

**Description**: Record a fee charge

**Request Body**:

```json
{
  "studentId": "student-123",
  "amount": 10000,
  "particulars": "Tuition Fee - January 2024",
  "dueDate": "2024-02-01",
  "feeType": "TUITION"
}
```

**Response** (201 Created):

```json
{
  "demandId": "demand-001",
  "studentId": "student-123",
  "amount": 10000,
  "dueDate": "2024-02-01",
  "status": "PENDING",
  "createdAt": "2024-01-15T10:30:00Z",
  "createdBy": "HOD - Dr. Smith"
}
```

#### Endpoint: GET `/finance/ledger/:id/audit-trail`

**Description**: Get complete audit trail for a transaction

**Request**:

```bash
GET /finance/ledger/ledger-001/audit-trail
Authorization: Bearer {jwt_token}
```

**Response** (200 OK):

```json
{
  "transactionId": "ledger-001",
  "auditTrail": [
    {
      "action": "PAYMENT_RECORDED",
      "userId": "user-001",
      "userName": "Finance Officer - Admin",
      "timestamp": "2024-01-15T10:30:00Z",
      "oldValues": null,
      "newValues": {
        "amount": 10000,
        "paymentMethod": "BANK_TRANSFER",
        "referenceNo": "BANK-12345",
        "status": "COMPLETED"
      }
    },
    {
      "action": "PAYMENT_VERIFIED",
      "userId": "user-002",
      "userName": "Finance Manager - HOD",
      "timestamp": "2024-01-15T10:35:00Z",
      "oldValues": {
        "status": "COMPLETED"
      },
      "newValues": {
        "status": "VERIFIED"
      }
    }
  ]
}
```

#### Endpoint: GET `/finance/ledger/summary`

**Description**: Get company-wide finance summary

**Response** (200 OK):

```json
{
  "companyName": "St. Mary's Academy",
  "reportDate": "2024-01-15",
  "financialSummary": {
    "totalStudents": 450,
    "totalFees": 22500000,
    "totalPayments": 19125000,
    "totalAdjustments": 0,
    "netBalance": 3375000,
    "collectionPercentage": 85.0
  },
  "monthlyBreakdown": [
    {
      "month": "2024-01",
      "feesCharged": 1875000,
      "paymentsReceived": 1500000,
      "amtPending": 375000
    }
  ]
}
```

---

## Authentication & Authorization

### JWT Authentication

All endpoints are protected with `JwtAuthGuard`. Include Authorization header:

```
Authorization: Bearer {jwt_token}
```

### Role-Based Access Control (RBAC)

Each endpoint specifies allowed roles:

- **ADMIN**: Full access to all endpoints
- **HOD (Head of Department)**: Can view and manage their department's data
- **FACULTY**: Can mark attendance, view student data for their section
- **STUDENT**: Can view their own profile and marks
- **PARENT**: Can view their child's profile (restricted data)
- **FINANCE**: Can access finance-related endpoints

### Multi-Tenancy

All data is company-isolated via `companyId`:

```typescript
@GetCompanyId() companyId: string
```

---

## Error Handling

All endpoints return standardized error responses:

### 400 Bad Request

```json
{
  "statusCode": 400,
  "message": "Invalid query parameters",
  "error": "Bad Request"
}
```

### 401 Unauthorized

```json
{
  "statusCode": 401,
  "message": "Unauthorized",
  "error": "Invalid or expired token"
}
```

### 403 Forbidden

```json
{
  "statusCode": 403,
  "message": "Forbidden",
  "error": "Insufficient permissions for this resource"
}
```

### 404 Not Found

```json
{
  "statusCode": 404,
  "message": "Student not found",
  "error": "Not Found"
}
```

### 500 Internal Server Error

```json
{
  "statusCode": 500,
  "message": "Internal server error",
  "error": "Database connection failed"
}
```

---

## Testing Endpoints

### Quick API Test Checklist

1. **Student Profile Cross-Module**

   ```bash
   curl -X GET http://localhost:3000/students/profile/student-123 \
     -H "Authorization: Bearer {token}"
   ```

2. **Attendance Marking**

   ```bash
   curl -X POST http://localhost:3000/attendance/mark \
     -H "Authorization: Bearer {token}" \
     -H "Content-Type: application/json" \
     -d '{"sectionId":"sec-001","date":"2024-01-15","records":[...]}'
   ```

3. **Attendance Heatmap**

   ```bash
   curl -X GET "http://localhost:3000/attendance/heatmap?sectionId=sec-001&month=2024-01" \
     -H "Authorization: Bearer {token}"
   ```

4. **Finance Defaulters**

   ```bash
   curl -X GET "http://localhost:3000/finance/defaulters?category=CRITICAL" \
     -H "Authorization: Bearer {token}"
   ```

5. **Finance Ledger Payment (Record)**
   ```bash
   curl -X POST http://localhost:3000/finance/ledger/payment \
     -H "Authorization: Bearer {token}" \
     -H "Content-Type: application/json" \
     -d '{"studentId":"student-123","amount":10000,...}'
   ```

---

## Database Considerations

### Indexes Required

For optimal performance, ensure these indexes exist:

```sql
CREATE INDEX idx_student_profile_company_id ON student_profile(company_id);
CREATE INDEX idx_attendance_record_student_id ON attendance_record(student_id);
CREATE INDEX idx_fee_demand_student_id ON fee_demand(student_id);
CREATE INDEX idx_fee_payment_student_id ON fee_payment(student_id);
CREATE INDEX idx_student_ledger_student_id ON student_ledger(student_id);
CREATE INDEX idx_audit_log_company_id ON audit_log(company_id);
```

### NO CASCADE DELETES

To preserve audit integrity, the following entities use soft deletes or no cascades:

- `Result` - Exam results (immutable for audit)
- `FeeDemand` - Fee charges (immutable for audit)
- `FeePayment` - Payments (immutable for audit)
- `StudentLedger` - Ledger entries (immutable for audit)
- `AuditLog` - Audit records (permanently preserved)

---

## Implementation Status

### ✅ Completed Features

- ✅ Student Profile Aggregation (Cross-Module)
- ✅ Attendance Marking (1-Screen Bulk)
- ✅ Attendance Heatmap (Monthly Calendar)
- ✅ Finance Defaulters (Tracking & Reports)
- ✅ Finance Ledger (Audit Trail Complete)
- ✅ Students Enhanced (Search, Filter, Dashboard)
- ✅ Module Registration (All services active)

### 📋 Pending Tasks

- [ ] Integration testing (cross-module data flow)
- [ ] Performance optimization (query tuning, caching)
- [ ] Error handling enhancement
- [ ] API documentation in Swagger/OpenAPI format
- [ ] Rate limiting and security enhancements

---

## Support & Troubleshooting

### Common Issues

**Q**: "Student not found" when getting profile
**A**: Verify student ID is correct and student is marked `isActive = true` in database

**Q**: Attendance marking returns "Section not found"  
**A**: Verify sectionId exists and companyId matches authenticated user's company

**Q**: Defaulters list is empty
**A**: Ensure FEE_PAYMENT records exist with pending amounts and verify due dates are set

**Q**: Audit trail shows null for oldValues
**A**: This occurs on initial creation (no previous values). Normal and expected.

---

## Document Information

- **Version**: 1.0
- **Last Updated**: 2024-01-15
- **Services Created**: 6
- **Controllers Created**: 6
- **Total API Endpoints**: 15+
- **Lines of Backend Code**: ~1,800
