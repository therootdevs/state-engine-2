import { CampusService } from '@/modules/campus/services/campus.service';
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
export declare class CampusController {
  private campusService;
  constructor(campusService: CampusService);
  createFeedbackForm(
    companyId: string,
    userId: string,
    dto: CreateFeedbackFormDto,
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
    userId: string,
    itemId: string,
    dto: AddInventoryLogDto,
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
  sendCertificateOtp(companyId: string, requestId: string): Promise<any>;
  verifyCertificateOtp(
    companyId: string,
    requestId: string,
    dto: VerifyCertificateOtpDto,
  ): Promise<any>;
  reviewCertificateRequest(
    companyId: string,
    userId: string,
    requestId: string,
    dto: ReviewCertificateRequestDto,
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
    userId: string,
    requestId: string,
    dto: ReviewLeaveRequestDto,
  ): Promise<any>;
}
