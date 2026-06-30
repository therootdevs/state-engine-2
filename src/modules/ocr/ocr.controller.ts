import { Body, Controller, Post } from '@nestjs/common';
import { OcrService } from './ocr.service';

@Controller('ocr')
export class OcrController {
  constructor(
    private readonly ocrService: OcrService,
  ) {}

  @Post('extract')
  async extract(
    @Body()
    body: {
      studentId: string;
      documentType: string;
    },
  ) {
    return this.ocrService.extractDocument(
      body.studentId,
      body.documentType,
    );
  }
}