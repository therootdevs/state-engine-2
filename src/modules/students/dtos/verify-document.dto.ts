import { IsIn } from 'class-validator';

export class VerifyDocumentDto {

  @IsIn(['CASTE', 'DOMICILE', 'INCOME', 'AADHAAR'])
  documentType: string;
}
