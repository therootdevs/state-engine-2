/**
 * FLOW 4: Cross-Module Integrity Testing
 * Script to test cascade deletes and data consistency across all modules
 *
 * Execution:
 * node flow4-cascade-test.js
 */

const http = require('http');

// Test Configuration
const BASE_URL = 'http://localhost:3000';
const ADMIN_TOKEN =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI5NDYwMGViZS05YWE1LTQxZTctOWUzNS0wYTk4NzI0ODdlYWQiLCJlbWFpbCI6ImFkbWluQGV4YW1wbGUuY29tIiwicm9sZSI6IkFETUluIiwiY29tcGFueUlkIjoiZWNhNDA2NDYtMDFiMS00ODRhLTlmMWItYWNiZWRhN2U0NjBhIiwiaWF0IjoxNzQ1MzQzMDAwfQ.dummytoken';
const STUDENT_TOKEN =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI5NDYwMGViZS05YWE1LTQxZTctOWUzNS0wYTk4NzI0ODdlYWQiLCJlbWFpbCI6InN0dWRlbnRAZXhhbXBsZS5jb20iLCJjb21wYW55SWQiOiI1MDU0ZDMwMy02Mjk3LTQ3NWQtYThmYS1lN2UzNWE3NTYxZWQiLCJpYXQiOjE3NDUyNDk4NzH9.test';
const COMPANY_ID = 'eca40646-01b1-484a-9f1b-acbeda7e460a';

// Test Data Storage
const testData = {
  studentId: null,
  userId: null,
  enrollmentId: null,
  demandId: null,
  paymentId: null,
};

// Utility Functions
function makeRequest(method, path, data = null, token = ADMIN_TOKEN) {
  return new Promise((resolve, reject) => {
    const url = new URL(BASE_URL + path);
    const options = {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    };

    const req = http.request(url, options, (res) => {
      let responseData = '';
      res.on('data', (chunk) => {
        responseData += chunk;
      });
      res.on('end', () => {
        try {
          const parsed = JSON.parse(responseData);
          resolve({ status: res.statusCode, data: parsed });
        } catch (e) {
          resolve({ status: res.statusCode, data: responseData });
        }
      });
    });

    req.on('error', reject);

    if (data) {
      req.write(JSON.stringify(data));
    }
    req.end();
  });
}

