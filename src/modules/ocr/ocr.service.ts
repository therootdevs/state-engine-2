import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@/common/database/prisma.service';
import Tesseract from 'tesseract.js';
import { join } from 'path';
import { existsSync } from 'fs';
import { parserOcrText } from './utils/ocr-parser';
import sharp from 'sharp';
import { compareOcrWithStudent } from './utils/ocr-comparison';
import { QrCodeService } from './qr-code.service';
import { FraudDetectionService } from './fraud-detection.service';

@Injectable()
export class OcrService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly qrCodeService: QrCodeService,
    private readonly fraudDetectionService: FraudDetectionService,
  ) {}

  async extractDocument(
    studentId: string,
    documentType: string,
  ) {
    const student = await this.prisma.studentProfile.findUnique({
      where: {
        id: studentId,
      },
    });

    if (!student) {
      throw new NotFoundException('Student not found');
    }

    let fileUrl: string | null = null;

    switch (documentType.toUpperCase()) {
      case 'AADHAAR':
        fileUrl = student.aadhaarCardUrl;
        break;

      case 'CASTE':
        fileUrl = student.casteCertificateUrl;
        break;

      case 'DOMICILE':
        fileUrl = student.domicileCertificateUrl;
        break;

      case 'INCOME':
        fileUrl = student.incomeCertificateUrl;
        break;

      default:
        throw new BadRequestException('Invalid document type');
    }

    if (!fileUrl) {
      throw new BadRequestException(
        `${documentType} document has not been uploaded.`,
      );
    }

    const fullPath = join(
      process.cwd(),
      fileUrl.replace(/^\//, ''),
    );

    if (!existsSync(fullPath)) {
      throw new NotFoundException(`File not found: ${fullPath}`);
    }

    const qrResult =
  await this.qrCodeService.detectQr(fullPath);


    console.log('====================');
    console.log('Student:', studentId);
    console.log('Document:', documentType);
    console.log('File URL:', fileUrl);
    console.log('Resolved Path:', fullPath);
    console.log('====================');

    const angles = [0, 90, 180, 270];

    let bestResult: Awaited<ReturnType<typeof Tesseract.recognize>> | null = null;
    let bestAngle = 0;

    for (const angle of angles) {
      console.log(`Testing ${angle}°...`);

      const processedImage = await sharp(fullPath)
        .rotate(angle)
        .grayscale()
        .normalize()
        .sharpen()
        .toBuffer();

      const result = await Tesseract.recognize(processedImage, 'eng');

      console.log(
        `Angle: ${angle}° | Confidence: ${result.data.confidence}`,
      );

      if (
        !bestResult ||
        result.data.confidence > bestResult.data.confidence
      ) {
        bestResult = result;
        bestAngle = angle;
      }
    }

    if (!bestResult) {
      throw new BadRequestException('OCR failed.');
    }

    const parsed = parserOcrText(bestResult.data.text);

    const rawText = bestResult.data.text.toLowerCase();

    const documentKeywords = {
      AADHAAR: [
        'government of india',
        'aadhaar',
        'unique identification authority',
      ],
      INCOME: [
        'income certificate',
        'annual income',
      ],
      CASTE: [
        'caste certificate',
        'scheduled caste',
        'other backward class',
      ],
      DOMICILE: [
        'domicile',
        'residence certificate',
      ],
    };

    let detectedDocumentType = 'UNKNOWN';

    for (const [type, keywords] of Object.entries(documentKeywords)) {
      if (keywords.some((keyword) => rawText.includes(keyword))) {
        detectedDocumentType = type;
        break;
      }
    }

    const documentMatched =
      detectedDocumentType === documentType.toUpperCase();

    const verification =
      compareOcrWithStudent(parsed, student);

    const fraud = this.fraudDetectionService.analyze({
  documentMatched,

  ocrConfidence: Math.round(bestResult.data.confidence),

  verificationConfidence: verification.confidence,

  qrFound: qrResult.found,

  duplicateDocument: false, // implement later

  imageQuality: Math.round(bestResult.data.confidence), // Placeholder for now
});

  let recommendation = 'MANUAL_REVIEW';

  if (!documentMatched || fraud.risk === 'HIGH') {
  recommendation = 'REJECT';
  } else if (
  verification.confidence >= 90 &&
  fraud.risk === 'LOW'
) {
  recommendation = 'AUTO_APPROVE';
}
    const summary: string[] = [];

    if (verification.comparison.name) {
      summary.push('Name matched');
    } else {
      summary.push('Name mismatch');
    }

    if (verification.comparison.dob) {
      summary.push('Date of Birth matched');
    } else {
      summary.push('Date of Birth mismatch');
    }

    if (verification.comparison.gender) {
      summary.push('Gender matched');
    } else {
      summary.push('Gender mismatch');
    }

    if (verification.comparison.aadhaar) {
      summary.push('Aadhaar Number matched');
    } else {
      summary.push('Aadhaar Number could not be verified');
    }

    if (!documentMatched) {
      summary.push(
        'Uploaded document type does not match selected document type',
      );
    }

   return {
  success: true,

  documentType,

  detectedDocumentType,

  documentMatched,

  qr: qrResult,

  fraud,

  rotation: bestAngle,

  ocrConfidence: Math.round(bestResult.data.confidence),

  verification,

  recommendation,

  summary,

  ocr: parsed,
};
  }
}
