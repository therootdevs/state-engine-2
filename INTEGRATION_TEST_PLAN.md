# ERP System Integration Test Plan

**Date:** April 4, 2026  
**Status:** Ready for Testing  
**Priority:** CRITICAL - Validates product-market fit

---

## 🎯 Test Objective

Verify end-to-end system workflows across all modules:

- ✅ Student Management (CRUD, filtering, pagination)
- ✅ Attendance Marking (fast 1-screen marking, real-time updates)
- ✅ Payment Recording (fee tracking, payment ledger, balance calculation)
- ✅ Real-time Notifications (Socket.io delivery, state synchronization)
- ✅ Data Consistency (changes propagate across modules)

**Success Criteria:** All workflows complete smoothly without errors or data inconsistencies.

---

## 📋 Pre-Test Setup

### Environment Verification

```bash
# Frontend
cd n:\PROJECTS\erp\frontend
npm start  # Should run on http://localhost:3000

# Backend
cd n:\PROJECTS\erp
npm run start:dev  # Should run on http://localhost:3001
```

### Required Test Data

- At least 2-3 students created in system
- At least 1 section/class configured
- At least 2-3 fee demands created for test students
- Authentication token valid in browser DevTools

### Browser Setup

- Open DevTools (F12) → Network tab (monitor API calls)
- Console tab (watch for errors)
- Storage → LocalStorage (verify JWT token present)
- WebSockets inspection if available

---

## 🧪 Test Scenarios

### TEST 1: Student Management Workflow

**Purpose:** Verify Students page CRUD and filtering work correctly

**Steps:**

1. Navigate to `/students`
2. **Search Test:**
   - Search for existing student by name (text input)
   - Verify results appear within 300ms (debounce)
   - Clear search with X button, all students reappear
3. **Filtering Test:**
   - Filter by Status: `All → Active → Inactive → All`
   - Filter by Department: Select different departments
   - Verify filter pills appear below search
   - Click X on individual filter pill, that filter clears
   - Click "Clear all", all filters reset
4. **Pagination Test:**
   - If >20 students, pagination appears at bottom
   - Click through pages 1, 2, 3
   - Verify correct students on each page
   - Smart pagination shows max 5 page numbers
5. **Create Student Test:**
   - Add new student: fill form, submit
   - Should appear in Students page
   - Verify in Students table immediately (no refresh needed)
