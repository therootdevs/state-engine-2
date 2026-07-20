import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/common/database/prisma.service';
import { EligibilityService } from './eligibility.service';
import { RecommendationService } from './recommendation.service';

@Injectable()
export class ScholarshipsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly eligibilityService: EligibilityService,
    private readonly recommendationService: RecommendationService,
  ) {}

  async findAll() {
    return this.prisma.scholarship.findMany({
      include: {
        portal: true,
      },
    });
  }

  async create(data: any) {
    return this.prisma.scholarship.create({
      data,
      include: {
        portal: true,
      },
    });
  }

  async getEligibleScholarships(studentId: string) {
    const student = await this.prisma.studentProfile.findUnique({
      where: {
        id: studentId,
      },
    });

    if (!student) {
      throw new Error('Student not found');
    }

    const scholarships = await this.prisma.scholarship.findMany({
      where: {
        isActive: true,
      },
      include: {
        portal: true,
      },
    });

    const results = scholarships.map((scholarship) => {
      const eligibility = this.eligibilityService.evaluate(
        student,
        scholarship,
      );

      const recommendation = this.recommendationService.generate(
        eligibility.score,
      );

      return {
        scholarship,
        ...eligibility,
        ...recommendation,
      };
    });

    return results.sort((a, b) => b.score - a.score);
  }
}
