import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@/common/database/prisma.service';

interface AccessContext {
  userId?: string;
  roles?: string[];
}

export interface StudentListDto {
  id: string;
  userId: string;
  registrationNo: string;
  name: string;
  email: string;
  phone?: string;
  departmentId?: string;
  departmentName?: string;
  admissionRoute?: string;
  studyYear?: string;
  studentClass: string;
  rollNumber: number;
  admissionDate: string;
  isActive: boolean;
  enrollments: Array<{
    sectionId: string;
    sectionName: string;
    departmentId: string;
    departmentName: string;
  }>;
}

@Injectable()
export class StudentsEnhancedService {
  constructor(private prisma: PrismaService) {}

  /**
   * Get students with advanced filtering and search
   */
  async getStudentsFiltered(
    companyId: string,
    filters: {
      skip?: number;
      take?: number;
      search?: string;
      department?: string;
      section?: string;
      studyYear?: 'FIRST' | 'SECOND' | 'THIRD' | 'FINAL';
      admissionRoute?: 'FIRST_YEAR' | 'DSE';
      status?: 'active' | 'inactive';
      admissionYear?: number;
    },
    access?: AccessContext,
  ): Promise<{ data: StudentListDto[]; total: number }> {
    const skip = filters.skip || 0;
    const take = filters.take || 10;

    // Build where clause
    const where: any = {
      companyId,
      isActive: filters.status === 'inactive' ? false : true,
    };

    const roles = access?.roles || [];
    const isAdmin = roles.includes('ADMIN');
    const isHod = roles.includes('HOD');
    const isFaculty = roles.includes('FACULTY') && !isAdmin && !isHod;

    if (isFaculty && access?.userId) {
      const facultyProfile = await (
        this.prisma as any
      ).employeeProfile.findFirst({
        where: {
          userId: access.userId,
          companyId,
        },
      });

      if (!facultyProfile?.departmentId) {
        return { data: [], total: 0 };
      }

      if (
        filters.department &&
        filters.department !== facultyProfile.departmentId
      ) {
        return { data: [], total: 0 };
      }

      where.departmentId = facultyProfile.departmentId;
    }

    // Search filter (name, email, registration number)
    if (filters.search) {
      where.OR = [
        {
          user: {
            firstName: { contains: filters.search, mode: 'insensitive' },
          },
        },
        {
          user: {
            lastName: { contains: filters.search, mode: 'insensitive' },
          },
        },
        {
          user: {
            email: { contains: filters.search, mode: 'insensitive' },
          },
        },
        {
          registrationNo: { contains: filters.search, mode: 'insensitive' },
        },
      ];
    }

    // Admission year filter
    if (filters.admissionYear) {
      const yearStart = new Date(filters.admissionYear, 0, 1);
      const yearEnd = new Date(filters.admissionYear, 11, 31, 23, 59, 59);

      where.admissionDate = {
        gte: yearStart,
        lte: yearEnd,
      };
    }

    if (filters.department) {
      where.departmentId = filters.department;
    }

    if (filters.studyYear) {
      where.studyYear = filters.studyYear;
    }

    if (filters.admissionRoute) {
      where.admissionRoute = filters.admissionRoute;
    }

    // Get students with enrollments for filtering
    let students = await this.prisma.studentProfile.findMany(<any>{
      where,
      include: {
        user: true,
        department: true,
        enrollments: {
          include: {
            section: {
              include: {
                department: true,
              },
            },
          },
        },
      },
      skip,
      take,
      orderBy: [{ studentClass: 'asc' }, { rollNumber: 'asc' }],
    });

    // Apply section and department filters
    if (filters.department || filters.section) {
      students = students.filter((student) => {
        const enrollments = (student as any).enrollments || [];

        if (filters.department) {
          const hasDept = enrollments.some(
            (e) => e.section.department.id === filters.department,
          );
          if (!hasDept) return false;
        }

        if (filters.section) {
          const hasSection = enrollments.some(
            (e) => e.section.id === filters.section,
          );
          if (!hasSection) return false;
        }

        return true;
      });
    }

    // Get total count
    const total = await this.prisma.studentProfile.count({ where });

    // Map to response format
    const data = (students as any[]).map((student) => ({
      id: student.id,
      userId: student.userId,
      registrationNo: student.registrationNo,
      name: `${student.user.firstName} ${student.user.lastName}`,
      email: student.user.email,
      phone: student.user.phone || undefined,
      studentClass: student.studentClass,
      rollNumber: student.rollNumber,
      admissionDate: student.admissionDate.toISOString(),
      departmentId: (student as any).departmentId || undefined,
      departmentName: (student as any).department?.name || undefined,
      admissionRoute: (student as any).admissionRoute,
      studyYear: (student as any).studyYear,
      isActive: student.isActive,
      enrollments: student.enrollments.map((e) => ({
        sectionId: e.section.id,
        sectionName: e.section.name,
        departmentId: e.section.department.id,
        departmentName: e.section.department.name,
      })),
    }));

    return { data, total };
  }