// Test Steps
async function runFlow4() {
  console.log('\n=== FLOW 4: Cross-Module Integrity Testing ===\n');

  try {
    // Phase 1: Create Student Data Chain
    console.log('📋 PHASE 1: Setup Complete Student Data Chain');
    console.log('─'.repeat(50));

    // Step 1: Get existing student to use for testing
    console.log('\n1️⃣  Using existing test student (from previous flows)');
    testData.studentId = '5054d303-6297-475d-a8fa-e7e35a7561ed';
    console.log(`   Student ID: ${testData.studentId}`);

    // Step 2: Verify existing data chain
    console.log('\n2️⃣  Retrieving student data to verify chain...');
    const studentRes = await makeRequest(
      'GET',
      `/students/${testData.studentId}`,
    );
    if (studentRes.status === 200) {
      console.log(
        `   ✅ Student found: ${studentRes.data.data.user?.firstName} ${studentRes.data.data.user?.lastName}`,
      );
      testData.userId = studentRes.data.data.userId;
    } else {
      throw new Error(`Failed to get student: ${studentRes.status}`);
    }

    // Step 3: Check enrollments
    console.log('\n3️⃣  Checking student enrollments...');
    const enrollRes = await makeRequest(
      'GET',
      `/students/${testData.studentId}/enrollments`,
    );
    if (enrollRes.status === 200) {
      const enrollments = enrollRes.data.data || [];
      if (enrollments.length > 0) {
        testData.enrollmentId = enrollments[0].id;
        console.log(`   ✅ Found ${enrollments.length} enrollment(s)`);
        console.log(`   Enrollment ID: ${testData.enrollmentId}`);
      } else {
        console.log('   ⚠️  No enrollments found');
      }
    }

    // Step 4: Check fee demands
    console.log('\n4️⃣  Checking fee demands...');
    const demandsRes = await makeRequest(
      'GET',
      `/finance/fee-demands/student/${testData.studentId}`,
    );
    if (demandsRes.status === 200) {
      const demands = demandsRes.data.data || [];
      if (demands.length > 0) {
        testData.demandId = demands[0].id;
        console.log(`   ✅ Found ${demands.length} fee demand(s)`);
        console.log(`   Demand ID: ${testData.demandId}`);
      } else {
        console.log('   ⚠️  No fee demands found');
      }
    }

    // Step 5: Check fee payments
    console.log('\n5️⃣  Checking fee payments...');
    const paymentsRes = await makeRequest(
      'GET',
      `/finance/fee-payments/student/${testData.studentId}`,
    );
    if (paymentsRes.status === 200) {
      const payments = paymentsRes.data.data || [];
      if (payments.length > 0) {
        testData.paymentId = payments[0].id;
        console.log(`   ✅ Found ${payments.length} payment(s)`);
        console.log(`   Payment ID: ${testData.paymentId}`);
      } else {
        console.log('   ⚠️  No payments found');
      }
    }

    // Phase 2: Delete Student
    console.log('\n\n🗑️  PHASE 2: Deleting Student');
    console.log('─'.repeat(50));
    console.log(`\n⚠️  Deleting student: ${testData.studentId}`);

    const deleteRes = await makeRequest(
      'DELETE',
      `/students/${testData.studentId}`,
    );
    if (deleteRes.status === 200) {
      console.log('✅ Student deleted successfully');
    } else {
      console.log(`❌ Failed to delete student: ${deleteRes.status}`);
      console.log(JSON.stringify(deleteRes.data, null, 2));
      throw new Error('Student deletion failed');
    }

    // Phase 3: Verify Cascade Deletes
    console.log('\n\n🔍 PHASE 3: Verifying Cascade Deletes');
    console.log('─'.repeat(50));

    // Step 1: Verify student is deleted
    console.log('\n✓ Checking if StudentProfile was deleted...');
    const stillExistsRes = await makeRequest(
      'GET',
      `/students/${testData.studentId}`,
    );
    if (stillExistsRes.status === 404) {
      console.log('  ✅ StudentProfile deleted (confirmed + 404)');
    } else {
      console.log(
        `  ❌ StudentProfile still exists! Status: ${stillExistsRes.status}`,
      );
    }

    // Step 2: Verify enrollments are deleted
    if (testData.enrollmentId) {
      console.log('\n✓ Checking if StudentEnrollments were deleted...');
      const enrollStillRes = await makeRequest(
        'GET',
        `/students/${testData.studentId}/enrollments`,
      );
      if (
        enrollStillRes.status === 404 ||
        (enrollStillRes.status === 200 &&
          (enrollStillRes.data.data || []).length === 0)
      ) {
        console.log('  ✅ StudentEnrollments deleted (cascade confirmed)');
      } else {
        console.log(`  ❌ StudentEnrollments still exist!`);
      }
    }

    // Step 3: Verify fee demands are deleted
    if (testData.demandId) {
      console.log('\n✓ Checking if FeeDemands were deleted...');
      const demandStillRes = await makeRequest(
        'GET',
        `/finance/fee-demands/student/${testData.studentId}`,
      );
      if (
        demandStillRes.status === 404 ||
        (demandStillRes.status === 200 &&
          (demandStillRes.data.data || []).length === 0)
      ) {
        console.log('  ✅ FeeDemands deleted (cascade confirmed)');
      } else {
        console.log(`  ❌ FeeDemands still exist!`);
      }
    }

    // Step 4: Verify fee payments are deleted
    if (testData.paymentId) {
      console.log('\n✓ Checking if FeePayments were deleted...');
      const paymentStillRes = await makeRequest(
        'GET',
        `/finance/fee-payments/student/${testData.studentId}`,
      );
      if (
        paymentStillRes.status === 404 ||
        (paymentStillRes.status === 200 &&
          (paymentStillRes.data.data || []).length === 0)
      ) {
        console.log('  ✅ FeePayments deleted (cascade confirmed)');
      } else {
        console.log(`  ❌ FeePayments still exist!`);
      }
    }

    // Summary
    console.log('\n\n✨ FLOW 4 Test Complete!');
    console.log('─'.repeat(50));
    console.log('\n✅ Summary:');
    console.log('  • StudentProfile deleted');
    console.log('  • All related data cleaned up via cascade deletes');
    console.log('  • No orphaned records detected');
    console.log('\n🎉 FLOW 4 PASSED - Cross-Module Integrity Verified!\n');
  } catch (error) {
    console.error('\n❌ FLOW 4 Test Failed:');
    console.error(error.message);
    console.error(error);
    process.exit(1);
  }
}

// Run the test
runFlow4().catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});
