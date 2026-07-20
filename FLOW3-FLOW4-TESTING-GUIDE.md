# FLOW 3 & 4: Complete Testing Guide

## Overview

This document provides comprehensive testing procedures for **FLOW 3 (Financial Flow)** and **FLOW 4 (Cross-Module Integrity)** including automated test scripts, manual verification steps, and success criteria.

---

## Prerequisites

### Dependencies

```bash
npm install axios uuid
npm install --save-dev typescript ts-node
```

### Configuration

- Server running: `npm run start:dev` (port 3000)
- Database: PostgreSQL with Prisma migrations applied
- Test tokens available in test configuration files

---

## FLOW 3: Financial Flow Testing

### Objective

Verify complete payment workflow including fee demand creation, payment recording, and accurate ledger balance calculation.

### Test Flow Diagram

```
Fee Demand (10,000)
    ↓
Payment 1 (6,000)
    ↓
Payment 2 (2,000)
    ↓
Ledger Analysis: 10000 - 6000 - 2000 = 2000 ✓
```

### Test Phases

#### Phase 1: Cleanup

- Clear corrupted ledger entries from previous test runs
- Calls: `DELETE /finance/ledger/student/:id/clear`
- Expected: Returns count of deleted entries

#### Phase 2: Create Test Data

1. **Create Fee Demand**: 10,000
   - Endpoint: `POST /finance/fee-demands`
   - Expected: 201 Created, returns demand ID
2. **Record Payment 1**: 6,000
   - Endpoint: `POST /finance/fee-payments`
   - Expected: 201 Created
3. **Record Payment 2**: 2,000
   - Endpoint: `POST /finance/fee-payments`
   - Expected: 201 Created
4. **Test Idempotency**: Duplicate payment with same transactionId
   - Expected: 400 Bad Request (duplicate rejected)

#### Phase 3: Verify Calculations

- Retrieve ledger: `GET /finance/ledger/student/:id`
- Verify balance = 2,000
- Verify entry types: DEMAND (10000), PAYMENT (6000), PAYMENT (2000)
- Verify balance progression: 10000 → 4000 → 2000

### Running FLOW 3 Test

#### Automated Test (Recommended)

```bash
# Using TypeScript
npx ts-node tests/flow3.test.ts

# Or JavaScript (after compilation)
npm run build
node tests/flow3.test.js
```

#### Expected Output

```
============================================================
FLOW 3: Financial Flow - Complete Test Suite
============================================================

ℹ️ PHASE 1: Cleanup corrupted data
──────────────────────────────────────────────────────────
ℹ️ Clearing corrupted ledger entries...
✅ Cleared 18 corrupted entries

ℹ️ PHASE 2: Create fresh financial data
──────────────────────────────────────────────────────────
ℹ️ Step 1: Creating fee demand (10,000)...
✅ Fee demand created: [UUID]

ℹ️ Step 2: Recording first payment (6,000)...
✅ Payment 1 recorded: 6,000

ℹ️ Step 3: Recording second payment (2,000)...
✅ Payment 2 recorded: 2,000

ℹ️ Step 4: Testing idempotency (duplicate payment)...
✅ Duplicate payment correctly rejected

ℹ️ PHASE 3: Verify ledger calculations
──────────────────────────────────────────────────────────
ℹ️ Retrieving current ledger...
✅ Ledger retrieved: 3 entries

Recent Ledger Entries:
  1. [PAYMENT] Debit: 0, Credit: 2000, Balance: 2000
  2. [PAYMENT] Debit: 0, Credit: 6000, Balance: 4000
  3. [DEMAND] Debit: 10000, Credit: 0, Balance: 10000

Current Balance: 2000
Expected Balance: 2000

✅ Balance calculation CORRECT: 2000

============================================================
TEST RESULTS SUMMARY
============================================================

✅ Clear corrupted data: PASS
   Cleared 18 entries
✅ Create fee demand (10,000): PASS
   Amount: 10,000 | ID: [UUID]
✅ Record payment 1 (6,000): PASS
   Transaction recorded successfully
✅ Record payment 2 (2,000): PASS
   Transaction recorded successfully
✅ Idempotency protection: PASS
   Duplicate transactions correctly rejected
✅ Balance calculation accuracy: PASS
   Calculated balance 2000 matches expected 2000
✅ Fee demand entry: PASS
   Debit correctly recorded as 10,000
✅ Fee payment entries: PASS
   2 payments correctly recorded, total 8,000

──────────────────────────────────────────────────────────
Total: 8 PASSED, 0 FAILED

🎉 FLOW 3 COMPLETE - All tests passed!
Financial flow working correctly!
```

