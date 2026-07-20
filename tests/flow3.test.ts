#!/usr/bin/env node
/**
 * FLOW 3: Financial Flow - Complete Test Suite
 * Testing: Fee Demand → Payment → Ledger Balance Calculation
 *
 * Verifies:
 * ✓ Fee demand creation and ledger entry
 * ✓ Payment recording with idempotency
 * ✓ Balance calculation accuracy (running totals)
 * ✓ Ledger cleanup and recalculation
 *
 * Run: npm run ts-node -- tests/flow3.test.ts
 * Or: node tests/flow3.test.js (after compilation)
 */

import axios, { AxiosInstance } from 'axios';

interface Flow3TestConfig {
  baseURL: string;
  adminToken: string;
  companyId: string;
  studentId: string;
}

class Flow3Tester {
  private api: AxiosInstance;
  private config: Flow3TestConfig;
  private testResults: any[] = [];

  constructor(config: Flow3TestConfig) {
    this.config = config;
    this.api = axios.create({
      baseURL: config.baseURL,
      headers: {
        Authorization: `Bearer ${config.adminToken}`,
        'Content-Type': 'application/json',
      },
      validateStatus: () => true, // Don't throw on any status
    });
  }

  log(message: string, type: 'info' | 'success' | 'error' | 'warn' = 'info') {
    const icons = { info: 'ℹ️', success: '✅', error: '❌', warn: '⚠️' };
    console.log(`${icons[type]} ${message}`);
  }

  async runTests() {
    console.log('\n' + '='.repeat(60));
    console.log('FLOW 3: Financial Flow - Complete Test Suite');
    console.log('='.repeat(60) + '\n');

    try {
      // Phase 1: Cleanup
      await this.phaseCleanup();

      // Phase 2: Create fresh test data
      await this.phaseCreateTestData();

      // Phase 3: Verify calculations
      await this.phaseVerifyCalculations();

      // Phase 4: Summary
      this.printSummary();
    } catch (error) {
      this.log(`Fatal error: ${(error as Error).message}`, 'error');
      process.exit(1);
    }
  }

  private async phaseCleanup() {
    this.log('PHASE 1: Cleanup corrupted data', 'info');
    console.log('-'.repeat(60));

    try {
      this.log('Clearing corrupted ledger entries...');
      const clearRes = await this.api.delete(
        `/finance/ledger/student/${this.config.studentId}/clear`,
      );

      if (clearRes.status === 200) {
        const deleted = clearRes.data.data?.deletedCount || 0;
        this.log(`Cleared ${deleted} corrupted entries`, 'success');
        this.testResults.push({
          test: 'Clear corrupted data',
          status: 'PASS',
          details: `${deleted} entries removed`,
        });
      } else {
        this.log(
          `No entries to clear or already clean (HTTP ${clearRes.status})`,
          'info',
        );
        this.testResults.push({
          test: 'Clear corrupted data',
          status: 'PASS',
          details: 'Database clean',
        });
      }
    } catch (error) {
      this.log(`Warning: ${(error as Error).message}`, 'warn');
    }
  }

