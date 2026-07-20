import { PrismaService } from '@/common/database/prisma.service';
import {
  AddFeedbackQuestionDto,
  AddInventoryLogDto,
  ApplyTnpJobDto,
  CreateCertificateRequestDto,
  CreateFeedbackFormDto,
  CreateHostelAllocationDto,
  CreateHostelBlockDto,
  CreateHostelRoomDto,
  CreateIdCardTemplateDto,
  CreateInventoryItemDto,
  CreateLmsMaterialDto,
  CreateMentorAssignmentDto,
  CreateTnpJobDto,
  CreateLeaveRequestDto,
  ReviewLeaveRequestDto,
  ReviewCertificateRequestDto,
  SubmitFeedbackDto,
  VerifyCertificateOtpDto,
} from '@/modules/campus/dtos/campus.dto';
export declare class CampusService {
  private prisma;
  constructor(prisma: PrismaService);
  createFeedbackForm(
    companyId: string,
    dto: CreateFeedbackFormDto,
    userId: string,
  ): Promise<any>;
  listFeedbackForms(companyId: string): Promise<any>;
  addFeedbackQuestion(
    companyId: string,
    formId: string,
    dto: AddFeedbackQuestionDto,
  ): Promise<any>;
  submitFeedback(
    companyId: string,
    formId: string,
    dto: SubmitFeedbackDto,
  ): Promise<any>;
  getFeedbackResponses(companyId: string, formId: string): Promise<any>;
  createLmsMaterial(companyId: string, dto: CreateLmsMaterialDto): Promise<any>;
  listLmsMaterials(companyId: string, subjectCode?: string): Promise<any>;
  createInventoryItem(
    companyId: string,
    dto: CreateInventoryItemDto,
  ): Promise<any>;
  listInventoryItems(companyId: string): Promise<any>;
  addInventoryLog(
    companyId: string,
    itemId: string,
    dto: AddInventoryLogDto,
    userId: string,
  ): Promise<any>;
  assignMentor(companyId: string, dto: CreateMentorAssignmentDto): Promise<any>;
  listMentorAssignments(companyId: string): Promise<any>;
  createTnpJob(companyId: string, dto: CreateTnpJobDto): Promise<any>;
  listTnpJobs(companyId: string): Promise<any>;
  applyTnpJob(
    companyId: string,
    jobId: string,
    dto: ApplyTnpJobDto,
  ): Promise<any>;
  listTnpApplications(companyId: string): Promise<any>;
  createHostelBlock(companyId: string, dto: CreateHostelBlockDto): Promise<any>;
  listHostelBlocks(companyId: string): Promise<any>;
  createHostelRoom(companyId: string, dto: CreateHostelRoomDto): Promise<any>;
  allocateHostel(
    companyId: string,
    dto: CreateHostelAllocationDto,
  ): Promise<any>;
  listHostelAllocations(companyId: string): Promise<any>;
  createCertificateRequest(
    companyId: string,
    dto: CreateCertificateRequestDto,
  ): Promise<any>;
  sendCertificateOtp(requestId: string, companyId: string): Promise<any>;
  verifyCertificateOtp(
    requestId: string,
    companyId: string,
    dto: VerifyCertificateOtpDto,
  ): Promise<any>;
  reviewCertificateRequest(
    requestId: string,
    companyId: string,
    dto: ReviewCertificateRequestDto,
    userId: string,
  ): Promise<any>;
  listCertificateRequests(companyId: string, status?: string): Promise<any>;
  createIdCardTemplate(
    companyId: string,
    dto: CreateIdCardTemplateDto,
  ): Promise<any>;
  generateIdCard(companyId: string, studentId: string): Promise<any>;
  getLatestIdCard(companyId: string, studentId: string): Promise<any>;
  createLeaveRequest(
    companyId: string,
    userId: string,
    dto: CreateLeaveRequestDto,
  ): Promise<any>;
  listLeaveRequests(
    companyId: string,
    userId: string,
    status?: 'PENDING' | 'APPROVED' | 'REJECTED',
  ): Promise<any>;
  reviewLeaveRequest(
    companyId: string,
    requestId: string,
    reviewerUserId: string,
    dto: ReviewLeaveRequestDto,
  ): Promise<any>;
}
