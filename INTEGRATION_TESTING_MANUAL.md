# ERP Backend API - Manual Integration Testing Guide

## Quick Start

**Backend URL**: `http://localhost:3000`

### Step 1: Login and Get JWT Token

```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@school.com",
    "password": "password123"
  }'
```

**Response:**

```json
{
  "accessToken": "eyJhbGc...",
  "company": { "id": "company-001", "name": "St. Mary's Academy" },
  "user": { "id": "user-001", "firstName": "Admin", "roles": ["ADMIN"] }
}
```

**Save the token**: `export TOKEN="<your_access_token>"`

---

## Phase 1: Student Profile API (Cross-Module Aggregation)

### Get Complete Student Profile

```bash
curl -X GET http://localhost:3000/students/profile/student-123 \
  -H "Authorization: Bearer $TOKEN"
```

**Expected Response Structure:**

```json
{
  "id": "student-123",
  "firstName": "John",
  "lastName": "Doe",
  "attendanceStats": {
    "totalDays": 90,
    "presentDays": 85,
    "attendancePercentage": 94.4,
    "status": "good"
  },
  "feeStatus": {
    "totalFees": 50000,
    "amountPaid": 40000,
    "pendingFees": 10000,
    "status": "PENDING"
  },
  "academicStats": {
    "totalExams": 8,
    "averageMarks": 78.5,
    "overallGrade": "A"
  },
  "recentActivity": [ {...}, {...} ]
}
```

**Validation Checklist:**

- ✓ Attendance data aggregated from attendance module
- ✓ Fee data aggregated from finance module
- ✓ Academic data aggregated from academics module
- ✓ Recent activity combines all modules

### Get Attendance Stats Only

```bash
curl -X GET http://localhost:3000/students/profile/student-123/attendance-stats \
  -H "Authorization: Bearer $TOKEN"
```

### Get Fee Status Only

```bash
curl -X GET http://localhost:3000/students/profile/student-123/fee-status \
  -H "Authorization: Bearer $TOKEN"
```

---

## Phase 2: Attendance Marking API (1-Screen Bulk)

### Get Students for Marking

```bash
curl -X GET "http://localhost:3000/attendance/marking?sectionId=sec-001&date=2026-04-04" \
  -H "Authorization: Bearer $TOKEN"
```

**Expected Response:**

```json
{
  "section": {
    "id": "sec-001",
    "name": "CS-A",
    "department": "Computer Science"
  },
  "date": "2026-04-04",
  "students": [
    {
      "studentId": "student-001",
      "rollNumber": "A01",
      "firstName": "John",
      "lastName": "Doe",
      "currentStatus": "-",
      "remarks": ""
    }
  ]
}
```

### Mark Attendance (Bulk)

```bash
curl -X POST http://localhost:3000/attendance/mark \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "sectionId": "sec-001",
    "date": "2026-04-04",
    "records": [
      {
        "studentId": "student-001",
        "status": "PRESENT",
        "remarks": "On time"
      },
      {
        "studentId": "student-002",
        "status": "ABSENT",
        "remarks": "Medical leave"
      },
      {
        "studentId": "student-003",
        "status": "LATE",
        "remarks": "Traffic"
      }
    ]
  }'
```

**Expected Response:**

```json
{
  "sessionId": "session-001",
  "markedCount": 3,
  "date": "2026-04-04",
  "createdAt": "2026-04-04T10:30:00Z"
}
```

**Validation Checklist:**

- ✓ All 3 students marked successfully
- ✓ Session ID created automatically
- ✓ Total students count matches

### Get Attendance History

```bash
curl -X GET "http://localhost:3000/attendance/history?sectionId=sec-001" \
  -H "Authorization: Bearer $TOKEN"
```

---

## Phase 3: Attendance Heatmap API (Monthly Calendar)

### Get Monthly Heatmap

```bash
curl -X GET "http://localhost:3000/attendance/heatmap?sectionId=sec-001&month=2026-04" \
  -H "Authorization: Bearer $TOKEN"
```

**Expected Response Structure:**

```json
{
  "section": { "id": "sec-001", "name": "CS-A" },
  "month": "2026-04",
  "heatmapDays": [
    {
      "date": "2026-04-01",
      "dayOfWeek": "Tuesday",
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
      "studentId": "student-001",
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

**Validation Checklist:**

- ✓ Color coding correct (green=≥75%, orange=60-75%, red=<60%)
- ✓ Daily status array contains exactly 26 days of April
- ✓ Student records show daily attendance (P/A/L/E/-)
- ✓ Monthly percentage calculated correctly

### Get Cross-Section Summary

```bash
curl -X GET "http://localhost:3000/attendance/heatmap/summary?month=2026-04" \
  -H "Authorization: Bearer $TOKEN"
