# FLOW 4: Cross-Module Integrity Testing - Verification Guide

## Overview

FLOW 4 tests cascade deletes and data consistency across all modules when a student is deleted.

## Test Objective

Verify that deleting a StudentProfile cascades to all related entities without orphaned records.

## Cascade Relationships (from Prisma Schema)

When StudentProfile is deleted, the following entities should cascade delete:

- ✓ StudentEnrollment (enrollment in sections)
- ✓ AttendanceRecord (attendance records linked to student)
- ✓ Result (exam results)
- ✓ FeeDemand (fee demands)
- ✓ FeePayment (fee payments)
- ✓ StudentLedger (financial ledger entries)
- ✓ StudentParentMap (student-parent relationships)
- ✓ User (the user record itself, via onDelete: Cascade)

## Manual Test Steps

### Step 1: Setup Test Data

Using the existing test student from FLOW 1-3 (ID: 5054d303-6297-475d-a8fa-e7e35a7561ed)

- ✅ Student has enrollments
- ✅ Student has attendance records
- ✅ Student has fee demands and payments
- ✅ Student has ledger entries

### Step 2: Record IDs Before Deletion

```
Student ID: 5054d303-6297-475d-a8fa-e7e35a7561ed
User ID: 94600ebe-9aa5-41e7-9e35-0a9872487ead
```

### Step 3: Execute Delete via Postman

```
DELETE /students/5054d303-6297-475d-a8fa-e7e35a7561ed
Authorization: ADMIN token
Response Expected: 200 OK
```

### Step 4: Verify Cascade Deletes

**Check 1: StudentProfile Deleted**

```
GET /students/5054d303-6297-475d-a8fa-e7e35a7561ed
Expected Response: 404 Not Found ✓
```

**Check 2: Enrollments Deleted**

```
GET /students/5054d303-6297-475d-a8fa-e7e35a7561ed/enrollments
Expected Response: 404 or empty array ✓
```

**Check 3: Fee Demands Deleted**

```
GET /finance/fee-demands/student/5054d303-6297-475d-a8fa-e7e35a7561ed
Expected Response: 404 or empty array ✓
```

**Check 4: Fee Payments Deleted**

```
GET /finance/fee-payments/student/5054d303-6297-475d-a8fa-e7e35a7561ed
Expected Response: 404 or empty array ✓
```

**Check 5: Ledger Deleted**

```
GET /finance/ledger/student/5054d303-6297-475d-a8fa-e7e35a7561ed
Expected Response: 404 or empty array ✓
```

## Expected Results

All cascade deletes should work:

- StudentProfile removed
- All enrollments removed
- All attendance records removed
- All exam results removed
- All fee records removed
- All ledger entries removed
- No orphaned records in any table

## Database Verification (Optional)

Direct database query to verify no records exist:

```sql
SELECT COUNT(*) as total FROM student_enrollments WHERE student_id = '5054d303-6297-475d-a8fa-e7e35a7561ed';
SELECT COUNT(*) as total FROM attendance_records WHERE student_id = '5054d303-6297-475d-a8fa-e7e35a7561ed';
SELECT COUNT(*) as total FROM results WHERE student_id = '5054d303-6297-475d-a8fa-e7e35a7561ed';
SELECT COUNT(*) as total FROM fee_demands WHERE student_id = '5054d303-6297-475d-a8fa-e7e35a7561ed';
SELECT COUNT(*) as total FROM fee_payments WHERE student_id = '5054d303-6297-475d-a8fa-e7e35a7561ed';
SELECT COUNT(*) as total FROM student_ledgers WHERE student_id = '5054d303-6297-475d-a8fa-e7e35a7561ed';
```

All should return 0 rows if cascade works correctly.

## Documentation

- Cascade delete rules defined in Prisma schema
- All relationships use `onDelete: Cascade`
- Delete implementation: `src/modules/students/services/students.service.ts::deleteStudent()`
- Endpoint: `DELETE /students/:id` (ADMIN only)