  /**
   * Get students dashboard statistics
   */
  async getStudentsDashboard(companyId: string) {
    const now = new Date();
    const currentYear = now.getFullYear();
    const yearStart = new Date(currentYear, 0, 1);

    // Total students
    const totalStudents = await this.prisma.studentProfile.count({
      where: {
        companyId,
        isActive: true,
      },
    });

    // Active vs Inactive
    const activeStudents = totalStudents;
    const inactiveStudents = await this.prisma.studentProfile.count({
      where: {
        companyId,
        isActive: false,
      },
    });

    // New this month
    const newThisMonth = await this.prisma.studentProfile.count({
      where: {
        companyId,
        admissionDate: {
          gte: new Date(currentYear, now.getMonth(), 1),
          lte: new Date(currentYear, now.getMonth() + 1, 0, 23, 59, 59),
        },
      },
    });

    // New this year
    const newThisYear = await this.prisma.studentProfile.count({
      where: {
        companyId,
        admissionDate: {
          gte: yearStart,
        },
      },
    });

    // Get recent students
    const recentStudents = await this.prisma.studentProfile.findMany({
      where: {
        companyId,
        isActive: true,
      },
      include: {
        user: true,
      },
      orderBy: {
        admissionDate: 'desc',
      },
      take: 5,
    });

    // Department distribution
    const departments = await this.prisma.department.findMany({
      where: {
        companyId,
        isActive: true,
      },
      include: {
        sections: {
          include: {
            enrollments: {
              where: {
                isActive: true,
              },
            },
          },
        },
      },
    });

    const departmentDistribution = departments.map((dept) => ({
      departmentId: dept.id,
      departmentName: dept.name,
      studentCount: dept.sections.reduce(
        (sum, sec) => sum + sec.enrollments.length,
        0,
      ),
    }));

    return {
      stats: {
        totalStudents,
        activeStudents,
        inactiveStudents,
        newThisMonth,
        newThisYear,
      },
      recentStudents: recentStudents.map((s) => ({
        id: s.id,
        name: `${s.user.firstName} ${s.user.lastName}`,
        registrationNo: s.registrationNo,
        admissionDate: s.admissionDate.toISOString(),
      })),
      departmentDistribution,
    };
  }

  async getDepartmentOptions(companyId: string, access?: AccessContext) {
    const roles = access?.roles || [];
    const isAdmin = roles.includes('ADMIN');
    const isHod = roles.includes('HOD');
    const isFaculty = roles.includes('FACULTY') && !isAdmin && !isHod;

    if (isFaculty && access?.userId) {
      const facultyProfile = await (
        this.prisma as any
      ).employeeProfile.findFirst({
        where: {
          userId: access.userId,
          companyId,
        },
      });

      if (!facultyProfile?.departmentId) {
        return [];
      }

      return this.prisma.department.findMany({
        where: {
          companyId,
          isActive: true,
          id: facultyProfile.departmentId,
        },
        select: {
          id: true,
          name: true,
          code: true,
        },
        orderBy: {
          name: 'asc',
        },
      });
    }

    return this.prisma.department.findMany({
      where: {
        companyId,
        isActive: true,
      },
      select: {
        id: true,
        name: true,
        code: true,
      },
      orderBy: {
        name: 'asc',
      },
    });
  }

