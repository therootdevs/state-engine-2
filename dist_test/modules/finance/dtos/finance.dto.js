'use strict';
var __decorate =
  (this && this.__decorate) ||
  function (decorators, target, key, desc) {
    var c = arguments.length,
      r =
        c < 3
          ? target
          : desc === null
            ? (desc = Object.getOwnPropertyDescriptor(target, key))
            : desc,
      d;
    if (typeof Reflect === 'object' && typeof Reflect.decorate === 'function')
      r = Reflect.decorate(decorators, target, key, desc);
    else
      for (var i = decorators.length - 1; i >= 0; i--)
        if ((d = decorators[i]))
          r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return (c > 3 && r && Object.defineProperty(target, key, r), r);
  };
var __metadata =
  (this && this.__metadata) ||
  function (k, v) {
    if (typeof Reflect === 'object' && typeof Reflect.metadata === 'function')
      return Reflect.metadata(k, v);
  };
Object.defineProperty(exports, '__esModule', { value: true });
exports.ListFeeDiscountsQueryDto =
  exports.CreateFeeDiscountDto =
  exports.ListFeeStructuresQueryDto =
  exports.CreateFeeStructureDto =
  exports.CreateFeeInstallmentDto =
  exports.CreateReportJobDto =
  exports.CreateFeeInvoiceDto =
  exports.CreateFeeInvoiceLineDto =
  exports.UpdateFeeComponentDto =
  exports.CreateFeeComponentDto =
  exports.FeePolicyResponseDto =
  exports.UpdateFeePolicyDto =
  exports.UpdateReceiptBrandingDto =
  exports.LogReceiptDownloadDto =
  exports.FeeDemandResponseDto =
  exports.StudentLedgerEntryDto =
  exports.ReviewFeePaymentDto =
  exports.UpdateFeePaymentDto =
  exports.CreateFeePaymentDto =
  exports.UpdateFeeDemandDto =
  exports.CreateFeeDemandDto =
    void 0;
