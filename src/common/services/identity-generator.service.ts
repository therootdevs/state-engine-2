import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import { PrismaService } from '@/common/database/prisma.service';

type TxClient = any;

interface StudentIdentityInput {
  companyId: string;
  departmentId: string;
  sectionCode?: string | null;
  admissionDate?: Date;
  registrationNo?: string;
  rollNumber?: number;
}

interface EmployeeIdentityInput {
  companyId: string;
  departmentId?: string | null;
  roleType: 'FACULTY' | 'EMPLOYEE' | 'ADMIN';
}

@Injectable()
export class IdentityGeneratorService {
  constructor(private readonly prisma: PrismaService) {}

  async generateStudentIdentity(
    input: StudentIdentityInput,
    tx?: TxClient,
  ): Promise<{
    studentId: string;
    loginUsername: string;
    registrationNo: string;
    rollNumber: number;
  }> {
    const client = tx || this.prisma;
    const [company, department] = await Promise.all([
      client.company.findUnique({
        where: { id: input.companyId },
        select: { id: true, companyCode: true },
      }),
      client.department.findUnique({
        where: { id: input.departmentId },
        select: { id: true, code: true, companyId: true },
      }),
    ]);

    if (!company) {
      throw new BadRequestException('Company not found for student identity');
    }
    if (!department || department.companyId !== input.companyId) {
      throw new BadRequestException(
        'Department not found for student identity',
      );
    }

    const companyCode = this.normalizeToken(company.companyCode);
    const departmentCode = this.normalizeToken(department.code);
    const sectionToken = this.normalizeSectionToken(input.sectionCode);
    const admissionDate = input.admissionDate || new Date();
    const year2 = `${admissionDate.getFullYear()}`.slice(-2);
    const periodKey = `${admissionDate.getFullYear()}`;
    const rollScope = `${department.id}:${sectionToken}`;

    let rollNumber = input.rollNumber;
    if (!rollNumber) {
      rollNumber = await this.nextSequence(
        input.companyId,
        'STUDENT_ROLL',
        rollScope,
        periodKey,
        client,
      );
    }

    if (rollNumber <= 0) {
      throw new BadRequestException('Generated roll number is invalid');
    }

    if (input.registrationNo) {
      const existing = await client.studentProfile.findFirst({
        where: {
          companyId: input.companyId,
          registrationNo: input.registrationNo,
        },
        select: { id: true },
      });
      if (existing) {
        throw new ConflictException('Registration number already exists');
      }
    }

    const regSequence = await this.nextSequence(
      input.companyId,
      'STUDENT_REGISTRATION',
      department.id,
      periodKey,
      client,
    );

    const registrationNo =
      input.registrationNo ||
      `${year2}${companyCode}${departmentCode}${String(regSequence).padStart(3, '0')}${String(rollNumber).padStart(2, '0')}`;

    const studentId = `STU-${companyCode}-${departmentCode}-${sectionToken}-${String(rollNumber).padStart(3, '0')}`;
    const loginUsername = this.generateStudentLoginUsername(studentId);

    return {
      studentId,
      loginUsername,
      registrationNo,
      rollNumber,
    };
  }

  generateStudentLoginUsername(studentId: string) {
    return studentId.toLowerCase().replace(/[^a-z0-9-]/g, '');
  }

  async previewEmployeeIdentity(input: EmployeeIdentityInput) {
    const company = await this.prisma.company.findUnique({
      where: { id: input.companyId },
      select: { id: true, companyCode: true },
    });
    if (!company) {
      throw new BadRequestException(
        'Company not found for employee identity preview',
      );
    }

    let departmentCode = 'GEN';
    let scopeKey = 'ORG';
    if (input.departmentId) {
      const dept = await this.prisma.department.findUnique({
        where: { id: input.departmentId },
        select: { id: true, code: true, companyId: true },
      });
      if (!dept || dept.companyId !== input.companyId) {
        throw new BadRequestException(
          'Department not found for employee preview',
        );
      }
      departmentCode = this.normalizeToken(dept.code);
      scopeKey = dept.id;
    }

    const seq = await this.peekNextSequence(
      input.companyId,
      this.employeeSequenceType(input.roleType),
      scopeKey,
      '',
    );

    const companyCode = this.normalizeToken(company.companyCode);
    if (input.roleType === 'FACULTY') {
      const value = `FAC-${companyCode}-${departmentCode}-${String(seq).padStart(3, '0')}`;
      return {
        employeeId: value,
        employeeLoginId: value,
        nextNumber: seq,
        companyCode,
        departmentCode,
      };
    }
    if (input.roleType === 'ADMIN') {
      const value = `ADMIN-${companyCode}-${String(seq).padStart(3, '0')}`;
      return {
        employeeId: value,
        employeeLoginId: value,
        nextNumber: seq,
        companyCode,
        departmentCode: 'ORG',
      };
    }
    const value = `EMP-${companyCode}-${departmentCode}-${String(seq).padStart(3, '0')}`;
    return {
      employeeId: value,
      employeeLoginId: value,
      nextNumber: seq,
      companyCode,
      departmentCode,
    };
  }