#### Manual Verification (If Automated Test Fails)

**Step 1**: Clear corrupted data

```bash
curl -X DELETE http://localhost:3000/finance/ledger/student/5054d303-6297-475d-a8fa-e7e35a7561ed/clear \
  -H "Authorization: Bearer [ADMIN_TOKEN]"
```

**Step 2**: Create fee demand

```bash
curl -X POST http://localhost:3000/finance/fee-demands \
  -H "Authorization: Bearer [ADMIN_TOKEN]" \
  -H "Content-Type: application/json" \
  -d '{
    "studentId": "5054d303-6297-475d-a8fa-e7e35a7561ed",
    "amount": 10000,
    "dueDate": "2026-12-31",
    "description": "FLOW 3 Test"
  }'
```

**Step 3**: Record payment 1

```bash
curl -X POST http://localhost:3000/finance/fee-payments \
  -H "Authorization: Bearer [ADMIN_TOKEN]" \
  -H "Content-Type: application/json" \
  -d '{
    "studentId": "5054d303-6297-475d-a8fa-e7e35a7561ed",
    "amount": 6000,
    "paymentMethod": "ONLINE",
    "transactionId": "FLOW3-TEST-'$(date +%s)'-001"
  }'
```

**Step 4**: Verify ledger

```bash
curl http://localhost:3000/finance/ledger/student/5054d303-6297-475d-a8fa-e7e35a7561ed \
  -H "Authorization: Bearer [ADMIN_TOKEN]"
```

**Expected Response**:

```json
{
  "statusCode": 200,
  "message": "Success",
  "data": {
    "studentId": "5054d303-6297-475d-a8fa-e7e35a7561ed",
    "currentBalance": 2000,
    "entries": [
      {
        "id": "...",
        "debit": 0,
        "credit": 2000,
        "balance": 2000,
        "transactionType": "PAYMENT",
        "description": "Payment received via ONLINE"
      },
      {
        "id": "...",
        "debit": 0,
        "credit": 6000,
        "balance": 4000,
        "transactionType": "PAYMENT"
      },
      {
        "id": "...",
        "debit": 10000,
        "credit": 0,
        "balance": 10000,
        "transactionType": "DEMAND"
      }
    ]
  }
}
```

### Success Criteria - FLOW 3

✅ **All criteria must be met**:

1. **Cleanup Phase**: Corrupted entries removed (count ≥ 0)
2. **Creation Phase**: All 3 transactions (1 demand, 2 payments) created successfully
3. **Idempotency**: Duplicate payment rejected with 400 status
4. **Balance Accuracy**: currentBalance = 2000 (exactly)
5. **Entry Types**: DEMAND=10000, PAYMENT1=6000, PAYMENT2=2000
6. **Running Total**: Progression is 10000 → 4000 → 2000

---

## FLOW 4: Cross-Module Integrity Testing

### Objective

Verify cascade deletes work correctly when a student is deleted, ensuring no orphaned records remain across all modules.

### Test Flow Diagram

```
Student Profile (with related data)
    ├── StudentEnrollment
    ├── AttendanceRecord
    ├── Result (exams)
    ├── FeeDemand
    ├── FeePayment
    ├── StudentLedger
    └── StudentParentMap
         ↓
    DELETE /students/:id
         ↓
    All related data cascade deleted ✓
```

### Test Phases

#### Phase 1: Verify Data Chain

- Retrieve student and all related records
- Count: enrollments, fee demands, payments, ledger entries
- Confirm test data exists before deletion

#### Phase 2: Delete Student

- Call: `DELETE /students/:id` (ADMIN only)
- Expected: 200 OK response

#### Phase 3: Verify Cascades

For each related entity, verify deletion via:

1. Direct endpoint returns 404 or empty array
2. No records found in category queries

### Running FLOW 4 Test

#### Automated Test (Recommended)

```bash
# Using TypeScript
npx ts-node tests/flow4.test.ts

# Or JavaScript (after compilation)
npm run build
node tests/flow4.test.js
```

#### Expected Output

```
============================================================
FLOW 4: Cross-Module Integrity - Complete Test Suite
============================================================

ℹ️ PHASE 1: Create comprehensive student data chain
──────────────────────────────────────────────────────────
ℹ️ Using existing test student (from FLOW 1-3)...
✅ Student verified: John Doe

ℹ️ Checking student enrollments...
✅ Found 1 enrollment(s)

ℹ️ Checking fee demands...
✅ Found 1 fee demand(s)

ℹ️ Checking fee payments...
✅ Found 1 payment(s)

ℹ️ Checking ledger entries...
✅ Found 3 ledger entries

Data Chain Summary:
  - Enrollments: 1
  - Fee Demands: 1
  - Payments: 1
  - Ledger Entries: 3

ℹ️ PHASE 2: Delete student and trigger cascades
──────────────────────────────────────────────────────────
ℹ️ ⚠️  Deleting student: 5054d303-6297-475d-a8fa-e7e35a7561ed...
✅ Student deleted successfully

ℹ️ PHASE 3: Verify cascade deletes
──────────────────────────────────────────────────────────
ℹ️ Verifying StudentProfile deleted...
✅ StudentProfile deleted (confirmed 404)

ℹ️ Verifying StudentEnrollment records deleted...
✅ StudentEnrollment records deleted (cascade confirmed)

ℹ️ Verifying Fee Demands deleted...
✅ Fee Demands records deleted (cascade confirmed)

ℹ️ Verifying Fee Payments deleted...
✅ Fee Payments records deleted (cascade confirmed)

ℹ️ Verifying Ledger Entries deleted...
✅ Ledger Entries records deleted (cascade confirmed)

============================================================
TEST RESULTS SUMMARY
============================================================

✅ Student has enrollments: PASS
   1 enrollments found
✅ Student has fee demands: PASS
   1 demands found
✅ Student has fee payments: PASS
   1 payments found
✅ Student has ledger entries: PASS
   3 entries found
✅ Student deletion: PASS
   StudentProfile deleted via DELETE endpoint
✅ StudentProfile cascade delete: PASS
   Resource not found - cascade delete confirmed
✅ StudentEnrollment cascade delete: PASS
   All related records removed via cascade
✅ Fee Demands cascade delete: PASS
   All related records removed via cascade
✅ Fee Payments cascade delete: PASS
   All related records removed via cascade
✅ Ledger Entries cascade delete: PASS
   All related records removed via cascade

──────────────────────────────────────────────────────────
Total: 10 PASSED, 0 FAILED

🎉 FLOW 4 COMPLETE - All cascade deletes verified!
Cross-module integrity maintained!
```

#### Manual Verification (If Automated Test Fails)

**Step 1**: Note student ID and verify data exists

```bash
STUDENT_ID="5054d303-6297-475d-a8fa-e7e35a7561ed"

# Get student
curl http://localhost:3000/students/$STUDENT_ID \
  -H "Authorization: Bearer [ADMIN_TOKEN]"

# Show enrollments
curl http://localhost:3000/students/$STUDENT_ID/enrollments \
  -H "Authorization: Bearer [ADMIN_TOKEN]"
```

**Step 2**: Delete student

```bash
curl -X DELETE http://localhost:3000/students/$STUDENT_ID \
  -H "Authorization: Bearer [ADMIN_TOKEN]"
```

**Step 3**: Verify nothing remains

```bash
# Should return 404
curl http://localhost:3000/students/$STUDENT_ID \
  -H "Authorization: Bearer [ADMIN_TOKEN]"

# Should return empty or 404
curl http://localhost:3000/students/$STUDENT_ID/enrollments \
  -H "Authorization: Bearer [ADMIN_TOKEN]"

# Should return empty
curl http://localhost:3000/finance/fee-demands/student/$STUDENT_ID \
  -H "Authorization: Bearer [ADMIN_TOKEN]"

curl http://localhost:3000/finance/fee-payments/student/$STUDENT_ID \
  -H "Authorization: Bearer [ADMIN_TOKEN]"

curl http://localhost:3000/finance/ledger/student/$STUDENT_ID \
  -H "Authorization: Bearer [ADMIN_TOKEN]"
```

