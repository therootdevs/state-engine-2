# 🎬 Quick Integration Testing Checklist

**Start here:** Verify system is running, then test each flow.

---

## ✅ PRE-TEST (5 minutes)

- [ ] **Backend Running:** 
  ```bash
  cd n:\PROJECTS\erp
  npm run start:dev
  # Should see: "Listening on port 3001"
  ```

- [ ] **Frontend Running:**
  ```bash  
  cd n:\PROJECTS\erp\frontend
  npm start
  # Should open http://localhost:3000
  ```

- [ ] **Login:** Create or use existing admin account
- [ ] **DevTools Open:** F12 → Network tab active
- [ ] **WebSocket Check:** DevTools → Network → WS filter (should see `/socket.io` connection)

---

## 🧪 QUICK TEST FLOWS (30 minutes total)

### Test 1: Fast Student CRUD (5 min)
- [ ] Go to `/students`
- [ ] **Create:** Click "Add Student" → Fill form → Submit
  - Verify appears in table immediately (no refresh needed)
  - Check Network tab: `POST /students` → 201 status
- [ ] **Search:** Type in search box → Results appear within 1 second  
- [ ] **Filter:** Select Department filter → Table updates
- [ ] **View:** Click Eye icon → Modal shows details
- [ ] **Delete:** Click Trash → Confirm → Disappears

**Expected:** Instant UI feedback, no errors in Console  
**Result:** ✅ Pass / ❌ Fail

---

### Test 2: Attendance Marking Speed (5 min)
- [ ] Go to `/attendance`
- [ ] Select a Section from dropdown
  - Students list appears immediately
- [ ] **Click-to-toggle:** 
  - Click first student button
  - Status flips: green → red → yellow → green (instant, no lag)
  - Repeat 5 times - should feel smooth
- [ ] **Bulk Mark:** Click "Mark All Present" → All turn green instantly
- [ ] **Change One:** Click one student to mark absent → Green becomes red
  - Stats update: "X-1 present, 1 absent"
- [ ] **Submit:** 
  - Click "Submit Attendance"
  - Loading state appears on button
  - After ~2 seconds: Green success message "Attendance submitted successfully!"
  - Form clears, ready for next section

**Expected:** All interactions instant (< 100ms), no visible lag  
**Result:** ✅ Pass / ❌ Fail

---

### Test 3: Payment Flow & Ledger (10 min)
- [ ] Go to `/finance`
- [ ] **View Fees Table:**
  - Stats at top: Total Revenue, Collected, Pending, Overdue
  - Fee list shows students with status badges
- [ ] **Record Payment:**
  - Click Plus icon on any "Pending" fee
  - Payment modal opens
  - Enter amount (try partial: 50% of due)
  - Select payment method (try "Online")
  - Reference field becomes required (shows asterisk)
  - Enter reference number
  - Click "Record Payment" → Success message
  - Check Network: `POST /finance/payments` → 201 status
- [ ] **View Payment History:**
  - Click Eye icon on same fee
  - Detail modal opens
  - "Payment History" section shows:
    - 🌐 Online  
    - Date/time recorded
    - Reference number shown
    - Amount in green: +₹[amount]
  - Paid amount updates in top stat box
  - Balance recalculates correctly
- [ ] **Add Second Payment:**
  - Record another payment to reach 100% of amount due
  - Ledger shows 2 entries now
  - Status badge changes to "PAID"

**Expected:** Ledger accurate, calculations correct, no errors  
**Result:** ✅ Pass / ❌ Fail

---

### Test 4: Real-Time Notifications (5 min)
- [ ] **Open 2 Windows:**
  - Window A: Main browser (do actions here)
  - Window B: Also logged in (watch for notifications)
- [ ] **Record Payment (Window A):**
  - Go to Finance
  - Record any payment
  - Submit successfully
- [ ] **Check Window B:**
  - Should see toast notification in bottom-right corner within 2 seconds
  - Shows: ✅ "Payment recorded: ₹[amount]"
  - Auto-dismisses after 10 seconds OR click X to close
- [ ] **Notification Bell:**
  - Top-right corner of navbar
  - Should show badge with unread count (e.g., "1")
  - Click bell → Dropdown shows notification
  - Notification type is "payment" or similar

**Expected:** Notifications appear reliably, WebSocket stays connected  
**Result:** ✅ Pass / ❌ Fail

---

### Test 5: Data Consistency (5 min)
- [ ] **Create Student → Should appear everywhere:**
  - Create student via Students page
  - Go to Attendance page
  - Select section
  - New student appears in marking list ✔️
- [ ] **Record Attendance → Updates stats:**
  - Mark attendance
  - Submit successfully  
  - (If reports exist) Check reports page - attendance appears ✔️
- [ ] **Record Payment → Updates Fee:**
  - Record payment on pending fee
  - Fee row updates status to "PAID" (or "PARTIAL")
  - Collection % in stats increases ✔️

**Expected:** Changes visible across all modules immediately  
**Result:** ✅ Pass / ❌ Fail

---

## 🔴 If Something Fails

**Payment modal won't open:**
- Check Console for errors (F12)
- Check Network tab - any 404 or 500 responses?
- Verify fee status is not already "PAID"

**Attendance won't submit:**
- Check if section is selected (required)
- Check if any students are loaded
- Check Network → POST should go to `/attendance` (not `/attendance/sessions`)

**Notifications not appearing:**
- Check if Socket.io connected: DevTools → Network → WS tab
- Should see connection to `/socket.io`
- If closed/error: Backend might not be running

**Data not updating:**
- Hard refresh page (Ctrl+Shift+R on Windows)
- Check Network tab for failed API calls
- Look for 401/403 errors (auth issues)

---

## ✅ FINAL VERIFICATION

If all 5 tests pass:

```
✅ Student Management: WORKING
✅ Attendance Marking: WORKING  
✅ Payment Recording: WORKING
✅ Real-Time Notifications: WORKING
✅ Data Consistency: WORKING

→ SYSTEM INTEGRATION: ✅ SUCCESS
```

**System is production-ready for alpha testing with real users**

---

## 📝 Issues Found

(Document here as you test)

```
1. 


2. 


3. 

```

---

**Time to Complete All Tests:** ~30 minutes  
**Go/No-Go Decision:** 🟢 / 🔴
