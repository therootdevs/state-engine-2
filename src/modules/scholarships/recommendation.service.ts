import { Injectable } from '@nestjs/common';

@Injectable()
export class RecommendationService {
  generate(score: number) {
    if (score >= 90) {
      return {
        recommendation: 'HIGHLY_RECOMMENDED',
        priority: 'HIGH',
        color: 'GREEN',
        message:
          'Student satisfies almost every eligibility criterion.',
      };
    }

    if (score >= 70) {
      return {
        recommendation: 'RECOMMENDED',
        priority: 'MEDIUM',
        color: 'BLUE',
        message:
          'Student is eligible for this scholarship.',
      };
    }

    if (score >= 50) {
      return {
        recommendation: 'MANUAL_REVIEW',
        priority: 'LOW',
        color: 'ORANGE',
        message:
          'Some eligibility conditions require manual verification.',
      };
    }

    return {
      recommendation: 'NOT_ELIGIBLE',
      priority: 'NONE',
      color: 'RED',
      message:
        'Student does not satisfy the eligibility criteria.',
    };
  }
}