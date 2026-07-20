import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '@/common/database/prisma.service';
import { ApplyScholarshipDto } from './dto/apply-scholarship.dto';
import { ReviewScholarshipDto } from './dto/review-scholarship.dto';

@Injectable()
export class ScholarshipApplicationsService {
  constructor(private readonly prisma: PrismaService) {}

  async apply(dto: ApplyScholarshipDto) {
    const student = await this.prisma.studentProfile.findUnique({
      where: { id: dto.studentId },
    });

    if (!student) {
      throw new NotFoundException('Student not found');
    }

    const scholarship = await this.prisma.scholarship.findUnique({
      where: { id: dto.scholarshipId },
    });

    if (!scholarship) {
      throw new NotFoundException('Scholarship not found');
    }

    const existing = await this.prisma.scholarshipApplication.findFirst({
      where: {
        studentId: dto.studentId,
        scholarshipId: dto.scholarshipId,
      },
    });

    if (existing) {
      throw new BadRequestException(
        'You have already applied for this scholarship.',
      );
    }

    return this.prisma.scholarshipApplication.create({
      data: {
        studentId: dto.studentId,
        scholarshipId: dto.scholarshipId,
      },
    });
  }

  async getStudentApplications(studentId: string) {
    return this.prisma.scholarshipApplication.findMany({
      where: {
        studentId,
      },
      include: {
        scholarship: {
          include: {
            portal: true,
          },
        },
      },
      orderBy: {
        appliedAt: 'desc',
      },
    });
  }

  async reviewApplication(applicationId: string, dto: ReviewScholarshipDto) {
    const application = await this.prisma.scholarshipApplication.findUnique({
      where: {
        id: applicationId,
      },
    });

    if (!application) {
      throw new NotFoundException('Application not found');
    }

    return this.prisma.scholarshipApplication.update({
      where: {
        id: applicationId,
      },
      data: {
        status: dto.status,
        remarks: dto.remarks,
        reviewedAt: new Date(),
      },
    });
  }

  async findAllApplications() {
    return this.prisma.scholarshipApplication.findMany({
      include: {
        student: {
          select: {
            id: true,
            registrationNo: true,
            user: {
              select: {
                firstName: true,
                lastName: true,
                email: true,
              },
            },
            fatherName: true,
            category: true,
            annualFamilyIncome: true,
            hasAadhaarCard: true,
            hasCasteCertificate: true,
            hasDomicileCertificate: true,
            hasIncomeCertificate: true,
          },
        },
        scholarship: {
          include: {
            portal: true,
          },
        },
      },
      orderBy: {
        appliedAt: 'desc',
      },
    });
  }
}