  async generateEmployeeIdentity(input: EmployeeIdentityInput, tx?: TxClient) {
    const client = tx || this.prisma;
    const company = await client.company.findUnique({
      where: { id: input.companyId },
      select: { id: true, companyCode: true },
    });
    if (!company) {
      throw new BadRequestException('Company not found for employee identity');
    }

    let departmentCode = 'GEN';
    let scopeKey = 'ORG';
    if (input.departmentId) {
      const dept = await client.department.findUnique({
        where: { id: input.departmentId },
        select: { id: true, code: true, companyId: true },
      });
      if (!dept || dept.companyId !== input.companyId) {
        throw new BadRequestException(
          'Department not found for employee identity',
        );
      }
      departmentCode = this.normalizeToken(dept.code);
      scopeKey = dept.id;
    }

    const nextNumber = await this.nextSequence(
      input.companyId,
      this.employeeSequenceType(input.roleType),
      scopeKey,
      '',
      client,
    );

    const companyCode = this.normalizeToken(company.companyCode);
    let generated: string;
    if (input.roleType === 'FACULTY') {
      generated = `FAC-${companyCode}-${departmentCode}-${String(nextNumber).padStart(3, '0')}`;
    } else if (input.roleType === 'ADMIN') {
      generated = `ADMIN-${companyCode}-${String(nextNumber).padStart(3, '0')}`;
    } else {
      generated = `EMP-${companyCode}-${departmentCode}-${String(nextNumber).padStart(3, '0')}`;
    }

    return {
      employeeId: generated,
      employeeLoginId: generated,
      employeeNumber: nextNumber,
    };
  }

  async generateAdminId(companyId: string, tx?: TxClient) {
    const client = tx || this.prisma;
    const company = await client.company.findUnique({
      where: { id: companyId },
      select: { id: true, companyCode: true },
    });
    if (!company) {
      throw new BadRequestException('Company not found for admin identity');
    }
    const nextNumber = await this.nextSequence(
      companyId,
      'ADMIN_ID',
      'ORG',
      '',
      client,
    );
    const companyCode = this.normalizeToken(company.companyCode);
    return `ADMIN-${companyCode}-${String(nextNumber).padStart(3, '0')}`;
  }

  async generateInvoiceNumber(
    companyId: string,
    invoiceDate = new Date(),
    tx?: TxClient,
  ) {
    const client = tx || this.prisma;
    const company = await client.company.findUnique({
      where: { id: companyId },
      select: { id: true, companyCode: true },
    });
    if (!company) {
      throw new BadRequestException('Company not found for invoice identity');
    }
    const fy = this.financialYearToken(invoiceDate);
    const seq = await this.nextSequence(
      companyId,
      'INVOICE',
      'ORG',
      fy,
      client,
    );
    const companyCode = this.normalizeToken(company.companyCode);
    return `INV-${companyCode}-${fy}-${String(seq).padStart(4, '0')}`;
  }

  async generateReceiptNumber(
    companyId: string,
    paymentDate = new Date(),
    tx?: TxClient,
  ) {
    const client = tx || this.prisma;
    const company = await client.company.findUnique({
      where: { id: companyId },
      select: { id: true, companyCode: true },
    });
    if (!company) {
      throw new BadRequestException('Company not found for receipt identity');
    }
    const fy = this.financialYearToken(paymentDate);
    const seq = await this.nextSequence(
      companyId,
      'RECEIPT',
      'ORG',
      fy,
      client,
    );
    const companyCode = this.normalizeToken(company.companyCode);
    return `RCPT-${companyCode}-${fy}-${String(seq).padStart(5, '0')}`;
  }

  async generateRefundReceiptNumber(
    companyId: string,
    paymentDate = new Date(),
    tx?: TxClient,
  ) {
    const client = tx || this.prisma;
    const company = await client.company.findUnique({
      where: { id: companyId },
      select: { id: true, companyCode: true },
    });
    if (!company) {
      throw new BadRequestException('Company not found for refund identity');
    }
    const fy = this.financialYearToken(paymentDate);
    const seq = await this.nextSequence(
      companyId,
      'REFUND_RECEIPT',
      'ORG',
      fy,
      client,
    );
    const companyCode = this.normalizeToken(company.companyCode);
    return `RFD-${companyCode}-${fy}-${String(seq).padStart(5, '0')}`;
  }

  private employeeSequenceType(roleType: EmployeeIdentityInput['roleType']) {
    if (roleType === 'FACULTY') return 'FACULTY_ID';
    if (roleType === 'ADMIN') return 'ADMIN_ID';
    return 'EMPLOYEE_ID';
  }

  private normalizeToken(value: string) {
    return String(value || '')
      .replace(/[^a-zA-Z0-9]/g, '')
      .toUpperCase();
  }

  private normalizeSectionToken(sectionCode?: string | null) {
    const normalized = this.normalizeToken(sectionCode || '');
    if (!normalized) return 'A';
    return normalized.slice(0, 3);
  }

  private financialYearToken(date: Date) {
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const startYear = month >= 4 ? year : year - 1;
    const yy1 = `${startYear}`.slice(-2);
    const yy2 = `${startYear + 1}`.slice(-2);
    return `${yy1}${yy2}`;
  }

  private async peekNextSequence(
    companyId: string,
    identityType: string,
    scopeKey: string,
    periodKey: string,
  ) {
    const row = await (this.prisma as any).identitySequence.findUnique({
      where: {
        companyId_identityType_scopeKey_periodKey: {
          companyId,
          identityType,
          scopeKey,
          periodKey,
        },
      },
      select: { currentValue: true },
    });
    return (row?.currentValue || 0) + 1;
  }

  private async nextSequence(
    companyId: string,
    identityType: string,
    scopeKey: string,
    periodKey: string,
    client: TxClient,
  ) {
    const row = await (client as any).identitySequence.upsert({
      where: {
        companyId_identityType_scopeKey_periodKey: {
          companyId,
          identityType,
          scopeKey,
          periodKey,
        },
      },
      update: {
        currentValue: { increment: 1 },
      },
      create: {
        id: `${companyId}:${identityType}:${scopeKey}:${periodKey || 'NONE'}`,
        companyId,
        identityType,
        scopeKey,
        periodKey,
        currentValue: 1,
      },
      select: { currentValue: true },
    });
    return Number(row.currentValue);
  }
}
