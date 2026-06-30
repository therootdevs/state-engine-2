import { Injectable } from '@nestjs/common';

@Injectable()
export class EligibilityService {
  evaluate(student: any, scholarship: any) {
    let score = 0;

    const reasons: string[] = [];
    const missingRequirements: string[] = [];

    // Category
    if (
      !scholarship.eligibleCategory ||
      scholarship.eligibleCategory === student.category
    ) {
      score += 20;
      reasons.push('Category matched');
    } else {
      missingRequirements.push(
        `Eligible category should be ${scholarship.eligibleCategory}`,
      );
    }

    // Income
    if (
      !scholarship.maxFamilyIncome ||
      (student.annualFamilyIncome &&
        student.annualFamilyIncome <= scholarship.maxFamilyIncome)
    ) {
      score += 20;
      reasons.push('Family income within limit');
    } else {
      missingRequirements.push(
        `Family income exceeds ₹${scholarship.maxFamilyIncome}`,
      );
    }

    // Domicile
    if (
      !scholarship.requiresDomicile ||
      scholarship.portal.state === student.domicileState
    ) {
      score += 15;
      reasons.push('Domicile matched');
    } else {
      missingRequirements.push(
        'Domicile requirement not satisfied',
      );
    }

    // Percentage
    if (
      !scholarship.minimumPercentage ||
      (student.tenthPercentage &&
        student.tenthPercentage >= scholarship.minimumPercentage)
    ) {
      score += 15;
      reasons.push('Minimum percentage satisfied');
    } else {
      missingRequirements.push(
        `Minimum percentage required is ${scholarship.minimumPercentage}%`,
      );
    }

    // Gender
    if (
      !scholarship.eligibleGender ||
      scholarship.eligibleGender === student.gender
    ) {
      score += 10;
      reasons.push('Gender matched');
    } else {
      missingRequirements.push(
        `Scholarship is only for ${scholarship.eligibleGender}`,
      );
    }

    // Study Year
    if (
      !scholarship.eligibleStudyYear ||
      scholarship.eligibleStudyYear === student.studyYear
    ) {
      score += 10;
      reasons.push('Study year matched');
    } else {
      missingRequirements.push(
        `Only for ${scholarship.eligibleStudyYear} students`,
      );
    }

    // Program
    if (
      !scholarship.eligibleProgramId ||
      scholarship.eligibleProgramId === student.programId
    ) {
      score += 5;
      reasons.push('Program matched');
    } else {
      missingRequirements.push(
        'Program not eligible',
      );
    }

    // Documents
    if (
      scholarship.requiresIncomeCertificate &&
      !student.hasIncomeCertificate
    ) {
      missingRequirements.push(
        'Income Certificate not uploaded',
      );
    } else {
      score += 5;
    }

    if (
      scholarship.requiresCasteCertificate &&
      !student.hasCasteCertificate
    ) {
      missingRequirements.push(
        'Caste Certificate not uploaded',
      );
    } else {
      score += 5;
    }

    if (
      scholarship.requiresDomicile &&
      !student.hasDomicileCertificate
    ) {
      missingRequirements.push(
        'Domicile Certificate not uploaded',
      );
    } else {
      score += 5;
    }

    if (
      scholarship.requiresAadhaar &&
      !student.hasAadhaarCard
    ) {
      missingRequirements.push(
        'Aadhaar Card not uploaded',
      );
    } else {
      score += 5;
    }

    let recommendation = 'NOT_ELIGIBLE';

    if (score >= 90) {
      recommendation = 'HIGHLY_RECOMMENDED';
    } else if (score >= 70) {
      recommendation = 'ELIGIBLE';
    } else if (score >= 50) {
      recommendation = 'MANUAL_REVIEW';
    }

    return {
      eligible: score >= 70,
      score,
      recommendation,
      reasons,
      missingRequirements,
    };
  }
}