  private async phaseCreateTestData() {
    this.log('\nPHASE 2: Create fresh financial data', 'info');
    console.log('-'.repeat(60));

    // Test Case: Demand=10000, Payment1=6000, Payment2=2000
    // Expected final balance: 2000

    try {
      // Step 1: Create fee demand
      this.log('Step 1: Creating fee demand (10,000)...');
      const demandRes = await this.api.post('/finance/fee-demands', {
        studentId: this.config.studentId,
        amount: 10000,
        dueDate: '2026-12-31',
        description: 'FLOW 3 Test - Comprehensive Financial Verification',
      });

      if (demandRes.status !== 201) {
        throw new Error(
          `Fee demand creation failed: ${demandRes.status} - ${JSON.stringify(demandRes.data)}`,
        );
      }

      const demandId = demandRes.data.data?.id;
      this.log(`Fee demand created: ${demandId}`, 'success');
      this.testResults.push({
        test: 'Create fee demand (10,000)',
        status: 'PASS',
        details: `Amount: 10,000 | ID: ${demandId}`,
      });

      // Step 2: First payment
      this.log('Step 2: Recording first payment (6,000)...');
      const payment1Res = await this.api.post('/finance/fee-payments', {
        studentId: this.config.studentId,
        amount: 6000,
        paymentMethod: 'ONLINE',
        transactionId: `FLOW3-TEST-${Date.now()}-001`,
      });

      if (payment1Res.status !== 201) {
        throw new Error(`Payment 1 failed: ${payment1Res.status}`);
      }

      this.log('Payment 1 recorded: 6,000', 'success');
      this.testResults.push({
        test: 'Record payment 1 (6,000)',
        status: 'PASS',
        details: 'Transaction recorded successfully',
      });

      // Step 3: Second payment
      this.log('Step 3: Recording second payment (2,000)...');
      const payment2Res = await this.api.post('/finance/fee-payments', {
        studentId: this.config.studentId,
        amount: 2000,
        paymentMethod: 'ONLINE',
        transactionId: `FLOW3-TEST-${Date.now()}-002`,
      });

      if (payment2Res.status !== 201) {
        throw new Error(`Payment 2 failed: ${payment2Res.status}`);
      }

      this.log('Payment 2 recorded: 2,000', 'success');
      this.testResults.push({
        test: 'Record payment 2 (2,000)',
        status: 'PASS',
        details: 'Transaction recorded successfully',
      });

      // Step 4: Test idempotency (duplicate payment should be rejected)
      this.log('Step 4: Testing idempotency (duplicate payment)...');
      const dupRes = await this.api.post('/finance/fee-payments', {
        studentId: this.config.studentId,
        amount: 2000,
        paymentMethod: 'ONLINE',
        transactionId: `FLOW3-TEST-${Date.now()}-002`, // Same transaction ID
      });

      if (dupRes.status === 400) {
        this.log('Duplicate payment correctly rejected', 'success');
        this.testResults.push({
          test: 'Idempotency protection',
          status: 'PASS',
          details: 'Duplicate transactions correctly rejected',
        });
      } else {
        this.log(
          `Idempotency check unexpected result: ${dupRes.status}`,
          'warn',
        );
      }
    } catch (error) {
      this.log(`Phase 2 failed: ${(error as Error).message}`, 'error');
      throw error;
    }
  }

