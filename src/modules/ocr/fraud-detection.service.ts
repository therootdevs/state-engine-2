import { Injectable } from '@nestjs/common';

@Injectable()
export class FraudDetectionService {
  analyze(data: {
    documentMatched: boolean;
    ocrConfidence: number;
    verificationConfidence: number;
    qrFound: boolean;
    duplicateDocument: boolean;
    imageQuality: number;
  }) {
    let score = 0;
    const reasons: string[] = [];

    if (!data.documentMatched) {
      score += 40;
      reasons.push('Uploaded document type does not match.');
    }

    if (data.ocrConfidence < 60) {
      score += 15;
      reasons.push('Low OCR confidence.');
    }

    if (data.verificationConfidence < 70) {
      score += 25;
      reasons.push('Student profile verification is weak.');
    }

    if (!data.qrFound) {
      score += 20;
      reasons.push('QR Code not detected.');
    }

    if (data.duplicateDocument) {
      score += 50;
      reasons.push('Duplicate document detected.');
    }

    if (data.imageQuality < 70) {
      score += 20;
      reasons.push('Poor image quality.');
    }

    let risk = 'LOW';

    if (score >= 60) {
      risk = 'HIGH';
    } else if (score >= 30) {
      risk = 'MEDIUM';
    }

    return {
      score,
      risk,
      reasons,
    };
  }
}
