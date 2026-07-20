/// <reference types="jest" />
import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../../src/app.module';

/**
 * Integration Tests for ERP Backend APIs
 * Tests cross-module data flow and API endpoints sequentially
 */
describe('ERP Backend APIs - Integration Tests', () => {
  let app: INestApplication;
  let jwtToken: string;
  let testCompanyId: string;
  let testStudentId: string;
  let testSectionId: string;
  let testUserId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  /**
   * ========================================
   * PHASE 1: Authentication Setup
   * ========================================
   */
  describe('Authentication Setup', () => {
    it('should login and get JWT token', async () => {
      const response = await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: 'admin@school.com',
          password: 'password123',
        })
        .expect(200);

      expect(response.body).toHaveProperty('accessToken');
      jwtToken = response.body.accessToken;

      // Extract company ID from token or use from response
      testCompanyId = response.body.company?.id || 'company-001';
      testUserId = response.body.user?.id || 'user-001';
    });
  });

  /**
   * ========================================
   * PHASE 2: Student Profile API Tests
   * (Cross-Module Aggregation)
   * ========================================
   */
  describe('Student Profile API - Cross-Module Aggregation', () => {
    beforeAll(async () => {
      // Get a test student ID from the attendance system
      const studentsRes = await request(app.getHttpServer())
        .get('/students')
        .set('Authorization', `Bearer ${jwtToken}`)
        .expect(200);

      testStudentId = studentsRes.body?.data?.[0]?.id;
    });

    it('GET /students/profile/:id - should return complete student profile', async () => {
      const response = await request(app.getHttpServer())
        .get(`/students/profile/${testStudentId}`)
        .set('Authorization', `Bearer ${jwtToken}`)
        .expect(200);

      const profile = response.body;
      expect(profile).toHaveProperty('id');
      expect(profile).toHaveProperty('firstName');
      expect(profile).toHaveProperty('attendanceStats');
      expect(profile).toHaveProperty('feeStatus');
      expect(profile).toHaveProperty('academicStats');
      expect(profile).toHaveProperty('recentActivity');

      // Validate attendance stats
      expect(profile.attendanceStats).toHaveProperty('totalDays');
      expect(profile.attendanceStats).toHaveProperty('presentDays');
      expect(profile.attendanceStats).toHaveProperty('attendancePercentage');
      expect(profile.attendanceStats).toHaveProperty('status');
      expect(['good', 'warning', 'critical']).toContain(
        profile.attendanceStats.status,
      );

      // Validate fee status
      expect(profile.feeStatus).toHaveProperty('totalFees');
      expect(profile.feeStatus).toHaveProperty('amountPaid');
      expect(profile.feeStatus).toHaveProperty('paymentPercentage');
      expect(['CLEARED', 'CRITICAL', 'OVERDUE', 'PENDING']).toContain(
        profile.feeStatus.status,
      );

      // Validate academic stats
      expect(profile.academicStats).toHaveProperty('totalExams');
      expect(profile.academicStats).toHaveProperty('averageMarks');
      expect(['A', 'B', 'C', 'D']).toContain(
        profile.academicStats.overallGrade,
      );
    });

    it('GET /students/profile/:id/attendance-stats - should return only attendance stats', async () => {
      const response = await request(app.getHttpServer())
        .get(`/students/profile/${testStudentId}/attendance-stats`)
        .set('Authorization', `Bearer ${jwtToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('totalDays');
      expect(response.body).toHaveProperty('presentDays');
      expect(response.body).toHaveProperty('absentDays');
      expect(response.body).toHaveProperty('lateDays');
      expect(
        response.body.presentDays +
          response.body.absentDays +
          response.body.lateDays,
      ).toBeLessThanOrEqual(response.body.totalDays);
    });

    it('GET /students/profile/:id/fee-status - should return only fee status', async () => {
      const response = await request(app.getHttpServer())
        .get(`/students/profile/${testStudentId}/fee-status`)
        .set('Authorization', `Bearer ${jwtToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('totalFees');
      expect(response.body).toHaveProperty('amountPaid');
      expect(response.body).toHaveProperty('pendingFees');
      expect(response.body.amountPaid + response.body.pendingFees).toBe(
        response.body.totalFees,
      );
    });
  });

  /**
   * ========================================
   * PHASE 3: Attendance Marking API Tests
   * ========================================
   */
  describe('Attendance Marking API - 1-Screen Bulk Marking', () => {
    beforeAll(async () => {
      // Get a test section ID
      const sectionsRes = await request(app.getHttpServer())
        .get('/sections')
        .set('Authorization', `Bearer ${jwtToken}`)
        .expect(200);

      testSectionId = sectionsRes.body?.data?.[0]?.id;
    });

    it('GET /attendance/marking - should return students for marking', async () => {
      const today = new Date().toISOString().split('T')[0];
      const response = await request(app.getHttpServer())
        .get(`/attendance/marking?sectionId=${testSectionId}&date=${today}`)
        .set('Authorization', `Bearer ${jwtToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('section');
      expect(response.body).toHaveProperty('date');
      expect(Array.isArray(response.body.students)).toBe(true);

      // Each student record should have required fields
      response.body.students.forEach((student: any) => {
        expect(student).toHaveProperty('studentId');
        expect(student).toHaveProperty('name');
        expect(student).toHaveProperty('rollNumber');
        expect(student).toHaveProperty('currentStatus');
      });
    });

    it('POST /attendance/mark - should mark attendance for multiple students', async () => {
      const today = new Date().toISOString().split('T')[0];

      // First, get students to mark
      const getRes = await request(app.getHttpServer())
        .get(`/attendance/marking?sectionId=${testSectionId}&date=${today}`)
        .set('Authorization', `Bearer ${jwtToken}`)
        .expect(200);

      const students = getRes.body.students.slice(0, 3); // Mark first 3 students

      const markingData = {
        sectionId: testSectionId,
        date: today,
        records: students.map((s: any, idx: number) => ({
          studentId: s.studentId,
          status: idx === 0 ? 'PRESENT' : idx === 1 ? 'ABSENT' : 'LATE',
          remarks: `Marked ${idx}`,
        })),
      };

      const response = await request(app.getHttpServer())
        .post('/attendance/mark')
        .set('Authorization', `Bearer ${jwtToken}`)
        .send(markingData)
        .expect(201);

      expect(response.body).toHaveProperty('sessionId');
      expect(response.body).toHaveProperty('markedCount');
      expect(response.body.markedCount).toBe(3);
    });

    it('GET /attendance/history - should return attendance history', async () => {
      const response = await request(app.getHttpServer())
        .get(`/attendance/history?sectionId=${testSectionId}`)
        .set('Authorization', `Bearer ${jwtToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('sessions');
      expect(Array.isArray(response.body.sessions)).toBe(true);

      // Verify session structure
      response.body.sessions.forEach((session: any) => {
        expect(session).toHaveProperty('sessionId');
        expect(session).toHaveProperty('date');
        expect(session).toHaveProperty('presentCount');
        expect(session).toHaveProperty('absentCount');
        expect(session).toHaveProperty('attendancePercentage');
      });
    });
  });

  /**
   * ========================================
   * PHASE 4: Attendance Heatmap API Tests
   * ========================================
   */
  describe('Attendance Heatmap API - Monthly Calendar', () => {
    it('GET /attendance/heatmap - should return monthly heatmap data', async () => {
      const now = new Date();
      const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

      const response = await request(app.getHttpServer())
        .get(`/attendance/heatmap?sectionId=${testSectionId}&month=${month}`)
        .set('Authorization', `Bearer ${jwtToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('section');
      expect(response.body).toHaveProperty('heatmapDays');
      expect(response.body).toHaveProperty('studentAttendance');
      expect(response.body).toHaveProperty('statistics');

      // Verify heatmap day structure
      response.body.heatmapDays.forEach((day: any) => {
        expect(day).toHaveProperty('date');
        expect(day).toHaveProperty('attendancePercentage');
        expect(day).toHaveProperty('color');
        expect(['green', 'orange', 'red']).toContain(day.color);
      });

      // Verify student attendance structure
      response.body.studentAttendance.forEach((student: any) => {
        expect(student).toHaveProperty('studentId');
        expect(student).toHaveProperty('dailyStatus');
        expect(Array.isArray(student.dailyStatus)).toBe(true);
        expect(student).toHaveProperty('monthlyPercentage');
        expect(student).toHaveProperty('status');
        expect(['good', 'warning', 'critical']).toContain(student.status);
      });
    });

    it('GET /attendance/heatmap/summary - should return cross-section summary', async () => {
      const now = new Date();
      const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

      const response = await request(app.getHttpServer())
        .get(`/attendance/heatmap/summary?month=${month}`)
        .set('Authorization', `Bearer ${jwtToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('month');
      expect(response.body).toHaveProperty('sections');
      expect(response.body).toHaveProperty('companyAverage');

      // Each section should have statistics
      response.body.sections.forEach((section: any) => {
        expect(section).toHaveProperty('sectionId');
        expect(section).toHaveProperty('averageAttendance');
        expect(section).toHaveProperty('studentCount');
        expect(section).toHaveProperty('goodStatus');
        expect(section).toHaveProperty('warningStatus');
        expect(section).toHaveProperty('criticalStatus');
      });
    });
  });

  /**
   * ========================================
   * PHASE 5: Finance Defaulters API Tests
   * ========================================
   */
  describe('Finance Defaulters API - Tracking & Alerts', () => {
    it('GET /finance/defaulters - should return list of defaulters', async () => {
      const response = await request(app.getHttpServer())
        .get('/finance/defaulters')
        .set('Authorization', `Bearer ${jwtToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('defaulters');
      expect(response.body).toHaveProperty('statistics');
      expect(Array.isArray(response.body.defaulters)).toBe(true);

      // Verify defaulter structure
      response.body.defaulters.forEach((defaulter: any) => {
        expect(defaulter).toHaveProperty('studentId');
        expect(defaulter).toHaveProperty('studentName');
        expect(defaulter).toHaveProperty('totalOutstanding');
        expect(defaulter).toHaveProperty('daysOverdue');
        expect(defaulter).toHaveProperty('category');
        expect(['CRITICAL', 'WARNING', 'DUE']).toContain(defaulter.category);
      });

      // Verify statistics
      expect(response.body.statistics).toHaveProperty('totalDefaulters');
      expect(response.body.statistics).toHaveProperty('criticalCount');
      expect(response.body.statistics).toHaveProperty('warningCount');
      expect(response.body.statistics).toHaveProperty('dueCount');
    });

    it('GET /finance/defaulters/report - should return detailed analysis', async () => {
      const response = await request(app.getHttpServer())
        .get('/finance/defaulters/report')
        .set('Authorization', `Bearer ${jwtToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('reportPeriod');
      expect(response.body).toHaveProperty('summary');
      expect(response.body).toHaveProperty('byStatus');
      expect(response.body).toHaveProperty('topDefaulters');
      expect(response.body).toHaveProperty('insights');

      // Verify categorization
      expect(response.body.byStatus).toHaveProperty('CRITICAL');
      expect(response.body.byStatus).toHaveProperty('WARNING');
      expect(response.body.byStatus).toHaveProperty('DUE');
    });

    it('POST /finance/send-reminder - should send payment reminder', async () => {
      // First get a defaulter
      const defaultersRes = await request(app.getHttpServer())
        .get('/finance/defaulters')
        .set('Authorization', `Bearer ${jwtToken}`)
        .expect(200);

      if (defaultersRes.body.defaulters.length > 0) {
        const studentId = defaultersRes.body.defaulters[0].studentId;

        const response = await request(app.getHttpServer())
          .post('/finance/send-reminder')
          .set('Authorization', `Bearer ${jwtToken}`)
          .send({
            studentId,
            reminderType: 'EMAIL',
            message: 'Please remit your fee',
          })
          .expect(200);

        expect(response.body).toHaveProperty('success');
        expect(response.body).toHaveProperty('studentId');
        expect(response.body).toHaveProperty('reminderType');
      }
    });
  });

  /**
   * ========================================
   * PHASE 6: Finance Ledger API Tests
   * ========================================
   */
  describe('Finance Ledger API - Audit Trail & Transactions', () => {
    let paymentId: string;

    it('GET /finance/ledger - should return student ledger', async () => {
      const response = await request(app.getHttpServer())
        .get(`/finance/ledger?studentId=${testStudentId}`)
        .set('Authorization', `Bearer ${jwtToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('studentId');
      expect(response.body).toHaveProperty('records');
      expect(Array.isArray(response.body.records)).toBe(true);

      // Verify transaction structure
      response.body.records.forEach((record: any) => {
        expect(record).toHaveProperty('id');
        expect(record).toHaveProperty('date');
        expect(record).toHaveProperty('type');
        expect(record).toHaveProperty('debit');
        expect(record).toHaveProperty('credit');
        expect(record).toHaveProperty('balance');
      });
    });

    it('POST /finance/ledger/payment - should record a payment', async () => {
      const response = await request(app.getHttpServer())
        .post('/finance/ledger/payment')
        .set('Authorization', `Bearer ${jwtToken}`)
        .send({
          studentId: testStudentId,
          amount: 5000,
          paymentMethod: 'BANK_TRANSFER',
          referenceNo: `TEST-${Date.now()}`,
          paymentDate: new Date().toISOString().split('T')[0],
          remarks: 'Test payment',
        })
        .expect(201);

      expect(response.body).toHaveProperty('paymentId');
      expect(response.body).toHaveProperty('amount');
      expect(response.body.amount).toBe(5000);
      expect(response.body).toHaveProperty('status');
      paymentId = response.body.paymentId;
    });

    it('POST /finance/ledger/fee-demand - should record a fee charge', async () => {
      const response = await request(app.getHttpServer())
        .post('/finance/ledger/fee-demand')
        .set('Authorization', `Bearer ${jwtToken}`)
        .send({
          studentId: testStudentId,
          amount: 10000,
          particulars: 'Tuition Fee - Test Month',
          dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
            .toISOString()
            .split('T')[0],
          feeType: 'TUITION',
        })
        .expect(201);

      expect(response.body).toHaveProperty('demandId');
      expect(response.body).toHaveProperty('amount');
      expect(response.body).toHaveProperty('status');
      expect(response.body.status).toBe('PENDING');
    });

    it('GET /finance/ledger/:id/audit-trail - should return transaction audit trail', async () => {
      if (!paymentId) {
        // Record a payment first
        const paymentRes = await request(app.getHttpServer())
          .post('/finance/ledger/payment')
          .set('Authorization', `Bearer ${jwtToken}`)
          .send({
            studentId: testStudentId,
            amount: 2000,
            paymentMethod: 'CASH',
            referenceNo: `TEST2-${Date.now()}`,
            paymentDate: new Date().toISOString().split('T')[0],
          })
          .expect(201);

        paymentId = paymentRes.body.paymentId;
      }

      const response = await request(app.getHttpServer())
        .get(`/finance/ledger/${paymentId}/audit-trail`)
        .set('Authorization', `Bearer ${jwtToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('transactionId');
      expect(response.body).toHaveProperty('auditTrail');
      expect(Array.isArray(response.body.auditTrail)).toBe(true);

      // Verify audit entry
      response.body.auditTrail.forEach((entry: any) => {
        expect(entry).toHaveProperty('action');
        expect(entry).toHaveProperty('userId');
        expect(entry).toHaveProperty('userName');
        expect(entry).toHaveProperty('timestamp');
      });
    });

    it('GET /finance/ledger/summary - should return company-wide finance summary', async () => {
      const response = await request(app.getHttpServer())
        .get('/finance/ledger/summary')
        .set('Authorization', `Bearer ${jwtToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('companyName');
      expect(response.body).toHaveProperty('financialSummary');
      expect(response.body.financialSummary).toHaveProperty('totalStudents');
      expect(response.body.financialSummary).toHaveProperty('totalFees');
      expect(response.body.financialSummary).toHaveProperty('totalPayments');
      expect(response.body.financialSummary).toHaveProperty(
        'collectionPercentage',
      );
    });
  });

  /**
   * ========================================
   * PHASE 7: Students Enhanced API Tests
   * ========================================
   */
  describe('Students Enhanced API - Search, Filter, Dashboard', () => {
    it('GET /students/enhanced/list - should return filtered students', async () => {
      const response = await request(app.getHttpServer())
        .get('/students/enhanced/list?search=&skip=0&take=10')
        .set('Authorization', `Bearer ${jwtToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('data');
      expect(response.body).toHaveProperty('meta');
      expect(Array.isArray(response.body.data)).toBe(true);

      // Verify student structure
      response.body.data.forEach((student: any) => {
        expect(student).toHaveProperty('id');
        expect(student).toHaveProperty('firstName');
        expect(student).toHaveProperty('registrationNo');
        expect(student).toHaveProperty('email');
      });

      // Verify pagination metadata
      expect(response.body.meta).toHaveProperty('total');
      expect(response.body.meta).toHaveProperty('skip');
      expect(response.body.meta).toHaveProperty('take');
    });

    it('GET /students/enhanced/list - should filter by search term', async () => {
      const response = await request(app.getHttpServer())
        .get('/students/enhanced/list?search=john')
        .set('Authorization', `Bearer ${jwtToken}`)
        .expect(200);

      expect(Array.isArray(response.body.data)).toBe(true);
      // All results should contain "john" in name or email
      response.body.data.forEach((student: any) => {
        const matchesSearch =
          student.firstName?.toLowerCase().includes('john') ||
          student.lastName?.toLowerCase().includes('john') ||
          student.email?.toLowerCase().includes('john');
        expect(matchesSearch).toBe(true);
      });
    });

    it('GET /students/enhanced/dashboard - should return dashboard statistics', async () => {
      const response = await request(app.getHttpServer())
        .get('/students/enhanced/dashboard')
        .set('Authorization', `Bearer ${jwtToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('totalStudents');
      expect(response.body).toHaveProperty('activeStudents');
      expect(response.body).toHaveProperty('inactiveStudents');
      expect(response.body).toHaveProperty('newThisMonth');
      expect(response.body).toHaveProperty('departmentDistribution');

      // Verify department distribution
      expect(Array.isArray(response.body.departmentDistribution)).toBe(true);
      response.body.departmentDistribution.forEach((dept: any) => {
        expect(dept).toHaveProperty('department');
        expect(dept).toHaveProperty('studentCount');
        expect(dept).toHaveProperty('percentage');
      });
    });

    it('GET /students/enhanced/filter-options - should return dropdown options', async () => {
      const response = await request(app.getHttpServer())
        .get('/students/enhanced/filter-options')
        .set('Authorization', `Bearer ${jwtToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('departments');
      expect(response.body).toHaveProperty('sections');
      expect(response.body).toHaveProperty('admissionYears');

      // Verify structure
      expect(Array.isArray(response.body.departments)).toBe(true);
      expect(Array.isArray(response.body.sections)).toBe(true);
      expect(Array.isArray(response.body.admissionYears)).toBe(true);

      response.body.departments.forEach((dpt: any) => {
        expect(dpt).toHaveProperty('id');
        expect(dpt).toHaveProperty('name');
      });
    });

    it('GET /students/enhanced/:id/quick-stats - should return student quick stats', async () => {
      const response = await request(app.getHttpServer())
        .get(`/students/enhanced/${testStudentId}/quick-stats`)
        .set('Authorization', `Bearer ${jwtToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('student');
      expect(response.body).toHaveProperty('enrollments');
      expect(response.body).toHaveProperty('attendancePercentage');
      expect(response.body).toHaveProperty('feeStatus');

      // Verify student info
      expect(response.body.student).toHaveProperty('id');
      expect(response.body.student).toHaveProperty('firstName');
      expect(response.body.student).toHaveProperty('email');

      // Verify enrollment array
      expect(Array.isArray(response.body.enrollments)).toBe(true);
    });
  });

  /**
   * ========================================
   * PHASE 8: Error Handling & Edge Cases
   * ========================================
   */
  describe('Error Handling & Edge Cases', () => {
    it('should return 404 for non-existent student', async () => {
      await request(app.getHttpServer())
        .get('/students/profile/non-existent-id')
        .set('Authorization', `Bearer ${jwtToken}`)
        .expect(404);
    });

    it('should return 401 without authentication token', async () => {
      await request(app.getHttpServer())
        .get('/students/profile/any-id')
        .expect(401);
    });

    it('should return 400 for invalid query parameters', async () => {
      await request(app.getHttpServer())
        .get('/attendance/heatmap?sectionId=invalid&month=invalid-month')
        .set('Authorization', `Bearer ${jwtToken}`)
        .expect(400);
    });

    it('should prevent unauthorized role access', async () => {
      // This assumes STUDENT role cannot access defaulters list
      const studentToken = await getTokenForRole('STUDENT');

      await request(app.getHttpServer())
        .get('/finance/defaulters')
        .set('Authorization', `Bearer ${studentToken}`)
        .expect(403);
    });
  });
});

/**
 * Helper function to get token for specific role
 */
async function getTokenForRole(role: string): Promise<string> {
  // This would need to be implemented based on your auth system
  return 'mock-token';
}