const class_validator_1 = require('class-validator');
const class_transformer_1 = require('class-transformer');
const client_1 = require('@prisma/client');
class CreateFeeDemandDto {}
exports.CreateFeeDemandDto = CreateFeeDemandDto;
__decorate(
  [(0, class_validator_1.IsUUID)(), __metadata('design:type', String)],
  CreateFeeDemandDto.prototype,
  'studentId',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(1, { message: 'Amount must be greater than 0' }),
    __metadata('design:type', Number),
  ],
  CreateFeeDemandDto.prototype,
  'amount',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsDateString)(), __metadata('design:type', String)],
  CreateFeeDemandDto.prototype,
  'dueDate',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  CreateFeeDemandDto.prototype,
  'description',
  void 0,
);
class UpdateFeeDemandDto {}
exports.UpdateFeeDemandDto = UpdateFeeDemandDto;
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(1, { message: 'Amount must be greater than 0' }),
    __metadata('design:type', Number),
  ],
  UpdateFeeDemandDto.prototype,
  'amount',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)(),
    __metadata('design:type', String),
  ],
  UpdateFeeDemandDto.prototype,
  'dueDate',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(client_1.FeePaymentStatus),
    __metadata('design:type', String),
  ],
  UpdateFeeDemandDto.prototype,
  'status',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  UpdateFeeDemandDto.prototype,
  'description',
  void 0,
);
class CreateFeePaymentDto {}
exports.CreateFeePaymentDto = CreateFeePaymentDto;
__decorate(
  [(0, class_validator_1.IsUUID)(), __metadata('design:type', String)],
  CreateFeePaymentDto.prototype,
  'studentId',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0.01, {
      message: 'Amount must be greater than 0',
    }),
    (0, class_validator_1.Max)(10000000, {
      message: 'Amount exceeds maximum allowed limit (10,000,000)',
    }),
    __metadata('design:type', Number),
  ],
  CreateFeePaymentDto.prototype,
  'amount',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsString)(), __metadata('design:type', String)],
  CreateFeePaymentDto.prototype,
  'paymentMethod',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  CreateFeePaymentDto.prototype,
  'transactionId',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  CreateFeePaymentDto.prototype,
  'remarks',
  void 0,
);
class UpdateFeePaymentDto {}
exports.UpdateFeePaymentDto = UpdateFeePaymentDto;
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  UpdateFeePaymentDto.prototype,
  'paymentMethod',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  UpdateFeePaymentDto.prototype,
  'remarks',
  void 0,
);
class ReviewFeePaymentDto {}
exports.ReviewFeePaymentDto = ReviewFeePaymentDto;
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  ReviewFeePaymentDto.prototype,
  'transactionId',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  ReviewFeePaymentDto.prototype,
  'approvalRemarks',
  void 0,
);
class StudentLedgerEntryDto {}
exports.StudentLedgerEntryDto = StudentLedgerEntryDto;
__decorate(
  [(0, class_validator_1.IsUUID)(), __metadata('design:type', String)],
  StudentLedgerEntryDto.prototype,
  'studentId',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsNumber)(), __metadata('design:type', Number)],
  StudentLedgerEntryDto.prototype,
  'debit',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsNumber)(), __metadata('design:type', Number)],
  StudentLedgerEntryDto.prototype,
  'credit',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsString)(), __metadata('design:type', String)],
  StudentLedgerEntryDto.prototype,
  'description',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsString)(), __metadata('design:type', String)],
  StudentLedgerEntryDto.prototype,
  'transactionType',
  void 0,
);
class FeeDemandResponseDto {}
exports.FeeDemandResponseDto = FeeDemandResponseDto;
class LogReceiptDownloadDto {}
exports.LogReceiptDownloadDto = LogReceiptDownloadDto;
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  LogReceiptDownloadDto.prototype,
  'receiptNo',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsIn)(['COLLEGE', 'STUDENT', 'BOTH']),
    __metadata('design:type', String),
  ],
  LogReceiptDownloadDto.prototype,
  'copyType',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  LogReceiptDownloadDto.prototype,
  'metadata',
  void 0,
);
class UpdateReceiptBrandingDto {}
exports.UpdateReceiptBrandingDto = UpdateReceiptBrandingDto;
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  UpdateReceiptBrandingDto.prototype,
  'receiptSealUrl',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  UpdateReceiptBrandingDto.prototype,
  'receiptSignUrl',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  UpdateReceiptBrandingDto.prototype,
  'receiptAccountantName',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  UpdateReceiptBrandingDto.prototype,
  'receiptFooterNote',
  void 0,
);
class UpdateFeePolicyDto {}
exports.UpdateFeePolicyDto = UpdateFeePolicyDto;
__decorate(
  [
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata('design:type', Number),
  ],
  UpdateFeePolicyDto.prototype,
  'amount',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata('design:type', Boolean),
  ],
  UpdateFeePolicyDto.prototype,
  'isActive',
  void 0,
);
class FeePolicyResponseDto {}
exports.FeePolicyResponseDto = FeePolicyResponseDto;
class CreateFeeComponentDto {}
exports.CreateFeeComponentDto = CreateFeeComponentDto;
__decorate(
  [(0, class_validator_1.IsString)(), __metadata('design:type', String)],
  CreateFeeComponentDto.prototype,
  'code',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsString)(), __metadata('design:type', String)],
  CreateFeeComponentDto.prototype,
  'name',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  CreateFeeComponentDto.prototype,
  'description',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata('design:type', Boolean),
  ],
  CreateFeeComponentDto.prototype,
  'isMandatory',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata('design:type', Boolean),
  ],
  CreateFeeComponentDto.prototype,
  'isActive',
  void 0,
);
class UpdateFeeComponentDto {}
exports.UpdateFeeComponentDto = UpdateFeeComponentDto;
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  UpdateFeeComponentDto.prototype,
  'name',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  UpdateFeeComponentDto.prototype,
  'description',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata('design:type', Boolean),
  ],
  UpdateFeeComponentDto.prototype,
  'isMandatory',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata('design:type', Boolean),
  ],
  UpdateFeeComponentDto.prototype,
  'isActive',
  void 0,
);
class CreateFeeInvoiceLineDto {}
exports.CreateFeeInvoiceLineDto = CreateFeeInvoiceLineDto;
__decorate(
  [(0, class_validator_1.IsUUID)(), __metadata('design:type', String)],
  CreateFeeInvoiceLineDto.prototype,
  'componentId',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata('design:type', Number),
  ],
  CreateFeeInvoiceLineDto.prototype,
  'amount',
  void 0,
);
class CreateFeeInvoiceDto {}
exports.CreateFeeInvoiceDto = CreateFeeInvoiceDto;
__decorate(
  [(0, class_validator_1.IsUUID)(), __metadata('design:type', String)],
  CreateFeeInvoiceDto.prototype,
  'studentId',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsDateString)(), __metadata('design:type', String)],
  CreateFeeInvoiceDto.prototype,
  'dueDate',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  CreateFeeInvoiceDto.prototype,
  'remarks',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => CreateFeeInvoiceLineDto),
    __metadata('design:type', Array),
  ],
  CreateFeeInvoiceDto.prototype,
  'lines',
  void 0,
);
class CreateReportJobDto {}
exports.CreateReportJobDto = CreateReportJobDto;
__decorate(
  [
    (0, class_validator_1.IsIn)([
      'FINANCE_COLLECTION',
      'FINANCE_OUTSTANDING',
      'ATTENDANCE_SUMMARY',
      'EXAM_RESULT_SUMMARY',
      'CUSTOM',
    ]),
    __metadata('design:type', String),
  ],
  CreateReportJobDto.prototype,
  'type',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsOptional)(), __metadata('design:type', Object)],
  CreateReportJobDto.prototype,
  'payload',
  void 0,
);
class CreateFeeInstallmentDto {}
exports.CreateFeeInstallmentDto = CreateFeeInstallmentDto;
__decorate(
  [
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(1),
    __metadata('design:type', Number),
  ],
  CreateFeeInstallmentDto.prototype,
  'installmentNumber',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata('design:type', Number),
  ],
  CreateFeeInstallmentDto.prototype,
  'amount',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsDateString)(), __metadata('design:type', String)],
  CreateFeeInstallmentDto.prototype,
  'dueDate',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  CreateFeeInstallmentDto.prototype,
  'label',
  void 0,
);
class CreateFeeStructureDto {}
exports.CreateFeeStructureDto = CreateFeeStructureDto;
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)(),
    __metadata('design:type', String),
  ],
  CreateFeeStructureDto.prototype,
  'academicYearId',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsString)(), __metadata('design:type', String)],
  CreateFeeStructureDto.prototype,
  'name',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsIn)(['GENERAL', 'SC_ST', 'OBC']),
    __metadata('design:type', String),
  ],
  CreateFeeStructureDto.prototype,
  'category',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsIn)(['FIRST_YEAR', 'DSE']),
    __metadata('design:type', String),
  ],
  CreateFeeStructureDto.prototype,
  'admissionRoute',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsIn)(['FIRST', 'SECOND', 'THIRD', 'FINAL']),
    __metadata('design:type', String),
  ],
  CreateFeeStructureDto.prototype,
  'studyYear',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata('design:type', Number),
  ],
  CreateFeeStructureDto.prototype,
  'totalAmount',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata('design:type', Boolean),
  ],
  CreateFeeStructureDto.prototype,
  'isActive',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => CreateFeeInstallmentDto),
    __metadata('design:type', Array),
  ],
  CreateFeeStructureDto.prototype,
  'installments',
  void 0,
);
class ListFeeStructuresQueryDto {}
exports.ListFeeStructuresQueryDto = ListFeeStructuresQueryDto;
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)(),
    __metadata('design:type', String),
  ],
  ListFeeStructuresQueryDto.prototype,
  'academicYearId',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsIn)(['GENERAL', 'SC_ST', 'OBC']),
    __metadata('design:type', String),
  ],
  ListFeeStructuresQueryDto.prototype,
  'category',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsIn)(['FIRST_YEAR', 'DSE']),
    __metadata('design:type', String),
  ],
  ListFeeStructuresQueryDto.prototype,
  'admissionRoute',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsIn)(['FIRST', 'SECOND', 'THIRD', 'FINAL']),
    __metadata('design:type', String),
  ],
  ListFeeStructuresQueryDto.prototype,
  'studyYear',
  void 0,
);
class CreateFeeDiscountDto {}
exports.CreateFeeDiscountDto = CreateFeeDiscountDto;
__decorate(
  [(0, class_validator_1.IsUUID)(), __metadata('design:type', String)],
  CreateFeeDiscountDto.prototype,
  'studentId',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)(),
    __metadata('design:type', String),
  ],
  CreateFeeDiscountDto.prototype,
  'academicYearId',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsString)(), __metadata('design:type', String)],
  CreateFeeDiscountDto.prototype,
  'name',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsIn)(['FLAT', 'PERCENT']),
    __metadata('design:type', String),
  ],
  CreateFeeDiscountDto.prototype,
  'discountType',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata('design:type', Number),
  ],
  CreateFeeDiscountDto.prototype,
  'amount',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  CreateFeeDiscountDto.prototype,
  'remarks',
  void 0,
);
class ListFeeDiscountsQueryDto {}
exports.ListFeeDiscountsQueryDto = ListFeeDiscountsQueryDto;
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)(),
    __metadata('design:type', String),
  ],
  ListFeeDiscountsQueryDto.prototype,
  'studentId',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)(),
    __metadata('design:type', String),
  ],
  ListFeeDiscountsQueryDto.prototype,
  'academicYearId',
  void 0,
);
//# sourceMappingURL=finance.dto.js.map
