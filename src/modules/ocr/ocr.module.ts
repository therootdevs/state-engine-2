import { Module } from '@nestjs/common';
import { OcrController } from './ocr.controller';
import { OcrService } from './ocr.service';
import { PrismaService } from '@/common/database/prisma.service';
import { QrCodeService } from './qr-code.service';
import { FraudDetectionService } from './fraud-detection.service';

@Module({
  controllers: [OcrController],
  providers: [
    OcrService,
    PrismaService,
    QrCodeService,
    FraudDetectionService,
  ],
  exports: [
    OcrService,
    QrCodeService,
  ],
})
export class OcrModule {}