```

---

## Phase 4: Finance Defaulters API (Tracking)

### Get Defaulters List

```bash
curl -X GET "http://localhost:3000/finance/defaulters" \
  -H "Authorization: Bearer $TOKEN"
```

**Expected Response:**

```json
{
  "defaulters": [
    {
      "studentId": "student-123",
      "studentName": "John Doe",
      "registrationNo": "REG-2024-001",
      "totalOutstanding": 25000,
      "daysOverdue": 45,
      "category": "CRITICAL",
      "lastPaymentDate": "2026-01-15"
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
  }
}
```

**Validation Checklist:**

- ✓ Categorization correct (CRITICAL=>30d, WARNING=1-30d, DUE=≥0d)
- ✓ Statistics match defaulter count
- ✓ Days overdue calculated correctly
- ✓ Sorted by daysOverdue (highest first)

### Get Defaulters Report

```bash
curl -X GET "http://localhost:3000/finance/defaulters/report" \
  -H "Authorization: Bearer $TOKEN"
```

### Send Payment Reminder

```bash
curl -X POST http://localhost:3000/finance/send-reminder \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "studentId": "student-123",
    "reminderType": "EMAIL",
    "message": "Please remit your fee within 3 days"
  }'
```

---

## Phase 5: Finance Ledger API (Audit Trail)

### Get Student Ledger

```bash
curl -X GET "http://localhost:3000/finance/ledger?studentId=student-123&startDate=2026-01-01&endDate=2026-04-04" \
  -H "Authorization: Bearer $TOKEN"
```

**Expected Response:**

```json
{
  "studentId": "student-123",
  "studentName": "John Doe",
  "records": [
    {
      "id": "ledger-001",
      "date": "2026-04-01",
      "type": "PAYMENT",
      "particulars": "Tuition Fee - April 2026",
      "debit": 0,
      "credit": 10000,
      "balance": 40000,
      "paymentMethod": "BANK_TRANSFER",
      "recordedBy": "Admin"
    },
    {
      "id": "ledger-002",
      "date": "2026-03-01",
      "type": "FEE_DEMAND",
      "particulars": "Tuition Fee - March 2026",
      "debit": 10000,
      "credit": 0,
      "balance": 50000,
      "recordedBy": "HOD"
    }
  ],
  "summary": {
    "totalDue": 50000,
    "totalPaid": 40000,
    "netBalance": 10000
  }
}
```

**Validation Checklist:**

- ✓ Ledger entries in date order (DESC)
- ✓ Running balance correct (debit+previous=new balance)
- ✓ Type classification correct (PAYMENT/FEE_DEMAND)
- ✓ Summary totals verified

### Record Payment

```bash
curl -X POST http://localhost:3000/finance/ledger/payment \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "studentId": "student-123",
    "amount": 10000,
    "paymentMethod": "BANK_TRANSFER",
    "referenceNo": "BANK-12345",
    "paymentDate": "2026-04-04",
    "remarks": "January tuition fee"
  }'
```

**Response:**

```json
{
  "paymentId": "pay-001",
  "studentId": "student-123",
  "amount": 10000,
  "status": "COMPLETED",
  "recordedAt": "2026-04-04T10:30:00Z",
  "recordedBy": "Admin"
}
```

### Record Fee Demand

```bash
curl -X POST http://localhost:3000/finance/ledger/fee-demand \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "studentId": "student-123",
    "amount": 10000,
    "particulars": "Tuition Fee - April 2026",
    "dueDate": "2026-05-01",
    "feeType": "TUITION"
  }'
```

### Get Audit Trail

```bash
curl -X GET "http://localhost:3000/finance/ledger/pay-001/audit-trail" \
  -H "Authorization: Bearer $TOKEN"
```

**Expected Response:**

```json
{
  "transactionId": "pay-001",
  "auditTrail": [
    {
      "action": "PAYMENT_RECORDED",
      "userId": "user-001",
      "userName": "Admin",
      "timestamp": "2026-04-04T10:30:00Z",
      "oldValues": null,
      "newValues": {
        "amount": 10000,
        "paymentMethod": "BANK_TRANSFER",
        "status": "COMPLETED"
      }
    }
  ]
}
```

**Validation Checklist:**

- ✓ Audit trail captures who and when
- ✓ oldValues/newValues track changes
- ✓ Payment is immutable (no changes)

### Get Finance Summary

```bash
curl -X GET "http://localhost:3000/finance/ledger/summary" \
  -H "Authorization: Bearer $TOKEN"
