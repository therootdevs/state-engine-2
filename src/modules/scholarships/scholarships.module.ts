import { Module } from '@nestjs/common';
import { ScholarshipsService } from './scholarships.service';
import { ScholarshipsController } from './scholarships.controller';
import { PrismaService } from '@/common/database/prisma.service';
import { EligibilityService } from './eligibility.service';
import { RecommendationService } from './recommendation.service';

@Module({
  controllers: [ScholarshipsController],
  providers: [
    ScholarshipsService,
    PrismaService,
    EligibilityService,
    RecommendationService,
  ],
})
export class ScholarshipsModule {}