  /**
   * Get section options for filtering
   */
  async getSectionOptions(
    companyId: string,
    departmentId?: string,
    access?: AccessContext,
  ) {
    const where: any = {
      companyId,
      isActive: true,
    };

    const roles = access?.roles || [];
    const isAdmin = roles.includes('ADMIN');
    const isHod = roles.includes('HOD');
    const isFaculty = roles.includes('FACULTY') && !isAdmin && !isHod;

    if (isFaculty && access?.userId) {
      const facultyProfile = await (
        this.prisma as any
      ).employeeProfile.findFirst({
        where: {
          userId: access.userId,
          companyId,
        },
      });

      if (!facultyProfile?.departmentId) {
        return [];
      }

      where.departmentId = facultyProfile.departmentId;
    }

    if (departmentId) {
      where.departmentId = departmentId;
    }

    return this.prisma.section.findMany({
      where,
      select: {
        id: true,
        name: true,
        sectionCode: true,
        department: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: {
        name: 'asc',
      },
    });
  }

  /**
   * Get quick stats for side panel
   */
  async getStudentQuickStats(
    studentId: string,
    companyId: string,
    access?: AccessContext,
  ) {
    const roles = access?.roles || [];
    const isStudentOnly =
      roles.includes('STUDENT') &&
      !roles.includes('ADMIN') &&
      !roles.includes('HOD') &&
      !roles.includes('FACULTY');

    if (isStudentOnly && access?.userId) {
      const ownProfile = await this.prisma.studentProfile.findFirst({
        where: {
          userId: access.userId,
          companyId,
        },
        select: { id: true },
      });

      if (!ownProfile || ownProfile.id !== studentId) {
        throw new NotFoundException('Student not found');
      }
    }

    const student = await this.prisma.studentProfile.findFirst({
      where: {
        id: studentId,
        companyId,
      },
      include: {
        user: true,
        enrollments: {
          include: {
            section: {
              include: {
                department: true,
              },
            },
          },
        },
      },
    });

    if (!student) {
      throw new NotFoundException('Student not found');
    }

    // Get latest attendance percentage
    const attendanceRecords = await this.prisma.attendanceRecord.findMany({
      where: {
        studentId,
        companyId,
      },
    });

    const attendancePercentage =
      attendanceRecords.length > 0
        ? Math.round(
            (attendanceRecords.filter((r) => r.status === 'PRESENT').length /
              attendanceRecords.length) *
              100,
          )
        : 0;

    // Get pending fees
    const demands = await this.prisma.feeDemand.findMany({
      where: { studentId, companyId },
    });
    const payments = await this.prisma.feePayment.findMany({
      where: { studentId, companyId },
    });

    const totalDemand = demands.reduce((sum, d) => sum + d.amount, 0);
    const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0);
    const pendingFees = totalDemand - totalPaid;

    return {
      student: {
        id: student.id,
        name: `${student.user.firstName} ${student.user.lastName}`,
        email: student.user.email,
        phone: student.user.phone || undefined,
        registrationNo: student.registrationNo,
        studentClass: student.studentClass,
        rollNumber: student.rollNumber,
      },
      enrollments: student.enrollments.map((e) => ({
        sectionId: e.section.id,
        sectionName: e.section.name,
        departmentName: e.section.department.name,
      })),
      attendance: {
        percentage: attendancePercentage,
        status: attendancePercentage >= 75 ? 'good' : 'warning',
      },
      finance: {
        totalFees: totalDemand,
        paidFees: totalPaid,
        pendingFees,
        status:
          pendingFees === 0
            ? 'cleared'
            : pendingFees > 0
              ? 'pending'
              : 'overpaid',
      },
    };
  }
}