```

---

## Phase 6: Students Enhanced API (Search & Filter)

### Get Filtered Students

```bash
curl -X GET "http://localhost:3000/students/enhanced/list?search=john&department=cs-001&skip=0&take=10" \
  -H "Authorization: Bearer $TOKEN"
```

**Validation Checklist:**

- ✓ Search term matches firstName OR lastName OR email OR registrationNo
- ✓ Pagination works (skip/take)
- ✓ Department filter applied
- ✓ Results sorted by class and roll number

### Get Dashboard

```bash
curl -X GET "http://localhost:3000/students/enhanced/dashboard" \
  -H "Authorization: Bearer $TOKEN"
```

### Get Filter Options

```bash
curl -X GET "http://localhost:3000/students/enhanced/filter-options" \
  -H "Authorization: Bearer $TOKEN"
```

### Get Quick Stats

```bash
curl -X GET "http://localhost:3000/students/enhanced/student-123/quick-stats" \
  -H "Authorization: Bearer $TOKEN"
```

---

## Error Handling Tests

### Test 1: Missing Authentication

```bash
curl -X GET http://localhost:3000/students/profile/student-123
# Expected: 401 Unauthorized
```

### Test 2: Invalid Student ID

```bash
curl -X GET http://localhost:3000/students/profile/invalid-id \
  -H "Authorization: Bearer $TOKEN"
# Expected: 404 Not Found
```

### Test 3: Missing Required Parameters

```bash
curl -X GET "http://localhost:3000/attendance/marking" \
  -H "Authorization: Bearer $TOKEN"
# Expected: 400 Bad Request (missing sectionId and date)
```

### Test 4: Invalid Role Access

```bash
curl -X GET http://localhost:3000/finance/defaulters \
  -H "Authorization: Bearer $STUDENT_TOKEN"
# Expected: 403 Forbidden (STUDENT role cannot access finance)
```

---

## Performance Monitoring

### Monitor Response Times

For each endpoint, measure:

- Time to first byte (TTFB)
- Total response time
- Expected: < 200ms for simple queries, < 500ms for aggregations

### Sample Load Test

```bash
# Send 10 requests to student profile endpoint
for i in {1..10}; do
  time curl -X GET http://localhost:3000/students/profile/student-123 \
    -H "Authorization: Bearer $TOKEN"
done
```

---

## Testing Checklist

### Functional Tests

- [ ] Student Profile aggregates data from 3+ modules
- [ ] Attendance marking supports bulk operations (10+ students)
- [ ] Heatmap calculates percentages correctly
- [ ] Defaulters categorized correctly (CRITICAL/WARNING/DUE)
- [ ] Ledger maintains running balance
- [ ] Search filters work across multiple fields
- [ ] Pagination works correctly

### Data Integrity Tests

- [ ] No data loss during transactions
- [ ] Running balance never becomes negative
- [ ] Audit trail tracks all changes
- [ ] Attendance percentages add up correctly

### Security Tests

- [ ] JWT authentication required for all endpoints
- [ ] Role-based access control enforced
- [ ] Company isolation maintained
- [ ] User cannot access other company data

### Performance Tests

- [ ] Single student profile: < 200ms
- [ ] Heatmap with 30+ students: < 500ms
- [ ] Ledger with 100+ transactions: < 300ms
- [ ] Defaulters list with 50+ students: < 400ms

---

## Common Issues & Troubleshooting

### Issue: "Cannot find module" error

**Solution**: Ensure backend is built with `npm run build`

### Issue: Connection refused on port 3000

**Solution**: Start server with `npm start`

### Issue: 401 Unauthorized

**Solution**: Add Authorization header with valid JWT token

### Issue: 403 Forbidden

**Solution**: Verify user has required role for endpoint

### Issue: 404 Not Found

**Solution**: Verify student ID/section ID exists in database

### Issue: Slow response times

**Solution**: Check database connection and indexes (see BACKEND_API_SUMMARY.md)

---

## Next Steps

After manual testing:

1. Run automated tests: `npm run test:integration`
2. Check code coverage: `npm run test:cov`
3. Performance profiling: Monitor response times
4. Load testing: Stress test with multiple concurrent requests
5. Security audit: Verify JWT, role-based access, company isolation
