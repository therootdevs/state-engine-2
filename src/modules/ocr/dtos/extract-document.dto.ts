import { IsEnum, IsNotEmpty, IsString } from 'class-validator';

export enum OcrDocumentType {
  AADHAAR = 'AADHAAR',
  CASTE = 'CASTE',
  DOMICILE = 'DOMICILE',
  INCOME = 'INCOME',
}

export class ExtractDocumentDto {
  @IsString()
  @IsNotEmpty()
  studentId: string;

  @IsEnum(OcrDocumentType)
  @IsNotEmpty()
  documentType: OcrDocumentType;
}