6. **View/Edit Test:**
   - Click Eye icon on any student row
   - Modal opens showing full details (register #, status, email, phone, department, enrollment date)
   - Close modal
7. **Delete Test:**
   - Click Trash icon on any student row
   - Confirmation modal appears with student details
   - Click Delete in confirmation
   - Student disappears from list
   - Pagination updates if needed

**Expected Results:**

- ✅ All CRUD operations complete without errors
- ✅ UI responds instantly (no loading delays)
- ✅ No console errors
- ✅ API calls visible in Network tab with 200/201 status
- ✅ Search debounce visible: API called after 300ms pause in typing

**Pass/Fail:** `____`

---

### TEST 2: Attendance Marking Workflow

**Purpose:** Verify 1-screen fast marking is smooth and responsive

**Steps:**

1. Navigate to `/attendance`
2. **Initial State:**
   - Should show date picker (defaulted to today)
   - Section selector says "Select Section"
   - No students visible yet
3. **Section Selection:**
   - Click Section dropdown
   - Select any section with students
   - List of students appears immediately
   - Each student is a button with Name, Register#
4. **Status Toggle:**
   - Click first student button
   - Status changes: present (green) → absent (red) → leave (yellow) → present
   - Click cycles through states smoothly
   - Color changes instantly (no animation lag)
5. **Bulk Actions:**
   - Click "Mark All Present" button
   - All students become green
   - Stats at top show: "X present, 0 absent, 0 leave"
   - Click a student to mark absent
   - Stats update: "X-1 present, 1 absent, 0 leave"
6. **Stats Display:**
   - Stats cards at top show: Present/Absent/Leave counts
   - Match the actual marked students
   - Update in real-time as you click
7. **Submission:**
   - Fill date if needed (can change from default today)
   - Click "Submit Attendance"
   - Loading spinner appears on button
   - After ~1-2 seconds, success message (green toast): "Attendance submitted successfully!"
   - Form resets and clears
   - Ready to mark next section

**Network Inspection:**

- POST `/attendance` shows request body with: date, sectionId, records: [{studentId, status}...]
- Response: 201 Created

**Expected Results:**

- ✅ Marking is instant (no loading)
- ✅ All 3 status options cycle smoothly
- ✅ Bulk operations work
- ✅ Stats update in real-time
- ✅ Submission succeeds with success message
- ✅ No console errors

**Pass/Fail:** `____`

---

### TEST 3: Payment Recording Workflow

**Purpose:** Verify fee tracking, payment recording, and ledger accuracy

**Steps:**

1. Navigate to `/finance`
2. **Dashboard Check:**
   - Top stats show: Total Revenue, Collected, Pending, Overdue
   - All values display correctly
   - Collection Rate % shows in trends
3. **Fee List View:**
   - Table shows all fee demands
   - Columns: Student, Description, Amount, Due Date, Status, Action
   - Status badges show: ✅ Paid (green), ⏳ Pending (yellow), ⚠️ Overdue (red)
4. **View Fee Details:**
   - Click Eye icon on any fee
   - Detail modal opens showing:
     - Student name, register #, email
     - Fee description, due date
     - 3 stat boxes: Total Due (blue), Paid (yellow/green), Balance (gray)
     - If payments exist: "Payment History" section with timeline
     - Each payment shows: method emoji, date/time, reference, amount, notes (if any)
5. **Record Payment (No Prior Payments):**
   - Click Plus icon on pending fee
   - Payment modal opens
   - Fee details box shows student, description, amount due
   - Enter payment amount (can be partial, e.g., 50% of due)
   - Select payment method: Cash / Check / Online / Bank Transfer
   - If method is not Cash: Reference field required (shows asterisk)
   - Optional: Add notes in textarea
   - Click "Record Payment"
   - Loading state on button
   - After 1-2 seconds: success message appears
   - Fee row might update status badge to pending/partial payment
6. **View Updated Ledger:**
   - Click Eye on same fee again
   - Detail modal reopens
   - Payment History now shows 1 entry with:
     - Payment method icon (💵 for cash)
     - Date and time recorded
     - Reference if entered
     - Amount in green (+₹X)
     - Notes if provided
   - "Paid" stat box updates to show amount received
   - "Balance" stat box updates to show remaining
7. **Record Second Payment (Complete Payment):**
   - Record additional payment to reach 100% of due amount
   - Submit successfully
   - Check ledger: 2 payments now shown
   - Balance bar should show 100% collected (green)
   - Fee status badge should change to "PAID"
8. **Partial Payment Test:**
   - On different fee, record payment less than total due
   - Verify Balance calculation: Due - Paid = Remaining
   - Status remains "PENDING" not "PAID"

**Network Inspection:**

- GET `/finance/fee-demands?...` → returns array of fees
- GET `/finance/payments?feeId={id}` → returns payment history
- POST `/finance/payments` → {feeId, amount, paymentMethod, reference, notes}
- Response: 201 Created

**Expected Results:**

- ✅ Fee list loads correctly
- ✅ Payment recording succeeds with validation
- ✅ Payment history displays with correct amounts/dates
- ✅ Balance calculations accurate
- ✅ Status badges update after payment
- ✅ Ledger shows all transactions
- ✅ No console errors
- ✅ API calls show correct data

**Pass/Fail:** `____`

---

### TEST 4: Real-Time Notification Delivery

**Purpose:** Verify Socket.io notifications fire on actions

**Steps:**

1. Open **2 browser windows/tabs:**
   - Window A: Main browser window (all actions here)
   - Window B: Separate window/tab (watches for notifications)
2. **Both Windows:** Ensure logged in, see token in Storage
3. **Notification Connection:**
   - In DevTools Console type: `console.log(localStorage.getItem('auth_token'))`
   - Should see token (not empty)
   - System should establish WebSocket connection
4. **Test Payment Notification:**
   - Window A: Record a payment on any fee
   - Window B: Watch notification area (bottom-right corner)
   - **Expected:** Toast notification appears
     - Message: "Payment recorded: ₹[amount] received"
     - Type: Success (green)
     - Auto-dismisses after ~10 seconds
     - OR click X to dismiss immediately
5. **Test Attendance Notification:**
   - Window A: Submit attendance for a section
   - Window B: Watch notification area
   - **Expected:** Toast notification appears
     - Message: "Attendance marked for [X] students"
     - Type: Success (green)
6. **Notification Bell (Navbar Integration):**
   - Window B: Look at navbar (top right)
   - Notification Bell icon should show badge with unread count
   - Click bell to open dropdown
   - Dropdown shows recent notifications
   - Click notification to dismiss or navigate
   - Unread count updates
7. **Notification Center (If Implemented):**
   - Should show floating notification area
   - Notifications stack above each other
   - Each has close (X) button
   - Auto-dismiss after timeout

**WebSocket Inspection:**

- DevTools → Network → WS filter
- Look for connection to `/notifications` namespace
- Should remain connected (no "closed" status)
- Messages sent should show event payloads

**Expected Results:**

- ✅ Toast notification appears within 2 seconds of action
- ✅ Content matches action (payment/attendance/etc)
- ✅ Notifications on both windows if multiple connected
- ✅ Auto-dismiss or manual dismiss works
- ✅ Notification bell shows badge count
- ✅ WebSocket remains connected
- ✅ No console errors

**Pass/Fail:** `____`

---

### TEST 5: Data Consistency Across Modules

**Purpose:** Verify changes in one module reflect in others

**Steps:**

1. **Student Created in Academics:**
   - Create student via Students page
   - Verify appears in Students list immediately
   - Navigate to Attendance page
   - Select section containing new student
   - New student appears in attendance marking list
   - ✅ Data consistent

2. **Attendance Recorded → Shows in Reports:**
   - Mark attendance for a student
   - Submit successfully
   - (If reports page exists) Navigate to attendance reports
   - Verify attendance record appears
   - ✅ Data consistent

3. **Fee Created → Visible in Finance:**
   - Create fee demand for a student
   - Navigate to Finance page
   - Student appears in fee demands table
   - Amount and dates match
   - ✅ Data consistent

4. **Payment → Updates Fee Status:**
   - Record payment on pending fee
   - Fee status changes from "Pending" to "Paid" (if 100%) or stays "Pending" (if partial)
   - Stats at top update (Collected ↑, Pending ↓)
   - ✅ Data consistent

5. **Delete Student → Cascading Effects:**
   - Delete a student from Students page
   - Verify student disappears from Attendance marking list (when that section selected)
   - If finance fees exist for that student, verify ledger still shows historical data
   - ✅ No orphaned records

**Expected Results:**

- ✅ Create operations visible immediately in related modules
- ✅ Status updates propagate
- ✅ Stats recalculate correctly
- ✅ No orphaned or inconsistent data
- ✅ No console errors

**Pass/Fail:** `____`

---

## 🐛 Known Issues & Workarounds

### Issue 1: WebSocket Connection Fails

**Symptom:** Notifications not appearing, WebSocket shows "closed" in DevTools  
**Cause:** Socket.io server not running or port mismatch  
**Fix:**

```bash
# Ensure backend running
cd n:\PROJECTS\erp
npm run start:dev
# Check port 3001 is listening
```

### Issue 2: Attendance Marking Slow

**Symptom:** Clicking student button takes 1-2 seconds to toggle  
**Cause:** API latency or state update bottleneck  
**Fix:** Check Network tab for slow API calls, may need optimization

### Issue 3: Payment Not Recording

**Symptom:** Click "Record Payment", no error but fee not updated  
**Cause:** Backend validation failing silently  
**Fix:** Check Network tab → POST `/finance/payments` → Response code (should be 201)

### Issue 4: Notifications Not Dismissing

**Symptom:** Toast stays on screen, doesn't auto-dismiss  
**Cause:** Timeout not clearing  
**Fix:** Click X to manually dismiss, check console for errors

---

## 📊 Test Results Summary

| Test # | Name                    | Status  | Issues | Notes |
| ------ | ----------------------- | ------- | ------ | ----- |
| 1      | Student Management      | ✅ / ❌ |        |       |
| 2      | Attendance Marking      | ✅ / ❌ |        |       |
| 3      | Payment Recording       | ✅ / ❌ |        |       |
| 4      | Real-Time Notifications | ✅ / ❌ |        |       |
| 5      | Data Consistency        | ✅ / ❌ |        |       |

---

## 🎬 Success Criteria

**System passes integration testing if:**

1. ✅ All 5 test scenarios complete without errors
2. ✅ Attendance marking feels instant and smooth
3. ✅ Notifications appear reliably within 2 seconds
4. ✅ Data stays consistent across all modules
5. ✅ No console errors or warnings
6. ✅ Network requests show correct status codes

**If Success Criteria Met:**
→ System is **production-ready for alpha/beta testing**  
→ Ready for user feedback cycle

---

## 📝 Notes & Observations

(Fill in after testing)

```
Observations:

Areas working well:


Areas needing improvement:


Bugs found:


Questions/Clarifications:

```

---

**Testing Instructions:**

1. Start backend: `npm run start:dev`
2. Start frontend: `npm start`
3. Login to application
4. Follow each test scenario in order
5. Mark results in table above
6. Document any issues in Notes section
7. If all pass → System is production-ready ✅
