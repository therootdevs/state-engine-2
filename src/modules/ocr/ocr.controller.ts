import { Body, Controller, Post } from '@nestjs/common';
import { OcrService } from './ocr.service';
import { ExtractDocumentDto } from './dtos/extract-document.dto';

@Controller('ocr')
export class OcrController {
  constructor(
    private readonly ocrService: OcrService,
  ) {}

  @Post('extract')
  async extract(@Body() body: ExtractDocumentDto) {
    return this.ocrService.extractDocument(
      body.studentId,
      body.documentType,
    );
  }
}