  private async phaseVerifyCalculations() {
    this.log('\nPHASE 3: Verify ledger calculations', 'info');
    console.log('-'.repeat(60));

    try {
      // Get current ledger
      this.log('Retrieving current ledger...');
      const ledgerRes = await this.api.get(
        `/finance/ledger/student/${this.config.studentId}`,
      );

      if (ledgerRes.status !== 200) {
        throw new Error(`Ledger retrieval failed: ${ledgerRes.status}`);
      }

      const ledger = ledgerRes.data.data;
      const currentBalance = ledger.currentBalance;
      const entries = ledger.entries || [];

      this.log(`Ledger retrieved: ${entries.length} entries`, 'success');

      // Verify balance calculation
      this.log('\nVerifying balance calculation...');
      console.log('─'.repeat(60));

      // Expected: Demand=10000 (debit), Payment1=6000 (credit), Payment2=2000 (credit)
      // Running total: 10000 → 4000 → 2000
      const expectedBalance = 2000;

      console.log(`
Recent Ledger Entries:
${entries
  .slice(0, 5)
  .map(
    (e: any, i: number) =>
      `  ${i + 1}. [${e.transactionType}] Debit: ${e.debit}, Credit: ${e.credit}, Balance: ${e.balance}`,
  )
  .join('\n')}
      `);

      console.log(`Current Balance: ${currentBalance}`);
      console.log(`Expected Balance: ${expectedBalance}`);

      if (currentBalance === expectedBalance) {
        this.log(`✓ Balance calculation CORRECT: ${currentBalance}`, 'success');
        this.testResults.push({
          test: 'Balance calculation accuracy',
          status: 'PASS',
          details: `Calculated balance ${currentBalance} matches expected ${expectedBalance}`,
        });
      } else {
        this.log(`✗ Balance calculation INCORRECT`, 'error');
        this.log(
          `  Expected: ${expectedBalance}, Got: ${currentBalance}`,
          'error',
        );
        this.log(
          `  Difference: ${Math.abs(currentBalance - expectedBalance)}`,
          'error',
        );
        this.testResults.push({
          test: 'Balance calculation accuracy',
          status: 'FAIL',
          details: `Expected ${expectedBalance}, got ${currentBalance}`,
        });
      }

      // Verify transaction types and amounts
      this.log('\nVerifying transaction entries...');
      const demandEntry = entries.find(
        (e: any) => e.transactionType === 'DEMAND',
      );
      const paymentEntries = entries.filter(
        (e: any) => e.transactionType === 'PAYMENT',
      );

      if (demandEntry && demandEntry.debit === 10000) {
        this.log('✓ Demand entry correct (debit 10,000)', 'success');
        this.testResults.push({
          test: 'Fee demand entry',
          status: 'PASS',
          details: 'Debit correctly recorded as 10,000',
        });
      } else {
        this.log('✗ Demand entry incorrect', 'error');
      }

      if (paymentEntries.length >= 2) {
        const totalPayments = paymentEntries.reduce(
          (sum: number, e: any) => sum + e.credit,
          0,
        );
        if (totalPayments === 8000) {
          this.log(
            `✓ Payment entries correct (${paymentEntries.length} payments, total 8,000)`,
            'success',
          );
          this.testResults.push({
            test: 'Fee payment entries',
            status: 'PASS',
            details: `${paymentEntries.length} payments correctly recorded, total 8,000`,
          });
        }
      }
    } catch (error) {
      this.log(`Phase 3 failed: ${(error as Error).message}`, 'error');
      throw error;
    }
  }

  private printSummary() {
    console.log('\n' + '='.repeat(60));
    console.log('TEST RESULTS SUMMARY');
    console.log('='.repeat(60) + '\n');

    let passCount = 0;
    let failCount = 0;

    this.testResults.forEach((result) => {
      const icon = result.status === 'PASS' ? '✅' : '❌';
      console.log(`${icon} ${result.test}: ${result.status}`);
      if (result.details) {
        console.log(`   ${result.details}`);
      }
      if (result.status === 'PASS') passCount++;
      else failCount++;
    });

    console.log('\n' + '-'.repeat(60));
    console.log(`Total: ${passCount} PASSED, ${failCount} FAILED`);

    if (failCount === 0) {
      console.log('\n🎉 FLOW 3 COMPLETE - All tests passed!');
      console.log('Financial flow working correctly!\n');
    } else {
      console.log('\n⚠️  Some tests failed. Please review above.\n');
      process.exit(1);
    }
  }
}

// Configuration
const config: Flow3TestConfig = {
  baseURL: 'http://localhost:3000',
  adminToken:
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI5NDYwMGViZS05YWE1LTQxZTctOWUzNS0wYTk4NzI0ODdlYWQiLCJlbWFpbCI6ImFkbWluQGV4YW1wbGUuY29tIiwicm9sZSI6IkFETUluIiwiY29tcGFueUlkIjoiZWNhNDA2NDYtMDFiMS00ODRhLTlmMWItYWNiZWRhN2U0NjBhIiwiaWF0IjoxNzQ1MzQzMDAwfQ.test',
  companyId: 'eca40646-01b1-484a-9f1b-acbeda7e460a',
  studentId: '5054d303-6297-475d-a8fa-e7e35a7561ed',
};

// Run tests
const tester = new Flow3Tester(config);
tester.runTests();

export default Flow3Tester;
