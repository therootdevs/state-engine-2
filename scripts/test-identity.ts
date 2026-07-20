import { NestFactory } from '@nestjs/core';
import { AppModule } from '@/app.module';
import { PrismaService } from '@/common/database/prisma.service';
import { IdentityGeneratorService } from '@/common/services/identity-generator.service';
import { v4 as uuidv4 } from 'uuid';

function assertCondition(condition: unknown, message: string) {
  if (!condition) {
    throw new Error(message);
  }
}

async function run() {
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: false,
  });

  let tempBranchId: string | null = null;
  let tempDepartmentId: string | null = null;

  try {
    const prisma = app.get(PrismaService);
    const identity = app.get(IdentityGeneratorService);

    const company = await prisma.company.findFirst({
      select: { id: true, companyCode: true },
    });
    assertCondition(company, 'No company found for identity test');

    let department = await prisma.department.findFirst({
      where: { companyId: company!.id },
      select: { id: true, code: true },
    });

    if (!department) {
      tempBranchId = uuidv4();
      tempDepartmentId = uuidv4();
      await prisma.branch.create({
        data: {
          id: tempBranchId,
          companyId: company!.id,
          name: 'Temp Identity Branch',
          code: `TMPB-${Date.now()}`,
        } as any,
      });
      await prisma.department.create({
        data: {
          id: tempDepartmentId,
          companyId: company!.id,
          branchId: tempBranchId,
          name: 'Temp Identity Department',
          code: `TMPD${Date.now().toString().slice(-4)}`,
          isActive: true,
        } as any,
      });
      department = { id: tempDepartmentId, code: 'TMPD' };
    }

    const studentIdentity = await identity.generateStudentIdentity({
      companyId: company!.id,
      departmentId: department.id,
      sectionCode: 'A',
      admissionDate: new Date(),
    });
    assertCondition(
      /^STU-[A-Z0-9]+-[A-Z0-9]+-[A-Z0-9]+-\d{3}$/.test(
        studentIdentity.studentId,
      ),
      `Invalid student ID format: ${studentIdentity.studentId}`,
    );
    assertCondition(
      /^\d{2}[A-Z0-9]+[A-Z0-9]+\d{5}$/.test(studentIdentity.registrationNo),
      `Invalid registration number format: ${studentIdentity.registrationNo}`,
    );
    assertCondition(
      studentIdentity.rollNumber > 0,
      `Invalid roll number: ${studentIdentity.rollNumber}`,
    );

    const employeeIdentity = await prisma.$transaction((tx) =>
      identity.generateEmployeeIdentity(
        {
          companyId: company!.id,
          departmentId: department.id,
          roleType: 'FACULTY',
        },
        tx,
      ),
    );
    assertCondition(
      /^FAC-[A-Z0-9]+-[A-Z0-9]+-\d{3}$/.test(employeeIdentity.employeeId),
      `Invalid faculty ID format: ${employeeIdentity.employeeId}`,
    );

    const adminId = await prisma.$transaction((tx) =>
      identity.generateAdminId(company!.id, tx),
    );
    assertCondition(
      /^ADMIN-[A-Z0-9]+-\d{3}$/.test(adminId),
      `Invalid admin ID format: ${adminId}`,
    );

    const invoiceNo = await prisma.$transaction((tx) =>
      identity.generateInvoiceNumber(company!.id, new Date(), tx),
    );
    assertCondition(
      /^INV-[A-Z0-9]+-\d{4}-\d{4}$/.test(invoiceNo),
      `Invalid invoice format: ${invoiceNo}`,
    );

    const receiptNo = await prisma.$transaction((tx) =>
      identity.generateReceiptNumber(company!.id, new Date(), tx),
    );
    assertCondition(
      /^RCPT-[A-Z0-9]+-\d{4}-\d{5}$/.test(receiptNo),
      `Invalid receipt format: ${receiptNo}`,
    );

    const refundNo = await prisma.$transaction((tx) =>
      identity.generateRefundReceiptNumber(company!.id, new Date(), tx),
    );
    assertCondition(
      /^RFD-[A-Z0-9]+-\d{4}-\d{5}$/.test(refundNo),
      `Invalid refund receipt format: ${refundNo}`,
    );

    const sequenceCount = await (prisma as any).identitySequence.count({
      where: { companyId: company!.id },
    });
    assertCondition(sequenceCount > 0, 'No identity sequences were persisted');

    console.log(
      JSON.stringify(
        {
          ok: true,
          message: 'Identity generation assertions passed',
          sample: {
            studentId: studentIdentity.studentId,
            registrationNo: studentIdentity.registrationNo,
            employeeId: employeeIdentity.employeeId,
            adminId,
            invoiceNo,
            receiptNo,
            refundNo,
          },
          sequenceCount,
        },
        null,
        2,
      ),
    );
  } finally {
    const prisma = app.get(PrismaService);
    if (tempDepartmentId) {
      await prisma.department.delete({ where: { id: tempDepartmentId } });
    }
    if (tempBranchId) {
      await prisma.branch.delete({ where: { id: tempBranchId } });
    }
    await app.close();
  }
}

run().catch((error) => {
  console.error('Identity test failed:', error);
  process.exit(1);
});
