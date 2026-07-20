import {
  PrismaClient,
  type EmployeeProfile,
  type StudentProfile,
  type AdmissionApplicationStatus,
} from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';

const prisma = new PrismaClient();

async function ensureUserRole(
  userId: string,
  roleId: string,
  companyId: string,
) {
  const existing = await prisma.userRoleAssignment.findFirst({
    where: { userId, roleId, companyId },
  });

  if (!existing) {
    await prisma.userRoleAssignment.create({
      data: {
        id: uuidv4(),
        userId,
        roleId,
        companyId,
      },
    });
  }
}

async function main() {
  console.log('🌱 Starting seeding...');

  let company = await prisma.company.findUnique({
    where: { email: 'contact@globaledu.com' },
  });

  if (!company) {
    company = await prisma.company.create({
      data: {
        id: uuidv4(),
        name: 'Global Education Institute, Pune',
        email: 'contact@globaledu.com',
        phone: '+91-20-4001-9000',
        website: 'https://globaledu.in',
        address: 'Survey No. 27, Hinjawadi Phase 1',
        city: 'Pune',
        state: 'Maharashtra',
        postalCode: '411057',
        country: 'India',
      },
    });
    console.log(`✅ Company created: ${company.name}`);
  } else {
    company = await prisma.company.update({
      where: { id: company.id },
      data: {
        name: 'Global Education Institute, Pune',
        phone: '+91-20-4001-9000',
        website: 'https://globaledu.in',
        address: 'Survey No. 27, Hinjawadi Phase 1',
        city: 'Pune',
        state: 'Maharashtra',
        postalCode: '411057',
        country: 'India',
      },
    });
    console.log(`✅ Company already exists: ${company.name}`);
  }

  let adminRole = await prisma.role.findUnique({
    where: { name: 'ADMIN' },
  });
  if (!adminRole) {
    adminRole = await prisma.role.create({
      data: {
        id: uuidv4(),
        name: 'ADMIN',
        description: 'System Administrator with full access',
        permissions: ['*'],
        companyId: company.id,
      },
    });
  }

  let facultyRole = await prisma.role.findUnique({
    where: { name: 'FACULTY' },
  });
  if (!facultyRole) {
    facultyRole = await prisma.role.create({
      data: {
        id: uuidv4(),
        name: 'FACULTY',
        description: 'Faculty member',
        permissions: ['read:students', 'read:timetable', 'write:attendance'],
        companyId: company.id,
      },
    });
  }

  let studentRole = await prisma.role.findUnique({
    where: { name: 'STUDENT' },
  });
  if (!studentRole) {
    studentRole = await prisma.role.create({
      data: {
        id: uuidv4(),
        name: 'STUDENT',
        description: 'Student',
        permissions: ['read:own_profile', 'read:timetable', 'read:results'],
        companyId: company.id,
      },
    });
  }

  let financeRole = await prisma.role.findUnique({
    where: { name: 'FINANCE' },
  });
  if (!financeRole) {
    financeRole = await prisma.role.create({
      data: {
        id: uuidv4(),
        name: 'FINANCE',
        description: 'Finance operations role',
        permissions: ['read:finance', 'write:finance'],
        companyId: company.id,
      },
    });
  }

  console.log('✅ Roles ready');

  const adminPassword = await bcrypt.hash('admin123', 10);
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@globaledu.com' },
    update: {
      password: adminPassword,
      firstName: 'Aarav',
      lastName: 'Kulkarni',
      companyId: company.id,
    },
    create: {
      id: uuidv4(),
      email: 'admin@globaledu.com',
      password: adminPassword,
      firstName: 'Aarav',
      lastName: 'Kulkarni',
      companyId: company.id,
    },
  });
  await ensureUserRole(adminUser.id, adminRole.id, company.id);
  console.log(`✅ Admin user ready: ${adminUser.email}`);

  const financePassword = await bcrypt.hash('finance123', 10);
  const financeUser = await prisma.user.upsert({
    where: { email: 'finance@globaledu.com' },
    update: {
      password: financePassword,
      firstName: 'Neha',
      lastName: 'Sharma',
      companyId: company.id,
    },
    create: {
      id: uuidv4(),
      email: 'finance@globaledu.com',
      password: financePassword,
      firstName: 'Neha',
      lastName: 'Sharma',
      companyId: company.id,
    },
  });
  await ensureUserRole(financeUser.id, financeRole.id, company.id);

  let branch = await prisma.branch.findFirst({
    where: { companyId: company.id, code: 'PUNE-MAIN' },
  });
  if (!branch) {
    branch = await prisma.branch.create({
      data: {
        id: uuidv4(),
        name: 'Pune Main Campus',
        code: 'PUNE-MAIN',
        companyId: company.id,
        address: 'Hinjawadi, Pune',
        email: 'pune-main@globaledu.com',
      },
    });
    console.log(`✅ Branch created: ${branch.name}`);
  } else {
    console.log(`✅ Branch already exists: ${branch.name}`);
  }

  const departmentDefs = [
    { code: 'CS', name: 'Computer Science' },
    { code: 'IT', name: 'Information Technology' },
    { code: 'ME', name: 'Mechanical Engineering' },
  ];

  const departments = await Promise.all(
    departmentDefs.map(async (def) => {
      return prisma.department.upsert({
        where: { companyId_code: { companyId: company.id, code: def.code } },
        update: { name: def.name, branchId: branch.id, isActive: true },
        create: {
          id: uuidv4(),
          companyId: company.id,
          branchId: branch.id,
          code: def.code,
          name: def.name,
        },
      });
    }),
  );

  const sections = await Promise.all(
    [
      { code: 'CS-2025-A', name: 'CS-2025-A', deptCode: 'CS' },
      { code: 'IT-2025-A', name: 'IT-2025-A', deptCode: 'IT' },
      { code: 'ME-2025-A', name: 'ME-2025-A', deptCode: 'ME' },
      { code: 'CS-2024-A', name: 'CS-2024-A', deptCode: 'CS' },
    ].map(async (def) => {
      const department = departments.find((d) => d.code === def.deptCode);
      if (!department) throw new Error(`Department missing for ${def.code}`);

      return prisma.section.upsert({
        where: {
          companyId_sectionCode: {
            companyId: company.id,
            sectionCode: def.code,
          },
        },
        update: {
          name: def.name,
          branchId: branch.id,
          departmentId: department.id,
          academicYear: def.code.includes('2024') ? '2024-25' : '2025-26',
          capacity: 60,
          isActive: true,
        },
        create: {
          id: uuidv4(),
          name: def.name,
          sectionCode: def.code,
          companyId: company.id,
          branchId: branch.id,
          departmentId: department.id,
          academicYear: def.code.includes('2024') ? '2024-25' : '2025-26',
          capacity: 60,
        },
      });
    }),
  );

  const subjectDefs = [
    { code: 'CS101', name: 'Data Structures', credits: 4 },
    { code: 'CS102', name: 'Database Systems', credits: 4 },
    { code: 'IT101', name: 'Computer Networks', credits: 3 },
    { code: 'IT102', name: 'Web Engineering', credits: 3 },
    { code: 'ME101', name: 'Engineering Mechanics', credits: 4 },
    { code: 'ME102', name: 'Thermodynamics', credits: 4 },
  ];

  const subjects = await Promise.all(
    subjectDefs.map((subject) =>
      prisma.subject.upsert({
        where: {
          companyId_code: { companyId: company.id, code: subject.code },
        },
        update: {
          name: subject.name,
          credits: subject.credits,
          isActive: true,
        },
        create: {
          id: uuidv4(),
          companyId: company.id,
          code: subject.code,
          name: subject.name,
          credits: subject.credits,
        },
      }),
    ),
  );

  const facultySeed = [
    {
      firstName: 'Priya',
      lastName: 'Deshpande',
      email: 'priya.deshpande@globaledu.com',
      deptCode: 'CS',
      login: '6419CSF001',
      employeeNumber: 1,
      designation: 'Assistant Professor',
    },
    {
      firstName: 'Rohit',
      lastName: 'Patil',
      email: 'rohit.patil@globaledu.com',
      deptCode: 'CS',
      login: '6419CSF002',
      employeeNumber: 2,
      designation: 'Associate Professor',
    },
    {
      firstName: 'Sneha',
      lastName: 'Joshi',
      email: 'sneha.joshi@globaledu.com',
      deptCode: 'IT',
      login: '6419ITF001',
      employeeNumber: 1,
      designation: 'Assistant Professor',
    },
    {
      firstName: 'Vikram',
      lastName: 'Kulkarni',
      email: 'vikram.kulkarni@globaledu.com',
      deptCode: 'ME',
      login: '6419MEF001',
      employeeNumber: 1,
      designation: 'Professor',
    },
    {
      firstName: 'Anita',
      lastName: 'Mane',
      email: 'anita.mane@globaledu.com',
      deptCode: 'IT',
      login: '6419ITF002',
      employeeNumber: 2,
      designation: 'Assistant Professor',
    },
  ];

  const facultyPassword = await bcrypt.hash('faculty123', 10);
  const facultyProfiles: EmployeeProfile[] = [];
  for (const faculty of facultySeed) {
    const user = await prisma.user.upsert({
      where: { email: faculty.email },
      update: {
        firstName: faculty.firstName,
        lastName: faculty.lastName,
        password: facultyPassword,
        companyId: company.id,
      },
      create: {
        id: uuidv4(),
        email: faculty.email,
        password: facultyPassword,
        firstName: faculty.firstName,
        lastName: faculty.lastName,
        companyId: company.id,
      },
    });

    await ensureUserRole(user.id, facultyRole.id, company.id);

    const department = departments.find((d) => d.code === faculty.deptCode);
    if (!department) continue;

    const employeeProfile = await prisma.employeeProfile.upsert({
      where: { userId: user.id },
      update: {
        departmentId: department.id,
        employeeLoginId: faculty.login,
        employeeNumber: faculty.employeeNumber,
        designation: faculty.designation,
        joiningDate: new Date('2023-06-15'),
      },
      create: {
        id: uuidv4(),
        userId: user.id,
        companyId: company.id,
        departmentId: department.id,
        employeeLoginId: faculty.login,
        employeeNumber: faculty.employeeNumber,
        designation: faculty.designation,
        joiningDate: new Date('2023-06-15'),
      },
    });

    facultyProfiles.push(employeeProfile);
  }

  const studentPassword = await bcrypt.hash('student123', 10);
  const firstNames = [
    'Aditi',
    'Kunal',
    'Meera',
    'Arjun',
    'Sakshi',
    'Yash',
    'Tanvi',
    'Omkar',
    'Pooja',
    'Rohan',
  ];
  const lastNames = [
    'Patil',
    'Kulkarni',
    'Jadhav',
    'Shinde',
    'Pawar',
    'Joshi',
    'Gawande',
    'Kale',
    'Sharma',
    'Deshmukh',
  ];
  const categories: Array<'GENERAL' | 'OBC' | 'SC_ST'> = [
    'GENERAL',
    'OBC',
    'SC_ST',
  ];
  const studyYears: Array<'FIRST' | 'SECOND'> = ['FIRST', 'SECOND'];
  const studentProfiles: StudentProfile[] = [];

  for (let i = 1; i <= 30; i += 1) {
    const dept = departments[i % departments.length];
    const section = sections[i % 2 === 0 ? 0 : i % 3 === 0 ? 1 : 2];
    const firstName = firstNames[(i - 1) % firstNames.length];
    const lastName = lastNames[(i + 2) % lastNames.length];
    const email = `student${String(i).padStart(2, '0')}@globaledu.com`;
    const registrationNo = `6419${dept.code}25${String(i).padStart(3, '0')}`;

    const user = await prisma.user.upsert({
      where: { email },
      update: {
        firstName,
        lastName,
        password: studentPassword,
        companyId: company.id,
      },
      create: {
        id: uuidv4(),
        email,
        password: studentPassword,
        firstName,
        lastName,
        companyId: company.id,
      },
    });

    await ensureUserRole(user.id, studentRole.id, company.id);

    const profile = await prisma.studentProfile.upsert(<any>{
      where: { userId: user.id },
      update: {
        registrationNo,
        companyId: company.id,
        branchId: branch.id,
        departmentId: dept.id,
        dateOfBirth: new Date(
          `2006-${String(((i - 1) % 9) + 1).padStart(2, '0')}-15`,
        ),
        gender: i % 2 === 0 ? 'Male' : 'Female',
        category: categories[i % categories.length],
        admissionRoute: i % 5 === 0 ? 'DSE' : 'FIRST_YEAR',
        studyYear: studyYears[i % studyYears.length],
        studentClass: `B.Tech - ${dept.code}`,
        rollNumber: i,
        admissionDate:
          i <= 15 ? new Date('2024-07-15') : new Date('2025-07-15'),
        aadhaarNumber: `12345678${String(9000 + i).padStart(4, '0')}`,
        bloodGroup: ['A+', 'B+', 'O+', 'AB+', 'A-'][i % 5],
        annualFamilyIncome: 180000 + i * 12000,
        domicileState: 'Maharashtra',
        nationality: 'Indian',
        addressLine1: `Flat ${i}, Shree Residency`,
        addressLine2: 'Hinjawadi Phase 1',
        addressCity: 'Pune',
        addressDistrict: 'Pune',
        addressState: 'Maharashtra',
        addressPincode: '411057',
        addressCountry: 'India',
        fatherName: `${lastName} Family Head`,
        motherName: `${firstName} Family Care`,
        guardianName: `${firstName} ${lastName}`,
        guardianPhone: `98${String(76543210 + i).padStart(8, '0')}`,
        emergencyContactName: `${firstName} Guardian`,
        emergencyContactPhone: `99${String(76543000 + i).padStart(8, '0')}`,
        previousSchoolName: 'Maharashtra State Junior College',
        tenthBoard: 'MSBSHSE',
        tenthPercentage: 72 + (i % 20) * 0.9,
        tenthPassingYear: 2022,
        twelfthBoard: 'MSBSHSE',
        twelfthPercentage: 68 + (i % 25) * 0.95,
        twelfthPassingYear: 2024,
        diplomaInstitute: i % 5 === 0 ? 'Government Polytechnic Pune' : null,
        diplomaBoard: i % 5 === 0 ? 'MSBTE' : null,
        diplomaPercentage: i % 5 === 0 ? 74 + (i % 8) * 1.2 : null,
        diplomaPassingYear: i % 5 === 0 ? 2024 : null,
        bankAccountHolderName: `${firstName} ${lastName}`,
        bankAccountNumber: `22110000${String(100000 + i).padStart(6, '0')}`,
        bankIfscCode: 'SBIN0000456',
        bankName: 'State Bank of India',
        bankBranch: 'Hinjawadi Pune',
        isActive: true,
      },
      create: {
        id: uuidv4(),
        userId: user.id,
        registrationNo,
        companyId: company.id,
        branchId: branch.id,
        departmentId: dept.id,
        dateOfBirth: new Date(
          `2006-${String(((i - 1) % 9) + 1).padStart(2, '0')}-15`,
        ),
        gender: i % 2 === 0 ? 'Male' : 'Female',
        category: categories[i % categories.length],
        admissionRoute: i % 5 === 0 ? 'DSE' : 'FIRST_YEAR',
        studyYear: studyYears[i % studyYears.length],
        studentClass: `B.Tech - ${dept.code}`,
        rollNumber: i,
        admissionDate:
          i <= 15 ? new Date('2024-07-15') : new Date('2025-07-15'),
        aadhaarNumber: `12345678${String(9000 + i).padStart(4, '0')}`,
        bloodGroup: ['A+', 'B+', 'O+', 'AB+', 'A-'][i % 5],
        annualFamilyIncome: 180000 + i * 12000,
        domicileState: 'Maharashtra',
        nationality: 'Indian',
        addressLine1: `Flat ${i}, Shree Residency`,
        addressLine2: 'Hinjawadi Phase 1',
        addressCity: 'Pune',
        addressDistrict: 'Pune',
        addressState: 'Maharashtra',
        addressPincode: '411057',
        addressCountry: 'India',
        fatherName: `${lastName} Family Head`,
        motherName: `${firstName} Family Care`,
        guardianName: `${firstName} ${lastName}`,
        guardianPhone: `98${String(76543210 + i).padStart(8, '0')}`,
        emergencyContactName: `${firstName} Guardian`,
        emergencyContactPhone: `99${String(76543000 + i).padStart(8, '0')}`,
        previousSchoolName: 'Maharashtra State Junior College',
        tenthBoard: 'MSBSHSE',
        tenthPercentage: 72 + (i % 20) * 0.9,
        tenthPassingYear: 2022,
        twelfthBoard: 'MSBSHSE',
        twelfthPercentage: 68 + (i % 25) * 0.95,
        twelfthPassingYear: 2024,
        diplomaInstitute: i % 5 === 0 ? 'Government Polytechnic Pune' : null,
        diplomaBoard: i % 5 === 0 ? 'MSBTE' : null,
        diplomaPercentage: i % 5 === 0 ? 74 + (i % 8) * 1.2 : null,
        diplomaPassingYear: i % 5 === 0 ? 2024 : null,
        bankAccountHolderName: `${firstName} ${lastName}`,
        bankAccountNumber: `22110000${String(100000 + i).padStart(6, '0')}`,
        bankIfscCode: 'SBIN0000456',
        bankName: 'State Bank of India',
        bankBranch: 'Hinjawadi Pune',
      },
    });

    const enrollment = await prisma.studentEnrollment.findFirst({
      where: { studentId: profile.id, sectionId: section.id },
    });
    if (!enrollment) {
      await prisma.studentEnrollment.create({
        data: {
          id: uuidv4(),
          studentId: profile.id,
          sectionId: section.id,
          companyId: company.id,
        },
      });
    }

    studentProfiles.push(profile);
  }

  const feeComponents = await Promise.all(
    [
      { code: 'TUITION', name: 'Tuition Fee' },
      { code: 'LAB', name: 'Laboratory Fee' },
      { code: 'LIB', name: 'Library Fee' },
    ].map((component) =>
      prisma.feeComponent.upsert({
        where: {
          companyId_code: { companyId: company.id, code: component.code },
        },
        update: { name: component.name, isActive: true },
        create: {
          id: uuidv4(),
          companyId: company.id,
          code: component.code,
          name: component.name,
        },
      }),
    ),
  );

  const feeStructures = await Promise.all(
    [
      { category: 'GENERAL' as const, totalAmount: 130000 },
      { category: 'OBC' as const, totalAmount: 95000 },
      { category: 'SC_ST' as const, totalAmount: 70000 },
    ].map((structure) =>
      prisma.feeStructure.upsert({
        where: { id: `${company.id}-${structure.category}` },
        update: {
          name: `${structure.category} Annual Fee 2025-26`,
          totalAmount: structure.totalAmount,
          category: structure.category,
          isActive: true,
        },
        create: {
          id: `${company.id}-${structure.category}`,
          companyId: company.id,
          name: `${structure.category} Annual Fee 2025-26`,
          category: structure.category,
          totalAmount: structure.totalAmount,
          admissionRoute: 'FIRST_YEAR',
          studyYear: 'FIRST',
        },
      }),
    ),
  );

  for (const structure of feeStructures) {
    await prisma.feeInstallment.upsert({
      where: {
        feeStructureId_installmentNumber: {
          feeStructureId: structure.id,
          installmentNumber: 1,
        },
      },
      update: {
        amount: Math.round(structure.totalAmount * 0.5),
        dueDate: new Date('2025-08-15'),
        label: 'Semester 1',
      },
      create: {
        id: uuidv4(),
        feeStructureId: structure.id,
        installmentNumber: 1,
        amount: Math.round(structure.totalAmount * 0.5),
        dueDate: new Date('2025-08-15'),
        label: 'Semester 1',
      },
    });

    await prisma.feeInstallment.upsert({
      where: {
        feeStructureId_installmentNumber: {
          feeStructureId: structure.id,
          installmentNumber: 2,
        },
      },
      update: {
        amount: Math.round(structure.totalAmount * 0.5),
        dueDate: new Date('2026-01-15'),
        label: 'Semester 2',
      },
      create: {
        id: uuidv4(),
        feeStructureId: structure.id,
        installmentNumber: 2,
        amount: Math.round(structure.totalAmount * 0.5),
        dueDate: new Date('2026-01-15'),
        label: 'Semester 2',
      },
    });
  }

  for (let i = 0; i < Math.min(studentProfiles.length, 18); i += 1) {
    const student = studentProfiles[i];
    const structure =
      feeStructures.find((s) => s.category === student.category) ||
      feeStructures[0];
    const invoiceNo = `INV-2526-${String(i + 1).padStart(4, '0')}`;
    const invoice = await prisma.feeInvoice.upsert({
      where: { companyId_invoiceNo: { companyId: company.id, invoiceNo } },
      update: {
        studentId: student.id,
        feeStructureId: structure.id,
        dueDate: new Date('2025-09-05'),
        status: i < 10 ? 'PARTIALLY_PAID' : 'POSTED',
        totalAmount: structure.totalAmount,
        paidAmount: i < 10 ? Math.round(structure.totalAmount * 0.4) : 0,
        balanceAmount:
          i < 10
            ? Math.round(structure.totalAmount * 0.6)
            : structure.totalAmount,
      },
      create: {
        id: uuidv4(),
        companyId: company.id,
        studentId: student.id,
        feeStructureId: structure.id,
        invoiceNo,
        dueDate: new Date('2025-09-05'),
        status: i < 10 ? 'PARTIALLY_PAID' : 'POSTED',
        totalAmount: structure.totalAmount,
        paidAmount: i < 10 ? Math.round(structure.totalAmount * 0.4) : 0,
        balanceAmount:
          i < 10
            ? Math.round(structure.totalAmount * 0.6)
            : structure.totalAmount,
      },
    });

    const lineAmount = Math.round(structure.totalAmount / feeComponents.length);
    for (const component of feeComponents) {
      await prisma.feeInvoiceLine.upsert({
        where: { id: `${invoice.id}-${component.code}` },
        update: {
          amount: lineAmount,
          paidAmount: i < 10 ? Math.round(lineAmount * 0.4) : 0,
          balanceAmount: i < 10 ? Math.round(lineAmount * 0.6) : lineAmount,
        },
        create: {
          id: `${invoice.id}-${component.code}`,
          companyId: company.id,
          invoiceId: invoice.id,
          componentId: component.id,
          amount: lineAmount,
          paidAmount: i < 10 ? Math.round(lineAmount * 0.4) : 0,
          balanceAmount: i < 10 ? Math.round(lineAmount * 0.6) : lineAmount,
        },
      });
    }

    await prisma.feeDemand.upsert({
      where: { id: `${company.id}-${student.id}-demand` },
      update: {
        amount: invoice.balanceAmount,
        dueDate: new Date('2025-09-05'),
        status: i < 10 ? 'PARTIAL' : 'PENDING',
        description: `Annual fee demand (${structure.category})`,
      },
      create: {
        id: `${company.id}-${student.id}-demand`,
        studentId: student.id,
        companyId: company.id,
        amount: invoice.balanceAmount,
        dueDate: new Date('2025-09-05'),
        status: i < 10 ? 'PARTIAL' : 'PENDING',
        description: `Annual fee demand (${structure.category})`,
      },
    });

    if (i < 10) {
      await prisma.feePayment.upsert({
        where: { transactionId: `TXN2526${String(i + 1).padStart(5, '0')}` },
        update: {
          amount: Math.round(structure.totalAmount * 0.4),
          paymentMethod: 'ONLINE',
          approvalStatus: 'APPROVED',
          approvedAt: new Date('2025-08-20'),
          approvedByUserId: financeUser.id,
          remarks: 'Seeded approved payment',
        },
        create: {
          id: uuidv4(),
          studentId: student.id,
          companyId: company.id,
          amount: Math.round(structure.totalAmount * 0.4),
          paymentMethod: 'ONLINE',
          transactionId: `TXN2526${String(i + 1).padStart(5, '0')}`,
          approvalStatus: 'APPROVED',
          approvedAt: new Date('2025-08-20'),
          approvedByUserId: financeUser.id,
          remarks: 'Seeded approved payment',
        },
      });
    }
  }

  const attendanceSection = sections[0];
  const activeStudents = studentProfiles.slice(0, 15);
  for (let day = 1; day <= 5; day += 1) {
    const sessionDate = new Date(
      `2025-08-${String(day + 10).padStart(2, '0')}T09:30:00.000Z`,
    );
    const session = await prisma.attendanceSession.upsert({
      where: {
        companyId_sectionId_sessionDate: {
          companyId: company.id,
          sectionId: attendanceSection.id,
          sessionDate,
        },
      },
      update: {
        subjectId: subjects[day % subjects.length]?.id,
        totalStudents: activeStudents.length,
        sessionType: 'LECTURE',
      },
      create: {
        id: uuidv4(),
        companyId: company.id,
        sectionId: attendanceSection.id,
        subjectId: subjects[day % subjects.length]?.id,
        sessionDate,
        sessionType: 'LECTURE',
        totalStudents: activeStudents.length,
      },
    });

    for (let i = 0; i < activeStudents.length; i += 1) {
      const student = activeStudents[i];
      const status = i % 9 === 0 ? 'ABSENT' : i % 7 === 0 ? 'LATE' : 'PRESENT';
      await prisma.attendanceRecord.upsert({
        where: {
          sessionId_studentId: {
            sessionId: session.id,
            studentId: student.id,
          },
        },
        update: { status },
        create: {
          id: uuidv4(),
          sessionId: session.id,
          studentId: student.id,
          companyId: company.id,
          status,
        },
      });
    }
  }

  const admissionStatuses: AdmissionApplicationStatus[] = [
    'ENQUIRY',
    'APPLICATION_SUBMITTED',
    'DOCUMENTS_PENDING',
    'UNDER_REVIEW',
    'OFFERED',
    'ADMITTED',
  ];
  for (let i = 0; i < 12; i += 1) {
    await prisma.admissionApplication.upsert({
      where: { id: `${company.id}-admission-${i + 1}` },
      update: {
        applicantName: `${firstNames[i % firstNames.length]} ${lastNames[(i + 1) % lastNames.length]}`,
        applicantEmail: `applicant${i + 1}@mail.com`,
        applicantPhone: `9${String(876543210 + i).padStart(9, '0')}`,
        status: admissionStatuses[i % admissionStatuses.length] as any,
        studyYear: 'FIRST',
        admissionRoute: i % 4 === 0 ? 'DSE' : 'FIRST_YEAR',
        intendedDepartmentId: departments[i % departments.length].id,
        intendedBranchId: branch.id,
      },
      create: {
        id: `${company.id}-admission-${i + 1}`,
        companyId: company.id,
        applicantName: `${firstNames[i % firstNames.length]} ${lastNames[(i + 1) % lastNames.length]}`,
        applicantEmail: `applicant${i + 1}@mail.com`,
        applicantPhone: `9${String(876543210 + i).padStart(9, '0')}`,
        status: admissionStatuses[i % admissionStatuses.length] as any,
        studyYear: 'FIRST',
        admissionRoute: i % 4 === 0 ? 'DSE' : 'FIRST_YEAR',
        intendedDepartmentId: departments[i % departments.length].id,
        intendedBranchId: branch.id,
      },
    });
  }

  const lmsTargets = studentProfiles.slice(0, 3);
  for (let i = 0; i < lmsTargets.length; i += 1) {
    const subject = subjects[i % subjects.length];
    await prisma.lmsMaterial.upsert({
      where: { id: `${company.id}-lms-${i + 1}` },
      update: {
        title: `${subject.name} Quick Revision Pack ${i + 1}`,
        materialType: i % 2 === 0 ? 'NOTE' : 'ASSIGNMENT',
        subjectId: subject.id,
        subjectCode: subject.code,
        subjectName: subject.name,
        fileUrl: `https://cdn.globaledu.in/materials/${subject.code.toLowerCase()}-${i + 1}.pdf`,
        fileName: `${subject.code}-revision-${i + 1}.pdf`,
        fileMimeType: 'application/pdf',
        fileSizeBytes: 524288,
        facultyEmployeeId: facultyProfiles[i % facultyProfiles.length]?.id,
      },
      create: {
        id: `${company.id}-lms-${i + 1}`,
        companyId: company.id,
        title: `${subject.name} Quick Revision Pack ${i + 1}`,
        materialType: i % 2 === 0 ? 'NOTE' : 'ASSIGNMENT',
        subjectId: subject.id,
        subjectCode: subject.code,
        subjectName: subject.name,
        fileUrl: `https://cdn.globaledu.in/materials/${subject.code.toLowerCase()}-${i + 1}.pdf`,
        fileName: `${subject.code}-revision-${i + 1}.pdf`,
        fileMimeType: 'application/pdf',
        fileSizeBytes: 524288,
        facultyEmployeeId: facultyProfiles[i % facultyProfiles.length]?.id,
      },
    });
  }

  await prisma.scholarshipPortal.createMany({
    data: [
      {
        name: 'MahaDBT',
        state: 'Maharashtra',
        portalUrl: 'https://mahadbt.maharashtra.gov.in',
        portalType: 'STATE',
      },
      {
        name: 'National Scholarship Portal',
        portalUrl: 'https://scholarships.gov.in',
        portalType: 'CENTRAL',
      },
      {
        name: 'Odisha State Scholarship Portal',
        state: 'Odisha',
        portalUrl: 'https://scholarship.odisha.gov.in',
        portalType: 'STATE',
      },
      {
        name: 'SSP Karnataka',
        state: 'Karnataka',
        portalUrl: 'https://ssp.postmatric.karnataka.gov.in',
        portalType: 'STATE',
      },
      {
        name: 'ePASS Telangana',
        state: 'Telangana',
        portalUrl: 'https://telanganaepass.cgg.gov.in',
        portalType: 'STATE',
      },
    ],
    skipDuplicates: true,
  });

  console.log('🎉 Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