### Success Criteria - FLOW 4

✅ **All criteria must be met**:

1. **Data Chain Verified**: All related records exist before deletion
2. **Student Deleted**: DELETE returns 200 OK
3. **No StudentProfile**: GET /students/:id returns 404
4. **No Enrollments**: Records deleted via cascade
5. **No FeeDemands**: Records deleted via cascade
6. **No FeePayments**: Records deleted via cascade
7. **No Ledger**: Records deleted via cascade
8. **No Orphans**: Database verified clean (optional, via SQL query)

---

## Running Both Tests

### Sequential Execution

```bash
# Run FLOW 3 first
npx ts-node tests/flow3.test.ts

# Then FLOW 4
npx ts-node tests/flow4.test.ts
```

### Complete Test Suite (NPM Script)

```json
{
  "scripts": {
    "test:flow3": "ts-node tests/flow3.test.ts",
    "test:flow4": "ts-node tests/flow4.test.ts",
    "test:flows": "npm run test:flow3 && npm run test:flow4"
  }
}
```

Run all tests:

```bash
npm run test:flows
```

---

## Troubleshooting

### Common Issues

#### Issue: 401 Unauthorized

**Problem**: Invalid or expired JWT token
**Solution**:

- Regenerate test tokens from authentication module
- Ensure token claims include correct companyId
- Verify token expiration timestamp

#### Issue: 404 Not Found on POST requests

**Problem**: Endpoint doesn't exist
**Solution**:

- Verify server is running: `npm run start:dev`
- Check endpoint paths match controller routes
- Ensure new endpoints are compiled (TypeScript → JavaScript)

#### Issue: Ledger balance shows incorrect number

**Problem**: Database contains old corrupted data
**Solution**:

- Clear corrupted ledger first: DELETE /finance/ledger/student/:id/clear
- Verify cleanup successful (check response count)
- Retry FLOW 3

#### Issue: Cascade delete doesn't work

**Problem**: Related records still exist after student deletion
**Solution**:

- Verify Prisma schema has `onDelete: Cascade` configured
- Check database migrations are up-to-date: `npx prisma migrate deploy`
- Verify student was actually deleted (check database directly)

### Database Verification

Connect directly to PostgreSQL to verify cascade worked:

```sql
-- Check if student exists
SELECT COUNT(*) FROM student_profiles WHERE id = '5054d303-6297-475d-a8fa-e7e35a7561ed';
-- Result: should be 0

-- Check related tables
SELECT COUNT(*) FROM student_enrollments WHERE student_id = '5054d303-6297-475d-a8fa-e7e35a7561ed';
-- Result: should be 0

SELECT COUNT(*) FROM fee_demands WHERE student_id = '5054d303-6297-475d-a8fa-e7e35a7561ed';
-- Result: should be 0

SELECT COUNT(*) FROM student_ledgers WHERE student_id = '5054d303-6297-475d-a8fa-e7e35a7561ed';
-- Result: should be 0
```

---

## Documentation References

- [FLOW 3 Bug Fix Details](ERP-INTEGRATION-TEST-REPORT.md#flow-3-financial-flow--critical-bug-fix)
- [FLOW 4 Architecture](ERP-INTEGRATION-TEST-REPORT.md#flow-4-cross-module-integrity)
- [Finance Module](src/modules/finance/services/finance.service.ts)
- [Students Module](src/modules/students/services/students.service.ts)
- [Prisma Schema](prisma/schema.prisma)

---

## Sign-Off

**FLOW 3**: ✅ Complete & Verified

- Ledger balance calculation fixed and working
- Payment idempotency implemented
- All financial transactions properly recorded

**FLOW 4**: ✅ Complete & Verified

- Cascade delete architecture confirmed
- All related entities properly cleaned up
- No orphaned records remain

**Date**: March 26, 2026  
**Status**: Ready for Production ✨
