import { FinanceService } from '@/modules/finance/services/finance.service';
import {
  CreateFeeDemandDto,
  UpdateFeeDemandDto,
  CreateFeePaymentDto,
  ReviewFeePaymentDto,
  LogReceiptDownloadDto,
  UpdateReceiptBrandingDto,
  UpdateFeePolicyDto,
  CreateFeeComponentDto,
  UpdateFeeComponentDto,
  CreateFeeInvoiceDto,
  CreateReportJobDto,
  CreateFeeStructureDto,
  ListFeeStructuresQueryDto,
  CreateFeeDiscountDto,
  ListFeeDiscountsQueryDto,
} from '@/modules/finance/dtos/finance.dto';
type FeeCategory = 'GENERAL' | 'SC_ST' | 'OBC';
export declare class FinanceController {
  private financeService;
  constructor(financeService: FinanceService);
  getFeePolicies(companyId: string): Promise<
    {
      id: string;
      createdAt: Date;
      companyId: string;
      isActive: boolean;
      updatedAt: Date;
      category: import('.prisma/client').$Enums.StudentCategory;
      defaultAmount: number;
    }[]
  >;
  updateFeePolicy(
    companyId: string,
    category: FeeCategory,
    dto: UpdateFeePolicyDto,
  ): Promise<{
    id: string;
    createdAt: Date;
    companyId: string;
    isActive: boolean;
    updatedAt: Date;
    category: import('.prisma/client').$Enums.StudentCategory;
    defaultAmount: number;
  }>;
  createFeeComponent(
    companyId: string,
    dto: CreateFeeComponentDto,
  ): Promise<{
    id: string;
    createdAt: Date;
    companyId: string;
    name: string;
    isActive: boolean;
    updatedAt: Date;
    description: string | null;
    code: string;
    isMandatory: boolean;
  }>;
  getFeeComponents(companyId: string): Promise<
    {
      id: string;
      createdAt: Date;
      companyId: string;
      name: string;
      isActive: boolean;
      updatedAt: Date;
      description: string | null;
      code: string;
      isMandatory: boolean;
    }[]
  >;
  updateFeeComponent(
    companyId: string,
    componentId: string,
    dto: UpdateFeeComponentDto,
  ): Promise<{
    id: string;
    createdAt: Date;
    companyId: string;
    name: string;
    isActive: boolean;
    updatedAt: Date;
    description: string | null;
    code: string;
    isMandatory: boolean;
  }>;
  createFeeStructure(
    companyId: string,
    dto: CreateFeeStructureDto,
  ): Promise<any>;
  listFeeStructures(
    companyId: string,
    query: ListFeeStructuresQueryDto,
  ): Promise<any>;
  createFeeDiscount(
    companyId: string,
    userId: string,
    dto: CreateFeeDiscountDto,
  ): Promise<any>;
  listFeeDiscounts(
    companyId: string,
    query: ListFeeDiscountsQueryDto,
  ): Promise<any>;
  createFeeInvoice(
    companyId: string,
    userId: string,
    dto: CreateFeeInvoiceDto,
  ): Promise<{
    id: string;
    createdAt: Date;
    companyId: string;
    updatedAt: Date;
    studentId: string;
    semesterId: string | null;
    status: import('.prisma/client').$Enums.FeeInvoiceStatus;
    remarks: string | null;
    dueDate: Date;
    installmentNumber: number | null;
    totalAmount: number;
    invoiceNo: string;
    invoiceDate: Date;
    paidAmount: number;
    balanceAmount: number;
    feeStructureId: string | null;
    installmentId: string | null;
  }>;
  getFeeInvoices(
    companyId: string,
    skip?: number,
    take?: number,
  ): Promise<
    ({
      studentProfile: {
        user: {
          id: string;
          createdAt: Date;
          companyId: string;
          email: string;
          password: string;
          firstName: string;
          lastName: string;
          phone: string | null;
          avatar: string | null;
          isActive: boolean;
          lastLogin: Date | null;
          updatedAt: Date;
        };
      } & {
        id: string;
        createdAt: Date;
        userId: string;
        companyId: string;
        isActive: boolean;
        updatedAt: Date;
        departmentId: string | null;
        registrationNo: string;
        branchId: string;
        dateOfBirth: Date;
        gender: string;
        category: import('.prisma/client').$Enums.StudentCategory;
        admissionRoute: import('.prisma/client').$Enums.AdmissionRoute;
        studyYear: import('.prisma/client').$Enums.StudyYear;
        studentClass: string;
        rollNumber: number;
        admissionDate: Date;
        deletedAt: Date | null;
        deletionReason: string | null;
      };
      lines: ({
        component: {
          id: string;
          createdAt: Date;
          companyId: string;
          name: string;
          isActive: boolean;
          updatedAt: Date;
          description: string | null;
          code: string;
          isMandatory: boolean;
        };
      } & {
        id: string;
        createdAt: Date;
        companyId: string;
        updatedAt: Date;
        amount: number;
        componentId: string;
        paidAmount: number;
        balanceAmount: number;
        invoiceId: string;
      })[];
    } & {
      id: string;
      createdAt: Date;
      companyId: string;
      updatedAt: Date;
      studentId: string;
      semesterId: string | null;
      status: import('.prisma/client').$Enums.FeeInvoiceStatus;
      remarks: string | null;
      dueDate: Date;
      installmentNumber: number | null;
      totalAmount: number;
      invoiceNo: string;
      invoiceDate: Date;
      paidAmount: number;
      balanceAmount: number;
      feeStructureId: string | null;
      installmentId: string | null;
    })[]
  >;
  getOutstandingAging(companyId: string): Promise<{
    buckets: {
      b0_30: number;
      b31_60: number;
      b61_90: number;
      b90_plus: number;
    };
    demands: ({
      studentProfile: {
        user: {
          id: string;
          createdAt: Date;
          companyId: string;
          email: string;
          password: string;
          firstName: string;
          lastName: string;
          phone: string | null;
          avatar: string | null;
          isActive: boolean;
          lastLogin: Date | null;
          updatedAt: Date;
        };
      } & {
        id: string;
        createdAt: Date;
        userId: string;
        companyId: string;
        isActive: boolean;
        updatedAt: Date;
        departmentId: string | null;
        registrationNo: string;
        branchId: string;
        dateOfBirth: Date;
        gender: string;
        category: import('.prisma/client').$Enums.StudentCategory;
        admissionRoute: import('.prisma/client').$Enums.AdmissionRoute;
        studyYear: import('.prisma/client').$Enums.StudyYear;
        studentClass: string;
        rollNumber: number;
        admissionDate: Date;
        deletedAt: Date | null;
        deletionReason: string | null;
      };
    } & {
      id: string;
      createdAt: Date;
      companyId: string;
      updatedAt: Date;
      description: string | null;
      studentId: string;
      status: import('.prisma/client').$Enums.FeePaymentStatus;
      amount: number;
      dueDate: Date;
    })[];
    totalOutstanding: number;
  }>;
  createReportJob(
    companyId: string,
    userId: string,
    dto: CreateReportJobDto,
  ): Promise<{
    id: string;
    createdAt: Date;
    companyId: string;
    updatedAt: Date;
    status: import('.prisma/client').$Enums.ReportJobStatus;
    type: import('.prisma/client').$Enums.ReportJobType;
    payload: string | null;
    requestedByUserId: string | null;
    fileName: string | null;
    fileUrl: string | null;
    errorMessage: string | null;
    startedAt: Date | null;
    completedAt: Date | null;
  }>;
  listReportJobs(
    companyId: string,
    status?: string,
  ): Promise<
    {
      id: string;
      createdAt: Date;
      companyId: string;
      updatedAt: Date;
      status: import('.prisma/client').$Enums.ReportJobStatus;
      type: import('.prisma/client').$Enums.ReportJobType;
      payload: string | null;
      requestedByUserId: string | null;
      fileName: string | null;
      fileUrl: string | null;
      errorMessage: string | null;
      startedAt: Date | null;
      completedAt: Date | null;
    }[]
  >;
  createFeeDemand(
    companyId: string,
    createFeeDemandDto: CreateFeeDemandDto,
  ): Promise<
    {
      studentProfile: {
        id: string;
        createdAt: Date;
        userId: string;
        companyId: string;
        isActive: boolean;
        updatedAt: Date;
        departmentId: string | null;
        registrationNo: string;
        branchId: string;
        dateOfBirth: Date;
        gender: string;
        category: import('.prisma/client').$Enums.StudentCategory;
        admissionRoute: import('.prisma/client').$Enums.AdmissionRoute;
        studyYear: import('.prisma/client').$Enums.StudyYear;
        studentClass: string;
        rollNumber: number;
        admissionDate: Date;
        deletedAt: Date | null;
        deletionReason: string | null;
      };
    } & {
      id: string;
      createdAt: Date;
      companyId: string;
      updatedAt: Date;
      description: string | null;
      studentId: string;
      status: import('.prisma/client').$Enums.FeePaymentStatus;
      amount: number;
      dueDate: Date;
    }
  >;
  getFeeDemands(
    companyId: string,
    userId: string,
    req: any,
    skip?: number,
    take?: number,
    studentId?: string,
  ): Promise<
    | {
        id: string;
        createdAt: Date;
        companyId: string;
        updatedAt: Date;
        description: string | null;
        studentId: string;
        status: import('.prisma/client').$Enums.FeePaymentStatus;
        amount: number;
        dueDate: Date;
      }[]
    | {
        data: {
          id: string;
          createdAt: Date;
          companyId: string;
          updatedAt: Date;
          description: string | null;
          studentId: string;
          status: import('.prisma/client').$Enums.FeePaymentStatus;
          amount: number;
          dueDate: Date;
        }[];
        summary: {
          studentId: string;
          totalAmount: number;
          pendingAmount: number;
          status: string;
        };
      }
    | {
        data: ({
          studentProfile: {
            user: {
              id: string;
              createdAt: Date;
              companyId: string;
              email: string;
              password: string;
              firstName: string;
              lastName: string;
              phone: string | null;
              avatar: string | null;
              isActive: boolean;
              lastLogin: Date | null;
              updatedAt: Date;
            };
          } & {
            id: string;
            createdAt: Date;
            userId: string;
            companyId: string;
            isActive: boolean;
            updatedAt: Date;
            departmentId: string | null;
            registrationNo: string;
            branchId: string;
            dateOfBirth: Date;
            gender: string;
            category: import('.prisma/client').$Enums.StudentCategory;
            admissionRoute: import('.prisma/client').$Enums.AdmissionRoute;
            studyYear: import('.prisma/client').$Enums.StudyYear;
            studentClass: string;
            rollNumber: number;
            admissionDate: Date;
            deletedAt: Date | null;
            deletionReason: string | null;
          };
        } & {
          id: string;
          createdAt: Date;
          companyId: string;
          updatedAt: Date;
          description: string | null;
          studentId: string;
          status: import('.prisma/client').$Enums.FeePaymentStatus;
          amount: number;
          dueDate: Date;
        })[];
        pagination: {
          total: number;
          skip: number;
          take: number;
        };
      }
  >;
  getFeeDemand(
    demandId: string,
    companyId: string,
  ): Promise<
    {
      studentProfile: {
        user: {
          id: string;
          createdAt: Date;
          companyId: string;
          email: string;
          password: string;
          firstName: string;
          lastName: string;
          phone: string | null;
          avatar: string | null;
          isActive: boolean;
          lastLogin: Date | null;
          updatedAt: Date;
        };
      } & {
        id: string;
        createdAt: Date;
        userId: string;
        companyId: string;
        isActive: boolean;
        updatedAt: Date;
        departmentId: string | null;
        registrationNo: string;
        branchId: string;
        dateOfBirth: Date;
        gender: string;
        category: import('.prisma/client').$Enums.StudentCategory;
        admissionRoute: import('.prisma/client').$Enums.AdmissionRoute;
        studyYear: import('.prisma/client').$Enums.StudyYear;
        studentClass: string;
        rollNumber: number;
        admissionDate: Date;
        deletedAt: Date | null;
        deletionReason: string | null;
      };
    } & {
      id: string;
      createdAt: Date;
      companyId: string;
      updatedAt: Date;
      description: string | null;
      studentId: string;
      status: import('.prisma/client').$Enums.FeePaymentStatus;
      amount: number;
      dueDate: Date;
    }
  >;
  getStudentFeeDemands(
    studentId: string,
    companyId: string,
  ): Promise<
    {
      id: string;
      createdAt: Date;
      companyId: string;
      updatedAt: Date;
      description: string | null;
      studentId: string;
      status: import('.prisma/client').$Enums.FeePaymentStatus;
      amount: number;
      dueDate: Date;
    }[]
  >;
  updateFeeDemand(
    demandId: string,
    companyId: string,
    userId: string,
    updateFeeDemandDto: UpdateFeeDemandDto,
  ): Promise<
    {
      studentProfile: {
        user: {
          id: string;
          createdAt: Date;
          companyId: string;
          email: string;
          password: string;
          firstName: string;
          lastName: string;
          phone: string | null;
          avatar: string | null;
          isActive: boolean;
          lastLogin: Date | null;
          updatedAt: Date;
        };
      } & {
        id: string;
        createdAt: Date;
        userId: string;
        companyId: string;
        isActive: boolean;
        updatedAt: Date;
        departmentId: string | null;
        registrationNo: string;
        branchId: string;
        dateOfBirth: Date;
        gender: string;
        category: import('.prisma/client').$Enums.StudentCategory;
        admissionRoute: import('.prisma/client').$Enums.AdmissionRoute;
        studyYear: import('.prisma/client').$Enums.StudyYear;
        studentClass: string;
        rollNumber: number;
        admissionDate: Date;
        deletedAt: Date | null;
        deletionReason: string | null;
      };
    } & {
      id: string;
      createdAt: Date;
      companyId: string;
      updatedAt: Date;
      description: string | null;
      studentId: string;
      status: import('.prisma/client').$Enums.FeePaymentStatus;
      amount: number;
      dueDate: Date;
    }
  >;
  deleteFeeDemand(
    demandId: string,
    companyId: string,
  ): Promise<{
    id: string;
    createdAt: Date;
    companyId: string;
    updatedAt: Date;
    description: string | null;
    studentId: string;
    status: import('.prisma/client').$Enums.FeePaymentStatus;
    amount: number;
    dueDate: Date;
  }>;
  recordFeePaymentCanonical(
    companyId: string,
    userId: string,
    req: any,
    createFeePaymentDto: CreateFeePaymentDto,
  ): Promise<
    | {
        message: string;
        studentProfile: {
          id: string;
          createdAt: Date;
          userId: string;
          companyId: string;
          isActive: boolean;
          updatedAt: Date;
          departmentId: string | null;
          registrationNo: string;
          branchId: string;
          dateOfBirth: Date;
          gender: string;
          category: import('.prisma/client').$Enums.StudentCategory;
          admissionRoute: import('.prisma/client').$Enums.AdmissionRoute;
          studyYear: import('.prisma/client').$Enums.StudyYear;
          studentClass: string;
          rollNumber: number;
          admissionDate: Date;
          deletedAt: Date | null;
          deletionReason: string | null;
        };
        id: string;
        createdAt: Date;
        companyId: string;
        updatedAt: Date;
        studentId: string;
        amount: number;
        remarks: string | null;
        paymentDate: Date;
        paymentMethod: string;
        transactionId: string | null;
        approvalStatus: import('.prisma/client').$Enums.PaymentApprovalStatus;
        approvalRemarks: string | null;
        approvedAt: Date | null;
        approvedByUserId: string | null;
      }
    | {
        receiptNo: any;
        receiptFinancialYear: string;
        emailDispatch: {
          queued: boolean;
        };
        studentProfile: {
          id: string;
          createdAt: Date;
          userId: string;
          companyId: string;
          isActive: boolean;
          updatedAt: Date;
          departmentId: string | null;
          registrationNo: string;
          branchId: string;
          dateOfBirth: Date;
          gender: string;
          category: import('.prisma/client').$Enums.StudentCategory;
          admissionRoute: import('.prisma/client').$Enums.AdmissionRoute;
          studyYear: import('.prisma/client').$Enums.StudyYear;
          studentClass: string;
          rollNumber: number;
          admissionDate: Date;
          deletedAt: Date | null;
          deletionReason: string | null;
        };
        id: string;
        createdAt: Date;
        companyId: string;
        updatedAt: Date;
        studentId: string;
        amount: number;
        remarks: string | null;
        paymentDate: Date;
        paymentMethod: string;
        transactionId: string | null;
        approvalStatus: import('.prisma/client').$Enums.PaymentApprovalStatus;
        approvalRemarks: string | null;
        approvedAt: Date | null;
        approvedByUserId: string | null;
      }
  >;
  recordFeePayment(
    companyId: string,
    userId: string,
    req: any,
    createFeePaymentDto: CreateFeePaymentDto,
  ): Promise<
    | {
        message: string;
        studentProfile: {
          id: string;
          createdAt: Date;
          userId: string;
          companyId: string;
          isActive: boolean;
          updatedAt: Date;
          departmentId: string | null;
          registrationNo: string;
          branchId: string;
          dateOfBirth: Date;
          gender: string;
          category: import('.prisma/client').$Enums.StudentCategory;
          admissionRoute: import('.prisma/client').$Enums.AdmissionRoute;
          studyYear: import('.prisma/client').$Enums.StudyYear;
          studentClass: string;
          rollNumber: number;
          admissionDate: Date;
          deletedAt: Date | null;
          deletionReason: string | null;
        };
        id: string;
        createdAt: Date;
        companyId: string;
        updatedAt: Date;
        studentId: string;
        amount: number;
        remarks: string | null;
        paymentDate: Date;
        paymentMethod: string;
        transactionId: string | null;
        approvalStatus: import('.prisma/client').$Enums.PaymentApprovalStatus;
        approvalRemarks: string | null;
        approvedAt: Date | null;
        approvedByUserId: string | null;
      }
    | {
        receiptNo: any;
        receiptFinancialYear: string;
        emailDispatch: {
          queued: boolean;
        };
        studentProfile: {
          id: string;
          createdAt: Date;
          userId: string;
          companyId: string;
          isActive: boolean;
          updatedAt: Date;
          departmentId: string | null;
          registrationNo: string;
          branchId: string;
          dateOfBirth: Date;
          gender: string;
          category: import('.prisma/client').$Enums.StudentCategory;
          admissionRoute: import('.prisma/client').$Enums.AdmissionRoute;
          studyYear: import('.prisma/client').$Enums.StudyYear;
          studentClass: string;
          rollNumber: number;
          admissionDate: Date;
          deletedAt: Date | null;
          deletionReason: string | null;
        };
        id: string;
        createdAt: Date;
        companyId: string;
        updatedAt: Date;
        studentId: string;
        amount: number;
        remarks: string | null;
        paymentDate: Date;
        paymentMethod: string;
        transactionId: string | null;
        approvalStatus: import('.prisma/client').$Enums.PaymentApprovalStatus;
        approvalRemarks: string | null;
        approvedAt: Date | null;
        approvedByUserId: string | null;
      }
  >;
  approveFeePaymentCanonical(
    paymentId: string,
    companyId: string,
    userId: string,
    dto: ReviewFeePaymentDto,
  ): Promise<
    | {
        message: string;
        paymentId: string;
        receiptNo?: undefined;
        emailDispatch?: undefined;
      }
    | {
        message: string;
        paymentId: string;
        receiptNo: any;
        emailDispatch: {
          queued: boolean;
        };
      }
  >;
  approveFeePayment(
    paymentId: string,
    companyId: string,
    userId: string,
    dto: ReviewFeePaymentDto,
  ): Promise<
    | {
        message: string;
        paymentId: string;
        receiptNo?: undefined;
        emailDispatch?: undefined;
      }
    | {
        message: string;
        paymentId: string;
        receiptNo: any;
        emailDispatch: {
          queued: boolean;
        };
      }
  >;
  rejectFeePaymentCanonical(
    paymentId: string,
    companyId: string,
    userId: string,
    dto: ReviewFeePaymentDto,
  ): Promise<{
    id: string;
    createdAt: Date;
    companyId: string;
    updatedAt: Date;
    studentId: string;
    amount: number;
    remarks: string | null;
    paymentDate: Date;
    paymentMethod: string;
    transactionId: string | null;
    approvalStatus: import('.prisma/client').$Enums.PaymentApprovalStatus;
    approvalRemarks: string | null;
    approvedAt: Date | null;
    approvedByUserId: string | null;
  }>;
  rejectFeePayment(
    paymentId: string,
    companyId: string,
    userId: string,
    dto: ReviewFeePaymentDto,
  ): Promise<{
    id: string;
    createdAt: Date;
    companyId: string;
    updatedAt: Date;
    studentId: string;
    amount: number;
    remarks: string | null;
    paymentDate: Date;
    paymentMethod: string;
    transactionId: string | null;
    approvalStatus: import('.prisma/client').$Enums.PaymentApprovalStatus;
    approvalRemarks: string | null;
    approvedAt: Date | null;
    approvedByUserId: string | null;
  }>;
  getFeePaymentsCanonical(
    companyId: string,
    skip?: number,
    take?: number,
    approvalStatus?: 'PENDING' | 'APPROVED' | 'REJECTED',
  ): Promise<{
    data: any;
    pagination: {
      total: number;
      skip: number;
      take: number;
    };
  }>;
  getFeePayments(
    companyId: string,
    skip?: number,
    take?: number,
    approvalStatus?: 'PENDING' | 'APPROVED' | 'REJECTED',
  ): Promise<{
    data: any;
    pagination: {
      total: number;
      skip: number;
      take: number;
    };
  }>;
  getFeePaymentCanonical(
    paymentId: string,
    companyId: string,
  ): Promise<
    {
      studentProfile: {
        user: {
          id: string;
          createdAt: Date;
          companyId: string;
          email: string;
          password: string;
          firstName: string;
          lastName: string;
          phone: string | null;
          avatar: string | null;
          isActive: boolean;
          lastLogin: Date | null;
          updatedAt: Date;
        };
      } & {
        id: string;
        createdAt: Date;
        userId: string;
        companyId: string;
        isActive: boolean;
        updatedAt: Date;
        departmentId: string | null;
        registrationNo: string;
        branchId: string;
        dateOfBirth: Date;
        gender: string;
        category: import('.prisma/client').$Enums.StudentCategory;
        admissionRoute: import('.prisma/client').$Enums.AdmissionRoute;
        studyYear: import('.prisma/client').$Enums.StudyYear;
        studentClass: string;
        rollNumber: number;
        admissionDate: Date;
        deletedAt: Date | null;
        deletionReason: string | null;
      };
    } & {
      id: string;
      createdAt: Date;
      companyId: string;
      updatedAt: Date;
      studentId: string;
      amount: number;
      remarks: string | null;
      paymentDate: Date;
      paymentMethod: string;
      transactionId: string | null;
      approvalStatus: import('.prisma/client').$Enums.PaymentApprovalStatus;
      approvalRemarks: string | null;
      approvedAt: Date | null;
      approvedByUserId: string | null;
    }
  >;
  getFeePayment(
    paymentId: string,
    companyId: string,
  ): Promise<
    {
      studentProfile: {
        user: {
          id: string;
          createdAt: Date;
          companyId: string;
          email: string;
          password: string;
          firstName: string;
          lastName: string;
          phone: string | null;
          avatar: string | null;
          isActive: boolean;
          lastLogin: Date | null;
          updatedAt: Date;
        };
      } & {
        id: string;
        createdAt: Date;
        userId: string;
        companyId: string;
        isActive: boolean;
        updatedAt: Date;
        departmentId: string | null;
        registrationNo: string;
        branchId: string;
        dateOfBirth: Date;
        gender: string;
        category: import('.prisma/client').$Enums.StudentCategory;
        admissionRoute: import('.prisma/client').$Enums.AdmissionRoute;
        studyYear: import('.prisma/client').$Enums.StudyYear;
        studentClass: string;
        rollNumber: number;
        admissionDate: Date;
        deletedAt: Date | null;
        deletionReason: string | null;
      };
    } & {
      id: string;
      createdAt: Date;
      companyId: string;
      updatedAt: Date;
      studentId: string;
      amount: number;
      remarks: string | null;
      paymentDate: Date;
      paymentMethod: string;
      transactionId: string | null;
      approvalStatus: import('.prisma/client').$Enums.PaymentApprovalStatus;
      approvalRemarks: string | null;
      approvedAt: Date | null;
      approvedByUserId: string | null;
    }
  >;
  getStudentFeePaymentsCanonical(
    studentId: string,
    userId: string,
    companyId: string,
    req: any,
  ): Promise<any>;
  getStudentFeePayments(
    studentId: string,
    userId: string,
    companyId: string,
    req: any,
  ): Promise<any>;
  deleteFeePaymentCanonical(
    paymentId: string,
    companyId: string,
  ): Promise<{
    id: string;
    createdAt: Date;
    companyId: string;
    updatedAt: Date;
    studentId: string;
    amount: number;
    remarks: string | null;
    paymentDate: Date;
    paymentMethod: string;
    transactionId: string | null;
    approvalStatus: import('.prisma/client').$Enums.PaymentApprovalStatus;
    approvalRemarks: string | null;
    approvedAt: Date | null;
    approvedByUserId: string | null;
  }>;
  deleteFeePayment(
    paymentId: string,
    companyId: string,
  ): Promise<{
    id: string;
    createdAt: Date;
    companyId: string;
    updatedAt: Date;
    studentId: string;
    amount: number;
    remarks: string | null;
    paymentDate: Date;
    paymentMethod: string;
    transactionId: string | null;
    approvalStatus: import('.prisma/client').$Enums.PaymentApprovalStatus;
    approvalRemarks: string | null;
    approvedAt: Date | null;
    approvedByUserId: string | null;
  }>;
  getStudentLedger(
    studentId: string,
    companyId: string,
  ): Promise<{
    studentId: string;
    currentBalance: number;
    entries: {
      id: string;
      createdAt: Date;
      companyId: string;
      updatedAt: Date;
      description: string;
      studentId: string;
      debit: number;
      credit: number;
      balance: number;
      transactionType: string;
      transactionDate: Date;
    }[];
  }>;
  getStudentFinancialSummary(
    studentId: string,
    companyId: string,
  ): Promise<{
    studentId: string;
    totalDemanded: number;
    totalPaid: any;
    balance: number;
    totalPendingDemands: number;
    pendingAmount: number;
    overpaidAmount: number;
    demands: number;
    payments: any;
    pendingApprovals: number;
  }>;
  recalculateLedgerBalances(
    studentId: string,
    companyId: string,
  ): Promise<
    | {
        message: string;
        processed: number;
        currentBalance?: undefined;
      }
    | {
        message: string;
        processed: number;
        currentBalance: number;
      }
  >;
  clearCorruptedLedger(
    studentId: string,
    companyId: string,
  ): Promise<{
    message: string;
    deletedCount: number;
  }>;
  listReceiptLogs(
    companyId: string,
    financialYear?: string,
    skip?: number,
    take?: number,
  ): Promise<{
    data: any;
    pagination: {
      total: number;
      skip: number;
      take: number;
    };
  }>;
  getReceiptByPayment(
    paymentId: string,
    companyId: string,
  ): Promise<{
    receiptNo: any;
    financialYear: string;
    generatedAt: any;
    downloadCount: number;
    company: {
      id: string;
      name: string;
      email: string;
      phone: string | null;
      address: string | null;
      city: string | null;
      state: string | null;
      country: string | null;
      postalCode: string | null;
      logo: string | null;
      receiptSealUrl: any;
      receiptSignUrl: any;
      receiptAccountantName: any;
      receiptFooterNote: any;
    };
    student: {
      id: string;
      name: string;
      email: string;
      phone: string | null;
      registrationNo: string;
      class: string;
    };
    payment: {
      id: string;
      amount: number;
      paymentDate: Date;
      paymentMethod: string;
      transactionId: string | null;
      remarks: string | null;
    };
    feeDetails: {
      description: string;
      dueDate: Date | undefined;
      status: import('.prisma/client').$Enums.FeePaymentStatus | undefined;
    };
  }>;
  generateReceipt(
    paymentId: string,
    companyId: string,
    userId: string,
  ): Promise<{
    message: string;
    receiptNo: any;
    financialYear: string;
    logId: string;
  }>;
  logReceiptDownload(
    paymentId: string,
    companyId: string,
    userId: string,
    body: LogReceiptDownloadDto,
  ): Promise<{
    message: string;
    receiptNo: any;
    logId: string;
  }>;
  exportReceiptLogs(
    companyId: string,
    financialYear?: string,
    format?: 'csv' | 'xlsx',
  ): Promise<{
    fileName: string;
    contentType: string;
    base64: string;
    totalRows: any;
  }>;
  getReceiptBranding(companyId: string): Promise<{
    [x: string]:
      | {
          id: string;
          createdAt: Date;
          companyId: string;
          updatedAt: Date;
          roleId: string;
          feature: string;
          canView: boolean;
          canCreate: boolean;
          canUpdate: boolean;
          canDelete: boolean;
          dataScope: string;
        }[]
      | {
          id: string;
          createdAt: Date;
          companyId: string;
          name: string;
          updatedAt: Date;
          description: string | null;
          permissions: string[];
        }[]
      | {
          id: string;
          createdAt: Date;
          userId: string;
          companyId: string;
          isActive: boolean;
          updatedAt: Date;
          departmentId: string | null;
          registrationNo: string;
          branchId: string;
          dateOfBirth: Date;
          gender: string;
          category: import('.prisma/client').$Enums.StudentCategory;
          admissionRoute: import('.prisma/client').$Enums.AdmissionRoute;
          studyYear: import('.prisma/client').$Enums.StudyYear;
          studentClass: string;
          rollNumber: number;
          admissionDate: Date;
          deletedAt: Date | null;
          deletionReason: string | null;
        }[]
      | {
          id: string;
          createdAt: Date;
          companyId: string;
          updatedAt: Date;
          studentId: string;
          status: import('.prisma/client').$Enums.AttendanceStatus;
          sessionId: string;
          remark: string | null;
          recordedAt: Date;
        }[]
      | {
          id: string;
          createdAt: Date;
          companyId: string;
          updatedAt: Date;
          description: string | null;
          studentId: string;
          status: import('.prisma/client').$Enums.FeePaymentStatus;
          amount: number;
          dueDate: Date;
        }[]
      | {
          id: string;
          createdAt: Date;
          companyId: string;
          updatedAt: Date;
          studentId: string;
          amount: number;
          remarks: string | null;
          paymentDate: Date;
          paymentMethod: string;
          transactionId: string | null;
          approvalStatus: import('.prisma/client').$Enums.PaymentApprovalStatus;
          approvalRemarks: string | null;
          approvedAt: Date | null;
          approvedByUserId: string | null;
        }[]
      | {
          id: string;
          createdAt: Date;
          companyId: string;
          updatedAt: Date;
          description: string;
          studentId: string;
          debit: number;
          credit: number;
          balance: number;
          transactionType: string;
          transactionDate: Date;
        }[]
      | {
          id: string;
          createdAt: Date;
          companyId: string;
          name: string;
          isActive: boolean;
          updatedAt: Date;
          startDate: Date;
          endDate: Date;
        }[]
      | {
          id: string;
          createdAt: Date;
          companyId: string;
          name: string;
          isActive: boolean;
          updatedAt: Date;
          description: string | null;
          deletedAt: Date | null;
          deletionReason: string | null;
          code: string;
          credits: number;
        }[]
      | {
          academicYear: string;
          id: string;
          createdAt: Date;
          companyId: string;
          name: string;
          isActive: boolean;
          updatedAt: Date;
          departmentId: string;
          branchId: string;
          deletedAt: Date | null;
          deletionReason: string | null;
          sectionCode: string;
          academicYearId: string | null;
          capacity: number;
        }[]
      | {
          id: string;
          createdAt: Date;
          companyId: string;
          name: string;
          isActive: boolean;
          updatedAt: Date;
          branchId: string;
          deletedAt: Date | null;
          deletionReason: string | null;
          code: string;
          head: string | null;
        }[]
      | {
          id: string;
          createdAt: Date;
          companyId: string;
          isActive: boolean;
          updatedAt: Date;
          category: import('.prisma/client').$Enums.StudentCategory;
          defaultAmount: number;
        }[]
      | {
          id: string;
          createdAt: Date;
          companyId: string;
          name: string;
          isActive: boolean;
          updatedAt: Date;
          description: string | null;
          code: string;
          isMandatory: boolean;
        }[]
      | {
          id: string;
          createdAt: Date;
          companyId: string;
          updatedAt: Date;
          status: import('.prisma/client').$Enums.ReportJobStatus;
          type: import('.prisma/client').$Enums.ReportJobType;
          payload: string | null;
          requestedByUserId: string | null;
          fileName: string | null;
          fileUrl: string | null;
          errorMessage: string | null;
          startedAt: Date | null;
          completedAt: Date | null;
        }[]
      | (
          | {
              id: string;
              action: string;
              entity: string;
              entityId: string;
              oldValues: string | null;
              newValues: string | null;
              ipAddress: string | null;
              userAgent: string | null;
              createdAt: Date;
              userId: string;
              companyId: string;
            }
          | {
              id: string;
              action: string;
              entity: string;
              entityId: string;
              oldValues: string | null;
              newValues: string | null;
              ipAddress: string | null;
              userAgent: string | null;
              createdAt: Date;
              userId: string;
              companyId: string;
            }
        )[]
      | (
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              updatedAt: Date;
              roleId: string;
              feature: string;
              canView: boolean;
              canCreate: boolean;
              canUpdate: boolean;
              canDelete: boolean;
              dataScope: string;
            }
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              updatedAt: Date;
              roleId: string;
              feature: string;
              canView: boolean;
              canCreate: boolean;
              canUpdate: boolean;
              canDelete: boolean;
              dataScope: string;
            }
        )[]
      | (
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              email: string;
              password: string;
              firstName: string;
              lastName: string;
              phone: string | null;
              avatar: string | null;
              isActive: boolean;
              lastLogin: Date | null;
              updatedAt: Date;
            }
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              email: string;
              password: string;
              firstName: string;
              lastName: string;
              phone: string | null;
              avatar: string | null;
              isActive: boolean;
              lastLogin: Date | null;
              updatedAt: Date;
            }
        )[]
      | (
          | {
              id: string;
              createdAt: Date;
              userId: string;
              companyId: string;
              updatedAt: Date;
              roleId: string;
            }
          | {
              id: string;
              createdAt: Date;
              userId: string;
              companyId: string;
              updatedAt: Date;
              roleId: string;
            }
        )[]
      | (
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              name: string;
              updatedAt: Date;
              description: string | null;
              permissions: string[];
            }
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              name: string;
              updatedAt: Date;
              description: string | null;
              permissions: string[];
            }
        )[]
      | (
          | {
              id: string;
              createdAt: Date;
              userId: string;
              companyId: string;
              isActive: boolean;
              updatedAt: Date;
              departmentId: string | null;
              registrationNo: string;
              branchId: string;
              dateOfBirth: Date;
              gender: string;
              category: import('.prisma/client').$Enums.StudentCategory;
              admissionRoute: import('.prisma/client').$Enums.AdmissionRoute;
              studyYear: import('.prisma/client').$Enums.StudyYear;
              studentClass: string;
              rollNumber: number;
              admissionDate: Date;
              deletedAt: Date | null;
              deletionReason: string | null;
            }
          | {
              id: string;
              createdAt: Date;
              userId: string;
              companyId: string;
              isActive: boolean;
              updatedAt: Date;
              departmentId: string | null;
              registrationNo: string;
              branchId: string;
              dateOfBirth: Date;
              gender: string;
              category: import('.prisma/client').$Enums.StudentCategory;
              admissionRoute: import('.prisma/client').$Enums.AdmissionRoute;
              studyYear: import('.prisma/client').$Enums.StudyYear;
              studentClass: string;
              rollNumber: number;
              admissionDate: Date;
              deletedAt: Date | null;
              deletionReason: string | null;
            }
        )[]
      | (
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              name: string;
              isActive: boolean;
              updatedAt: Date;
              branchId: string;
              deletedAt: Date | null;
              deletionReason: string | null;
              code: string;
              head: string | null;
            }
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              name: string;
              isActive: boolean;
              updatedAt: Date;
              branchId: string;
              deletedAt: Date | null;
              deletionReason: string | null;
              code: string;
              head: string | null;
            }
        )[]
      | (
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              isActive: boolean;
              updatedAt: Date;
              category: import('.prisma/client').$Enums.StudentCategory;
              defaultAmount: number;
            }
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              isActive: boolean;
              updatedAt: Date;
              category: import('.prisma/client').$Enums.StudentCategory;
              defaultAmount: number;
            }
        )[]
      | (
          | {
              id: string;
              createdAt: Date;
              userId: string;
              companyId: string;
              updatedAt: Date;
              relation: string;
              occupation: string | null;
            }
          | {
              id: string;
              createdAt: Date;
              userId: string;
              companyId: string;
              updatedAt: Date;
              relation: string;
              occupation: string | null;
            }
        )[]
      | (
          | {
              academicYear: string;
              id: string;
              createdAt: Date;
              companyId: string;
              name: string;
              isActive: boolean;
              updatedAt: Date;
              departmentId: string;
              branchId: string;
              deletedAt: Date | null;
              deletionReason: string | null;
              sectionCode: string;
              academicYearId: string | null;
              capacity: number;
            }
          | {
              academicYear: string;
              id: string;
              createdAt: Date;
              companyId: string;
              name: string;
              isActive: boolean;
              updatedAt: Date;
              departmentId: string;
              branchId: string;
              deletedAt: Date | null;
              deletionReason: string | null;
              sectionCode: string;
              academicYearId: string | null;
              capacity: number;
            }
        )[]
      | (
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              updatedAt: Date;
              description: string;
              studentId: string;
              debit: number;
              credit: number;
              balance: number;
              transactionType: string;
              transactionDate: Date;
            }
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              updatedAt: Date;
              description: string;
              studentId: string;
              debit: number;
              credit: number;
              balance: number;
              transactionType: string;
              transactionDate: Date;
            }
        )[]
      | (
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              updatedAt: Date;
              studentId: string;
              examId: string;
              marksObtained: number;
              isPassed: boolean;
              grade: string | null;
              gradePoint: number | null;
              gradingSchemeId: string | null;
              remarks: string | null;
            }
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              updatedAt: Date;
              studentId: string;
              examId: string;
              marksObtained: number;
              isPassed: boolean;
              grade: string | null;
              gradePoint: number | null;
              gradingSchemeId: string | null;
              remarks: string | null;
            }
        )[]
      | (
          | {
              id: string;
              createdAt: Date;
              userId: string;
              companyId: string;
              isActive: boolean;
              updatedAt: Date;
              departmentId: string;
              employeeLoginId: string;
              employeeNumber: number;
              designation: string;
              joiningDate: Date;
              employmentType: import('.prisma/client').$Enums.EmploymentType;
            }
          | {
              id: string;
              createdAt: Date;
              userId: string;
              companyId: string;
              isActive: boolean;
              updatedAt: Date;
              departmentId: string;
              employeeLoginId: string;
              employeeNumber: number;
              designation: string;
              joiningDate: Date;
              employmentType: import('.prisma/client').$Enums.EmploymentType;
            }
        )[]
      | (
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              updatedAt: Date;
              status: import('.prisma/client').$Enums.LeaveRequestStatus;
              startDate: Date;
              endDate: Date;
              reason: string;
              reviewRemark: string | null;
              requesterUserId: string;
              requesterRole: string;
              targetStudentId: string | null;
              reviewedByUserId: string | null;
            }
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              updatedAt: Date;
              status: import('.prisma/client').$Enums.LeaveRequestStatus;
              startDate: Date;
              endDate: Date;
              reason: string;
              reviewRemark: string | null;
              requesterUserId: string;
              requesterRole: string;
              targetStudentId: string | null;
              reviewedByUserId: string | null;
            }
        )[]
      | (
          | {
              id: string;
              createdAt: Date;
              userId: string;
              companyId: string;
              updatedAt: Date;
              type: import('.prisma/client').$Enums.NotificationType;
              message: string;
              metadata: string | null;
              title: string;
              isRead: boolean;
              readAt: Date | null;
            }
          | {
              id: string;
              createdAt: Date;
              userId: string;
              companyId: string;
              updatedAt: Date;
              type: import('.prisma/client').$Enums.NotificationType;
              message: string;
              metadata: string | null;
              title: string;
              isRead: boolean;
              readAt: Date | null;
            }
        )[]
      | (
          | {
              id: string;
              entityId: string | null;
              createdAt: Date;
              companyId: string;
              updatedAt: Date;
              studentId: string | null;
              remarks: string | null;
              fileName: string;
              uploadedByUserId: string | null;
              verifiedByUserId: string | null;
              entityType: import('.prisma/client').$Enums.DocumentEntityType;
              documentType: string;
              mimeType: string | null;
              fileSizeBytes: number | null;
              storageKey: string;
              isVerified: boolean;
              verifiedAt: Date | null;
            }
          | {
              id: string;
              entityId: string | null;
              createdAt: Date;
              companyId: string;
              updatedAt: Date;
              studentId: string | null;
              remarks: string | null;
              fileName: string;
              uploadedByUserId: string | null;
              verifiedByUserId: string | null;
              entityType: import('.prisma/client').$Enums.DocumentEntityType;
              documentType: string;
              mimeType: string | null;
              fileSizeBytes: number | null;
              storageKey: string;
              isVerified: boolean;
              verifiedAt: Date | null;
            }
        )[]
      | (
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              name: string;
              updatedAt: Date;
              code: string;
              semesterId: string | null;
              gradingSchemeId: string | null;
              subjectId: string;
              type: import('.prisma/client').$Enums.ExamType;
              totalMarks: number;
              passingMarks: number;
              examDate: Date;
              duration: number;
            }
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              name: string;
              updatedAt: Date;
              code: string;
              semesterId: string | null;
              gradingSchemeId: string | null;
              subjectId: string;
              type: import('.prisma/client').$Enums.ExamType;
              totalMarks: number;
              passingMarks: number;
              examDate: Date;
              duration: number;
            }
        )[]
      | (
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              name: string;
              isActive: boolean;
              updatedAt: Date;
              description: string | null;
              deletedAt: Date | null;
              deletionReason: string | null;
              code: string;
              credits: number;
            }
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              name: string;
              isActive: boolean;
              updatedAt: Date;
              description: string | null;
              deletedAt: Date | null;
              deletionReason: string | null;
              code: string;
              credits: number;
            }
        )[]
      | (
          | {
              number: number;
              id: string;
              createdAt: Date;
              companyId: string;
              name: string;
              isActive: boolean;
              updatedAt: Date;
              academicYearId: string;
              startDate: Date;
              endDate: Date;
            }
          | {
              number: number;
              id: string;
              createdAt: Date;
              companyId: string;
              name: string;
              isActive: boolean;
              updatedAt: Date;
              academicYearId: string;
              startDate: Date;
              endDate: Date;
            }
        )[]
      | (
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              name: string;
              isActive: boolean;
              updatedAt: Date;
              grades: import('@prisma/client/runtime/library').JsonValue;
            }
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              name: string;
              isActive: boolean;
              updatedAt: Date;
              grades: import('@prisma/client/runtime/library').JsonValue;
            }
        )[]
      | (
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              updatedAt: Date;
              sectionId: string;
              examId: string;
              room: string | null;
              scheduledAt: Date;
              endsAt: Date;
              noticeCreated: boolean;
            }
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              updatedAt: Date;
              sectionId: string;
              examId: string;
              room: string | null;
              scheduledAt: Date;
              endsAt: Date;
              noticeCreated: boolean;
            }
        )[]
      | (
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              updatedAt: Date;
              studentId: string;
              status: import('.prisma/client').$Enums.AttendanceStatus;
              sessionId: string;
              remark: string | null;
              recordedAt: Date;
            }
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              updatedAt: Date;
              studentId: string;
              status: import('.prisma/client').$Enums.AttendanceStatus;
              sessionId: string;
              remark: string | null;
              recordedAt: Date;
            }
        )[]
      | (
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              updatedAt: Date;
              description: string | null;
              studentId: string;
              status: import('.prisma/client').$Enums.FeePaymentStatus;
              amount: number;
              dueDate: Date;
            }
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              updatedAt: Date;
              description: string | null;
              studentId: string;
              status: import('.prisma/client').$Enums.FeePaymentStatus;
              amount: number;
              dueDate: Date;
            }
        )[]
      | (
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              updatedAt: Date;
              studentId: string;
              amount: number;
              remarks: string | null;
              paymentDate: Date;
              paymentMethod: string;
              transactionId: string | null;
              approvalStatus: import('.prisma/client').$Enums.PaymentApprovalStatus;
              approvalRemarks: string | null;
              approvedAt: Date | null;
              approvedByUserId: string | null;
            }
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              updatedAt: Date;
              studentId: string;
              amount: number;
              remarks: string | null;
              paymentDate: Date;
              paymentMethod: string;
              transactionId: string | null;
              approvalStatus: import('.prisma/client').$Enums.PaymentApprovalStatus;
              approvalRemarks: string | null;
              approvedAt: Date | null;
              approvedByUserId: string | null;
            }
        )[]
      | (
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              updatedAt: Date;
              sectionId: string | null;
              semesterId: string | null;
              subjectId: string | null;
              sessionDate: Date;
              sessionType: string;
              totalStudents: number;
            }
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              updatedAt: Date;
              sectionId: string | null;
              semesterId: string | null;
              subjectId: string | null;
              sessionDate: Date;
              sessionType: string;
              totalStudents: number;
            }
        )[]
      | (
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              name: string;
              email: string | null;
              phone: string | null;
              updatedAt: Date;
              address: string | null;
              code: string;
            }
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              name: string;
              email: string | null;
              phone: string | null;
              updatedAt: Date;
              address: string | null;
              code: string;
            }
        )[]
      | (
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              name: string;
              isActive: boolean;
              updatedAt: Date;
              startDate: Date;
              endDate: Date;
            }
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              name: string;
              isActive: boolean;
              updatedAt: Date;
              startDate: Date;
              endDate: Date;
            }
        )[]
      | (
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              updatedAt: Date;
              sectionId: string;
              subjectId: string;
            }
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              updatedAt: Date;
              sectionId: string;
              subjectId: string;
            }
        )[]
      | (
          | {
              academicYear: string;
              semester: number;
              id: string;
              createdAt: Date;
              companyId: string;
              updatedAt: Date;
              sectionId: string;
              validFrom: Date;
              validTo: Date;
            }
          | {
              academicYear: string;
              semester: number;
              id: string;
              createdAt: Date;
              companyId: string;
              updatedAt: Date;
              sectionId: string;
              validFrom: Date;
              validTo: Date;
            }
        )[]
      | (
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              isActive: boolean;
              updatedAt: Date;
              sectionId: string;
              semesterId: string | null;
              subjectId: string;
              facultyMasterId: string;
            }
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              isActive: boolean;
              updatedAt: Date;
              sectionId: string;
              semesterId: string | null;
              subjectId: string;
              facultyMasterId: string;
            }
        )[]
      | (
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              name: string;
              isActive: boolean;
              updatedAt: Date;
              departmentId: string | null;
              code: string;
              employeeProfileId: string | null;
            }
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              name: string;
              isActive: boolean;
              updatedAt: Date;
              departmentId: string | null;
              code: string;
              employeeProfileId: string | null;
            }
        )[]
      | (
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              name: string;
              updatedAt: Date;
              description: string | null;
              code: string;
              version: number;
            }
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              name: string;
              updatedAt: Date;
              description: string | null;
              code: string;
              version: number;
            }
        )[]
      | (
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              updatedAt: Date;
              subjectId: string;
              facultyMasterId: string | null;
              dayOfWeek: number;
              startTime: string;
              endTime: string;
              room: string | null;
              timetableId: string;
            }
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              updatedAt: Date;
              subjectId: string;
              facultyMasterId: string | null;
              dayOfWeek: number;
              startTime: string;
              endTime: string;
              room: string | null;
              timetableId: string;
            }
        )[]
      | (
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              updatedAt: Date;
              description: string | null;
              subjectId: string | null;
              fileName: string;
              fileUrl: string;
              title: string;
              fileSizeBytes: number | null;
              materialType: import('.prisma/client').$Enums.LmsMaterialType;
              documentId: string | null;
              subjectCode: string | null;
              subjectName: string | null;
              facultyEmployeeId: string | null;
              fileMimeType: string | null;
              isPublished: boolean;
            }
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              updatedAt: Date;
              description: string | null;
              subjectId: string | null;
              fileName: string;
              fileUrl: string;
              title: string;
              fileSizeBytes: number | null;
              materialType: import('.prisma/client').$Enums.LmsMaterialType;
              documentId: string | null;
              subjectCode: string | null;
              subjectName: string | null;
              facultyEmployeeId: string | null;
              fileMimeType: string | null;
              isPublished: boolean;
            }
        )[]
      | (
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              updatedAt: Date;
              subjectId: string;
              prerequisiteSubjectId: string;
            }
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              updatedAt: Date;
              subjectId: string;
              prerequisiteSubjectId: string;
            }
        )[]
      | (
          | {
              id: string;
              action: import('.prisma/client').$Enums.ReceiptLogAction;
              createdAt: Date;
              companyId: string;
              updatedAt: Date;
              studentId: string;
              amount: number;
              paymentMethod: string;
              transactionId: string | null;
              receiptNo: string;
              copyType: import('.prisma/client').$Enums.ReceiptCopyType;
              metadata: string | null;
              financialYear: string;
              createdByUserId: string | null;
              paymentId: string;
            }
          | {
              id: string;
              action: import('.prisma/client').$Enums.ReceiptLogAction;
              createdAt: Date;
              companyId: string;
              updatedAt: Date;
              studentId: string;
              amount: number;
              paymentMethod: string;
              transactionId: string | null;
              receiptNo: string;
              copyType: import('.prisma/client').$Enums.ReceiptCopyType;
              metadata: string | null;
              financialYear: string;
              createdByUserId: string | null;
              paymentId: string;
            }
        )[]
      | (
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              updatedAt: Date;
              studentId: string;
              semesterId: string | null;
              status: import('.prisma/client').$Enums.FeeInvoiceStatus;
              remarks: string | null;
              dueDate: Date;
              installmentNumber: number | null;
              totalAmount: number;
              invoiceNo: string;
              invoiceDate: Date;
              paidAmount: number;
              balanceAmount: number;
              feeStructureId: string | null;
              installmentId: string | null;
            }
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              updatedAt: Date;
              studentId: string;
              semesterId: string | null;
              status: import('.prisma/client').$Enums.FeeInvoiceStatus;
              remarks: string | null;
              dueDate: Date;
              installmentNumber: number | null;
              totalAmount: number;
              invoiceNo: string;
              invoiceDate: Date;
              paidAmount: number;
              balanceAmount: number;
              feeStructureId: string | null;
              installmentId: string | null;
            }
        )[]
      | (
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              name: string;
              updatedAt: Date;
              studentId: string;
              academicYearId: string | null;
              amount: number;
              remarks: string | null;
              approvedByUserId: string | null;
              discountType: import('.prisma/client').$Enums.DiscountType;
            }
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              name: string;
              updatedAt: Date;
              studentId: string;
              academicYearId: string | null;
              amount: number;
              remarks: string | null;
              approvedByUserId: string | null;
              discountType: import('.prisma/client').$Enums.DiscountType;
            }
        )[]
      | (
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              updatedAt: Date;
              studentId: string;
              profileComplete: boolean;
              idProofDocumentId: string | null;
              idProofSubmitted: boolean;
              addressProofDocumentId: string | null;
              addressProofSubmitted: boolean;
              previousMarksheetDocumentId: string | null;
              previousMarksheetSubmitted: boolean;
              medicalRecordDocumentId: string | null;
              medicalRecordSubmitted: boolean;
              consentFormDocumentId: string | null;
              consentFormSubmitted: boolean;
              notes: string | null;
            }
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              updatedAt: Date;
              studentId: string;
              profileComplete: boolean;
              idProofDocumentId: string | null;
              idProofSubmitted: boolean;
              addressProofDocumentId: string | null;
              addressProofSubmitted: boolean;
              previousMarksheetDocumentId: string | null;
              previousMarksheetSubmitted: boolean;
              medicalRecordDocumentId: string | null;
              medicalRecordSubmitted: boolean;
              consentFormDocumentId: string | null;
              consentFormSubmitted: boolean;
              notes: string | null;
            }
        )[]
      | (
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              updatedAt: Date;
              admissionRoute:
                | import('.prisma/client').$Enums.AdmissionRoute
                | null;
              studyYear: import('.prisma/client').$Enums.StudyYear | null;
              studentId: string | null;
              status: import('.prisma/client').$Enums.AdmissionApplicationStatus;
              remarks: string | null;
              feeStructureId: string | null;
              applicantName: string;
              applicantEmail: string | null;
              applicantPhone: string | null;
              intendedBranchId: string | null;
              intendedDepartmentId: string | null;
            }
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              updatedAt: Date;
              admissionRoute:
                | import('.prisma/client').$Enums.AdmissionRoute
                | null;
              studyYear: import('.prisma/client').$Enums.StudyYear | null;
              studentId: string | null;
              status: import('.prisma/client').$Enums.AdmissionApplicationStatus;
              remarks: string | null;
              feeStructureId: string | null;
              applicantName: string;
              applicantEmail: string | null;
              applicantPhone: string | null;
              intendedBranchId: string | null;
              intendedDepartmentId: string | null;
            }
        )[]
      | (
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              updatedAt: Date;
              studentId: string;
              status: import('.prisma/client').$Enums.AttendanceCorrectionStatus;
              attendanceRecordId: string;
              requestedStatus: import('.prisma/client').$Enums.AttendanceStatus;
              reason: string;
              reviewRemark: string | null;
              requestedByUserId: string;
              reviewedByUserId: string | null;
            }
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              updatedAt: Date;
              studentId: string;
              status: import('.prisma/client').$Enums.AttendanceCorrectionStatus;
              attendanceRecordId: string;
              requestedStatus: import('.prisma/client').$Enums.AttendanceStatus;
              reason: string;
              reviewRemark: string | null;
              requestedByUserId: string;
              reviewedByUserId: string | null;
            }
        )[]
      | (
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              updatedAt: Date;
              studentId: string;
              formId: string;
              answers: import('@prisma/client/runtime/library').JsonValue;
              submittedAt: Date;
            }
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              updatedAt: Date;
              studentId: string;
              formId: string;
              answers: import('@prisma/client/runtime/library').JsonValue;
              submittedAt: Date;
            }
        )[]
      | (
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              isActive: boolean;
              updatedAt: Date;
              studentId: string;
              startDate: Date;
              endDate: Date | null;
              notes: string | null;
              mentorEmployeeId: string;
            }
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              isActive: boolean;
              updatedAt: Date;
              studentId: string;
              startDate: Date;
              endDate: Date | null;
              notes: string | null;
              mentorEmployeeId: string;
            }
        )[]
      | (
          | {
              id: string;
              companyId: string;
              updatedAt: Date;
              studentId: string;
              status: import('.prisma/client').$Enums.TnpApplicationStatus;
              remarks: string | null;
              jobId: string;
              resumeUrl: string | null;
              appliedAt: Date;
            }
          | {
              id: string;
              companyId: string;
              updatedAt: Date;
              studentId: string;
              status: import('.prisma/client').$Enums.TnpApplicationStatus;
              remarks: string | null;
              jobId: string;
              resumeUrl: string | null;
              appliedAt: Date;
            }
        )[]
      | (
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              updatedAt: Date;
              studentId: string;
              status: import('.prisma/client').$Enums.HostelAllocationStatus;
              roomId: string;
              allottedOn: Date;
              vacatedOn: Date | null;
            }
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              updatedAt: Date;
              studentId: string;
              status: import('.prisma/client').$Enums.HostelAllocationStatus;
              roomId: string;
              allottedOn: Date;
              vacatedOn: Date | null;
            }
        )[]
      | (
          | {
              id: string;
              companyId: string;
              updatedAt: Date;
              studentId: string;
              status: import('.prisma/client').$Enums.CertificateRequestStatus;
              approvedByUserId: string | null;
              reviewRemark: string | null;
              certificateType: import('.prisma/client').$Enums.CertificateType;
              purpose: string;
              otpCode: string | null;
              otpVerified: boolean;
              requestedAt: Date;
            }
          | {
              id: string;
              companyId: string;
              updatedAt: Date;
              studentId: string;
              status: import('.prisma/client').$Enums.CertificateRequestStatus;
              approvedByUserId: string | null;
              reviewRemark: string | null;
              certificateType: import('.prisma/client').$Enums.CertificateType;
              purpose: string;
              otpCode: string | null;
              otpVerified: boolean;
              requestedAt: Date;
            }
        )[]
      | (
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              updatedAt: Date;
              studentId: string;
              templateId: string | null;
              barcodeValue: string;
              cardData: import('@prisma/client/runtime/library').JsonValue;
              issuedAt: Date;
              validTill: Date | null;
            }
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              updatedAt: Date;
              studentId: string;
              templateId: string | null;
              barcodeValue: string;
              cardData: import('@prisma/client/runtime/library').JsonValue;
              issuedAt: Date;
              validTill: Date | null;
            }
        )[]
      | (
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              name: string;
              updatedAt: Date;
              code: string;
              academicYearId: string | null;
              semesterId: string | null;
              status: import('.prisma/client').$Enums.SessionStatus;
              startDate: Date;
              endDate: Date;
              isFinanceLocked: boolean;
              isAttendanceLocked: boolean;
              isExamLocked: boolean;
            }
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              name: string;
              updatedAt: Date;
              code: string;
              academicYearId: string | null;
              semesterId: string | null;
              status: import('.prisma/client').$Enums.SessionStatus;
              startDate: Date;
              endDate: Date;
              isFinanceLocked: boolean;
              isAttendanceLocked: boolean;
              isExamLocked: boolean;
            }
        )[]
      | (
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              name: string;
              isActive: boolean;
              updatedAt: Date;
              description: string | null;
              code: string;
              isMandatory: boolean;
            }
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              name: string;
              isActive: boolean;
              updatedAt: Date;
              description: string | null;
              code: string;
              isMandatory: boolean;
            }
        )[]
      | (
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              updatedAt: Date;
              status: import('.prisma/client').$Enums.ReportJobStatus;
              type: import('.prisma/client').$Enums.ReportJobType;
              payload: string | null;
              requestedByUserId: string | null;
              fileName: string | null;
              fileUrl: string | null;
              errorMessage: string | null;
              startedAt: Date | null;
              completedAt: Date | null;
            }
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              updatedAt: Date;
              status: import('.prisma/client').$Enums.ReportJobStatus;
              type: import('.prisma/client').$Enums.ReportJobType;
              payload: string | null;
              requestedByUserId: string | null;
              fileName: string | null;
              fileUrl: string | null;
              errorMessage: string | null;
              startedAt: Date | null;
              completedAt: Date | null;
            }
        )[]
      | (
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              name: string;
              isActive: boolean;
              updatedAt: Date;
              category: import('.prisma/client').$Enums.StudentCategory;
              admissionRoute:
                | import('.prisma/client').$Enums.AdmissionRoute
                | null;
              studyYear: import('.prisma/client').$Enums.StudyYear | null;
              academicYearId: string | null;
              totalAmount: number;
            }
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              name: string;
              isActive: boolean;
              updatedAt: Date;
              category: import('.prisma/client').$Enums.StudentCategory;
              admissionRoute:
                | import('.prisma/client').$Enums.AdmissionRoute
                | null;
              studyYear: import('.prisma/client').$Enums.StudyYear | null;
              academicYearId: string | null;
              totalAmount: number;
            }
        )[]
      | (
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              updatedAt: Date;
              amount: number;
              componentId: string;
              paidAmount: number;
              balanceAmount: number;
              invoiceId: string;
            }
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              updatedAt: Date;
              amount: number;
              componentId: string;
              paidAmount: number;
              balanceAmount: number;
              invoiceId: string;
            }
        )[]
      | (
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              updatedAt: Date;
              paymentId: string;
              invoiceId: string;
              invoiceLineId: string | null;
              allocatedAmount: number;
            }
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              updatedAt: Date;
              paymentId: string;
              invoiceId: string;
              invoiceLineId: string | null;
              allocatedAmount: number;
            }
        )[]
      | (
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              updatedAt: Date;
              amount: number;
              reason: string;
              createdByUserId: string | null;
              invoiceId: string;
            }
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              updatedAt: Date;
              amount: number;
              reason: string;
              createdByUserId: string | null;
              invoiceId: string;
            }
        )[]
      | (
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              name: string;
              isActive: boolean;
              updatedAt: Date;
              code: string;
              capacity: number;
              building: string | null;
              floor: string | null;
            }
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              name: string;
              isActive: boolean;
              updatedAt: Date;
              code: string;
              capacity: number;
              building: string | null;
              floor: string | null;
            }
        )[]
      | (
          | {
              subject: string | null;
              id: string;
              createdAt: Date;
              companyId: string;
              isActive: boolean;
              updatedAt: Date;
              version: number;
              key: string;
              channel: string;
              body: string;
            }
          | {
              subject: string | null;
              id: string;
              createdAt: Date;
              companyId: string;
              isActive: boolean;
              updatedAt: Date;
              version: number;
              key: string;
              channel: string;
              body: string;
            }
        )[]
      | (
          | {
              data: import('@prisma/client/runtime/library').JsonValue | null;
              id: string;
              entityId: string;
              createdAt: Date;
              companyId: string;
              updatedAt: Date;
              state: import('.prisma/client').$Enums.WorkflowState;
              type: import('.prisma/client').$Enums.WorkflowType;
              metadata:
                | import('@prisma/client/runtime/library').JsonValue
                | null;
              completedAt: Date | null;
              entityType: string;
              initiatedByUserId: string;
              completedByUserId: string | null;
            }
          | {
              data: import('@prisma/client/runtime/library').JsonValue | null;
              id: string;
              entityId: string;
              createdAt: Date;
              companyId: string;
              updatedAt: Date;
              state: import('.prisma/client').$Enums.WorkflowState;
              type: import('.prisma/client').$Enums.WorkflowType;
              metadata:
                | import('@prisma/client/runtime/library').JsonValue
                | null;
              completedAt: Date | null;
              entityType: string;
              initiatedByUserId: string;
              completedByUserId: string | null;
            }
        )[]
      | (
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              name: string;
              isActive: boolean;
              updatedAt: Date;
              minPercentage: number;
              lateThresholdMinutes: number;
              gracePerMonth: number;
            }
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              name: string;
              isActive: boolean;
              updatedAt: Date;
              minPercentage: number;
              lateThresholdMinutes: number;
              gracePerMonth: number;
            }
        )[]
      | (
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              updatedAt: Date;
              documentType: string;
              documentId: string | null;
              applicationId: string;
              documentUrl: string | null;
              verificationStatus: import('.prisma/client').$Enums.VerificationStatus;
              verificationRemark: string | null;
            }
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              updatedAt: Date;
              documentType: string;
              documentId: string | null;
              applicationId: string;
              documentUrl: string | null;
              verificationStatus: import('.prisma/client').$Enums.VerificationStatus;
              verificationRemark: string | null;
            }
        )[]
      | (
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              updatedAt: Date;
              remarks: string | null;
              applicationId: string;
              fromStatus:
                | import('.prisma/client').$Enums.AdmissionApplicationStatus
                | null;
              toStatus: import('.prisma/client').$Enums.AdmissionApplicationStatus;
              actionByUserId: string | null;
            }
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              updatedAt: Date;
              remarks: string | null;
              applicationId: string;
              fromStatus:
                | import('.prisma/client').$Enums.AdmissionApplicationStatus
                | null;
              toStatus: import('.prisma/client').$Enums.AdmissionApplicationStatus;
              actionByUserId: string | null;
            }
        )[]
      | (
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              updatedAt: Date;
              parentId: string;
              emailEnabled: boolean;
              smsEnabled: boolean;
              pushEnabled: boolean;
              doNotDisturbStart: string | null;
              doNotDisturbEnd: string | null;
            }
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              updatedAt: Date;
              parentId: string;
              emailEnabled: boolean;
              smsEnabled: boolean;
              pushEnabled: boolean;
              doNotDisturbStart: string | null;
              doNotDisturbEnd: string | null;
            }
        )[]
      | (
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              isActive: boolean;
              updatedAt: Date;
              description: string | null;
              title: string;
              createdByUserId: string;
              feedbackType: import('.prisma/client').$Enums.FeedbackType;
              isAnonymous: boolean;
              targetDepartmentId: string | null;
              targetSectionId: string | null;
            }
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              isActive: boolean;
              updatedAt: Date;
              description: string | null;
              title: string;
              createdByUserId: string;
              feedbackType: import('.prisma/client').$Enums.FeedbackType;
              isAnonymous: boolean;
              targetDepartmentId: string | null;
              targetSectionId: string | null;
            }
        )[]
      | (
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              updatedAt: Date;
              formId: string;
              questionText: string;
              questionType: string;
              isRequired: boolean;
              options:
                | import('@prisma/client/runtime/library').JsonValue
                | null;
            }
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              updatedAt: Date;
              formId: string;
              questionText: string;
              questionType: string;
              isRequired: boolean;
              options:
                | import('@prisma/client/runtime/library').JsonValue
                | null;
            }
        )[]
      | (
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              name: string;
              isActive: boolean;
              updatedAt: Date;
              category: string;
              sku: string;
              unit: string;
              quantityOnHand: number;
              minimumQuantity: number;
              location: string | null;
            }
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              name: string;
              isActive: boolean;
              updatedAt: Date;
              category: string;
              sku: string;
              unit: string;
              quantityOnHand: number;
              minimumQuantity: number;
              location: string | null;
            }
        )[]
      | (
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              updatedAt: Date;
              transactionType: import('.prisma/client').$Enums.InventoryTransactionType;
              reason: string | null;
              itemId: string;
              quantity: number;
              referenceNo: string | null;
              performedByUserId: string;
            }
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              updatedAt: Date;
              transactionType: import('.prisma/client').$Enums.InventoryTransactionType;
              reason: string | null;
              itemId: string;
              quantity: number;
              referenceNo: string | null;
              performedByUserId: string;
            }
        )[]
      | (
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              isActive: boolean;
              updatedAt: Date;
              description: string | null;
              title: string;
              location: string | null;
              companyName: string;
              eligibility: string | null;
              packageLpa: number | null;
              applyDeadline: Date | null;
            }
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              isActive: boolean;
              updatedAt: Date;
              description: string | null;
              title: string;
              location: string | null;
              companyName: string;
              eligibility: string | null;
              packageLpa: number | null;
              applyDeadline: Date | null;
            }
        )[]
      | (
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              name: string;
              isActive: boolean;
              updatedAt: Date;
              genderType: string | null;
              totalRooms: number;
              wardenName: string | null;
              wardenContact: string | null;
            }
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              name: string;
              isActive: boolean;
              updatedAt: Date;
              genderType: string | null;
              totalRooms: number;
              wardenName: string | null;
              wardenContact: string | null;
            }
        )[]
      | (
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              isActive: boolean;
              updatedAt: Date;
              capacity: number;
              blockId: string;
              roomNumber: string;
              occupiedCount: number;
              roomType: string | null;
            }
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              isActive: boolean;
              updatedAt: Date;
              capacity: number;
              blockId: string;
              roomNumber: string;
              occupiedCount: number;
              roomType: string | null;
            }
        )[]
      | (
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              name: string;
              isActive: boolean;
              updatedAt: Date;
              headerTitle: string;
              logoUrl: string | null;
              primaryColor: string | null;
              secondaryColor: string | null;
            }
          | {
              id: string;
              createdAt: Date;
              companyId: string;
              name: string;
              isActive: boolean;
              updatedAt: Date;
              headerTitle: string;
              logoUrl: string | null;
              primaryColor: string | null;
              secondaryColor: string | null;
            }
        )[]
      | {
          id: string;
          action: string;
          entity: string;
          entityId: string;
          oldValues: string | null;
          newValues: string | null;
          ipAddress: string | null;
          userAgent: string | null;
          createdAt: Date;
          userId: string;
          companyId: string;
        }[]
      | {
          id: string;
          createdAt: Date;
          companyId: string;
          email: string;
          password: string;
          firstName: string;
          lastName: string;
          phone: string | null;
          avatar: string | null;
          isActive: boolean;
          lastLogin: Date | null;
          updatedAt: Date;
        }[]
      | {
          id: string;
          createdAt: Date;
          userId: string;
          companyId: string;
          updatedAt: Date;
          roleId: string;
        }[]
      | {
          id: string;
          createdAt: Date;
          userId: string;
          companyId: string;
          updatedAt: Date;
          relation: string;
          occupation: string | null;
        }[]
      | {
          id: string;
          createdAt: Date;
          companyId: string;
          updatedAt: Date;
          studentId: string;
          examId: string;
          marksObtained: number;
          isPassed: boolean;
          grade: string | null;
          gradePoint: number | null;
          gradingSchemeId: string | null;
          remarks: string | null;
        }[]
      | {
          id: string;
          createdAt: Date;
          userId: string;
          companyId: string;
          isActive: boolean;
          updatedAt: Date;
          departmentId: string;
          employeeLoginId: string;
          employeeNumber: number;
          designation: string;
          joiningDate: Date;
          employmentType: import('.prisma/client').$Enums.EmploymentType;
        }[]
      | {
          id: string;
          createdAt: Date;
          companyId: string;
          updatedAt: Date;
          status: import('.prisma/client').$Enums.LeaveRequestStatus;
          startDate: Date;
          endDate: Date;
          reason: string;
          reviewRemark: string | null;
          requesterUserId: string;
          requesterRole: string;
          targetStudentId: string | null;
          reviewedByUserId: string | null;
        }[]
      | {
          id: string;
          createdAt: Date;
          userId: string;
          companyId: string;
          updatedAt: Date;
          type: import('.prisma/client').$Enums.NotificationType;
          message: string;
          metadata: string | null;
          title: string;
          isRead: boolean;
          readAt: Date | null;
        }[]
      | {
          id: string;
          entityId: string | null;
          createdAt: Date;
          companyId: string;
          updatedAt: Date;
          studentId: string | null;
          remarks: string | null;
          fileName: string;
          uploadedByUserId: string | null;
          verifiedByUserId: string | null;
          entityType: import('.prisma/client').$Enums.DocumentEntityType;
          documentType: string;
          mimeType: string | null;
          fileSizeBytes: number | null;
          storageKey: string;
          isVerified: boolean;
          verifiedAt: Date | null;
        }[]
      | {
          id: string;
          createdAt: Date;
          companyId: string;
          name: string;
          updatedAt: Date;
          code: string;
          semesterId: string | null;
          gradingSchemeId: string | null;
          subjectId: string;
          type: import('.prisma/client').$Enums.ExamType;
          totalMarks: number;
          passingMarks: number;
          examDate: Date;
          duration: number;
        }[]
      | {
          number: number;
          id: string;
          createdAt: Date;
          companyId: string;
          name: string;
          isActive: boolean;
          updatedAt: Date;
          academicYearId: string;
          startDate: Date;
          endDate: Date;
        }[]
      | {
          id: string;
          createdAt: Date;
          companyId: string;
          name: string;
          isActive: boolean;
          updatedAt: Date;
          grades: import('@prisma/client/runtime/library').JsonValue;
        }[]
      | {
          id: string;
          createdAt: Date;
          companyId: string;
          updatedAt: Date;
          sectionId: string;
          examId: string;
          room: string | null;
          scheduledAt: Date;
          endsAt: Date;
          noticeCreated: boolean;
        }[]
      | {
          id: string;
          createdAt: Date;
          companyId: string;
          updatedAt: Date;
          sectionId: string | null;
          semesterId: string | null;
          subjectId: string | null;
          sessionDate: Date;
          sessionType: string;
          totalStudents: number;
        }[]
      | {
          id: string;
          createdAt: Date;
          companyId: string;
          name: string;
          email: string | null;
          phone: string | null;
          updatedAt: Date;
          address: string | null;
          code: string;
        }[]
      | {
          id: string;
          createdAt: Date;
          companyId: string;
          updatedAt: Date;
          sectionId: string;
          subjectId: string;
        }[]
      | {
          academicYear: string;
          semester: number;
          id: string;
          createdAt: Date;
          companyId: string;
          updatedAt: Date;
          sectionId: string;
          validFrom: Date;
          validTo: Date;
        }[]
      | {
          id: string;
          createdAt: Date;
          companyId: string;
          isActive: boolean;
          updatedAt: Date;
          sectionId: string;
          semesterId: string | null;
          subjectId: string;
          facultyMasterId: string;
        }[]
      | {
          id: string;
          createdAt: Date;
          companyId: string;
          name: string;
          isActive: boolean;
          updatedAt: Date;
          departmentId: string | null;
          code: string;
          employeeProfileId: string | null;
        }[]
      | {
          id: string;
          createdAt: Date;
          companyId: string;
          name: string;
          updatedAt: Date;
          description: string | null;
          code: string;
          version: number;
        }[]
      | {
          id: string;
          createdAt: Date;
          companyId: string;
          updatedAt: Date;
          subjectId: string;
          facultyMasterId: string | null;
          dayOfWeek: number;
          startTime: string;
          endTime: string;
          room: string | null;
          timetableId: string;
        }[]
      | {
          id: string;
          createdAt: Date;
          companyId: string;
          updatedAt: Date;
          description: string | null;
          subjectId: string | null;
          fileName: string;
          fileUrl: string;
          title: string;
          fileSizeBytes: number | null;
          materialType: import('.prisma/client').$Enums.LmsMaterialType;
          documentId: string | null;
          subjectCode: string | null;
          subjectName: string | null;
          facultyEmployeeId: string | null;
          fileMimeType: string | null;
          isPublished: boolean;
        }[]
      | {
          id: string;
          createdAt: Date;
          companyId: string;
          updatedAt: Date;
          subjectId: string;
          prerequisiteSubjectId: string;
        }[]
      | {
          id: string;
          action: import('.prisma/client').$Enums.ReceiptLogAction;
          createdAt: Date;
          companyId: string;
          updatedAt: Date;
          studentId: string;
          amount: number;
          paymentMethod: string;
          transactionId: string | null;
          receiptNo: string;
          copyType: import('.prisma/client').$Enums.ReceiptCopyType;
          metadata: string | null;
          financialYear: string;
          createdByUserId: string | null;
          paymentId: string;
        }[]
      | {
          id: string;
          createdAt: Date;
          companyId: string;
          updatedAt: Date;
          studentId: string;
          semesterId: string | null;
          status: import('.prisma/client').$Enums.FeeInvoiceStatus;
          remarks: string | null;
          dueDate: Date;
          installmentNumber: number | null;
          totalAmount: number;
          invoiceNo: string;
          invoiceDate: Date;
          paidAmount: number;
          balanceAmount: number;
          feeStructureId: string | null;
          installmentId: string | null;
        }[]
      | {
          id: string;
          createdAt: Date;
          companyId: string;
          name: string;
          updatedAt: Date;
          studentId: string;
          academicYearId: string | null;
          amount: number;
          remarks: string | null;
          approvedByUserId: string | null;
          discountType: import('.prisma/client').$Enums.DiscountType;
        }[]
      | {
          id: string;
          createdAt: Date;
          companyId: string;
          updatedAt: Date;
          studentId: string;
          profileComplete: boolean;
          idProofDocumentId: string | null;
          idProofSubmitted: boolean;
          addressProofDocumentId: string | null;
          addressProofSubmitted: boolean;
          previousMarksheetDocumentId: string | null;
          previousMarksheetSubmitted: boolean;
          medicalRecordDocumentId: string | null;
          medicalRecordSubmitted: boolean;
          consentFormDocumentId: string | null;
          consentFormSubmitted: boolean;
          notes: string | null;
        }[]
      | {
          id: string;
          createdAt: Date;
          companyId: string;
          updatedAt: Date;
          admissionRoute: import('.prisma/client').$Enums.AdmissionRoute | null;
          studyYear: import('.prisma/client').$Enums.StudyYear | null;
          studentId: string | null;
          status: import('.prisma/client').$Enums.AdmissionApplicationStatus;
          remarks: string | null;
          feeStructureId: string | null;
          applicantName: string;
          applicantEmail: string | null;
          applicantPhone: string | null;
          intendedBranchId: string | null;
          intendedDepartmentId: string | null;
        }[]
      | {
          id: string;
          createdAt: Date;
          companyId: string;
          updatedAt: Date;
          studentId: string;
          status: import('.prisma/client').$Enums.AttendanceCorrectionStatus;
          attendanceRecordId: string;
          requestedStatus: import('.prisma/client').$Enums.AttendanceStatus;
          reason: string;
          reviewRemark: string | null;
          requestedByUserId: string;
          reviewedByUserId: string | null;
        }[]
      | {
          id: string;
          createdAt: Date;
          companyId: string;
          updatedAt: Date;
          studentId: string;
          formId: string;
          answers: import('@prisma/client/runtime/library').JsonValue;
          submittedAt: Date;
        }[]
      | {
          id: string;
          createdAt: Date;
          companyId: string;
          isActive: boolean;
          updatedAt: Date;
          studentId: string;
          startDate: Date;
          endDate: Date | null;
          notes: string | null;
          mentorEmployeeId: string;
        }[]
      | {
          id: string;
          companyId: string;
          updatedAt: Date;
          studentId: string;
          status: import('.prisma/client').$Enums.TnpApplicationStatus;
          remarks: string | null;
          jobId: string;
          resumeUrl: string | null;
          appliedAt: Date;
        }[]
      | {
          id: string;
          createdAt: Date;
          companyId: string;
          updatedAt: Date;
          studentId: string;
          status: import('.prisma/client').$Enums.HostelAllocationStatus;
          roomId: string;
          allottedOn: Date;
          vacatedOn: Date | null;
        }[]
      | {
          id: string;
          companyId: string;
          updatedAt: Date;
          studentId: string;
          status: import('.prisma/client').$Enums.CertificateRequestStatus;
          approvedByUserId: string | null;
          reviewRemark: string | null;
          certificateType: import('.prisma/client').$Enums.CertificateType;
          purpose: string;
          otpCode: string | null;
          otpVerified: boolean;
          requestedAt: Date;
        }[]
      | {
          id: string;
          createdAt: Date;
          companyId: string;
          updatedAt: Date;
          studentId: string;
          templateId: string | null;
          barcodeValue: string;
          cardData: import('@prisma/client/runtime/library').JsonValue;
          issuedAt: Date;
          validTill: Date | null;
        }[]
      | {
          id: string;
          createdAt: Date;
          companyId: string;
          name: string;
          updatedAt: Date;
          code: string;
          academicYearId: string | null;
          semesterId: string | null;
          status: import('.prisma/client').$Enums.SessionStatus;
          startDate: Date;
          endDate: Date;
          isFinanceLocked: boolean;
          isAttendanceLocked: boolean;
          isExamLocked: boolean;
        }[]
      | {
          id: string;
          createdAt: Date;
          companyId: string;
          name: string;
          isActive: boolean;
          updatedAt: Date;
          category: import('.prisma/client').$Enums.StudentCategory;
          admissionRoute: import('.prisma/client').$Enums.AdmissionRoute | null;
          studyYear: import('.prisma/client').$Enums.StudyYear | null;
          academicYearId: string | null;
          totalAmount: number;
        }[]
      | {
          id: string;
          createdAt: Date;
          companyId: string;
          updatedAt: Date;
          amount: number;
          componentId: string;
          paidAmount: number;
          balanceAmount: number;
          invoiceId: string;
        }[]
      | {
          id: string;
          createdAt: Date;
          companyId: string;
          updatedAt: Date;
          paymentId: string;
          invoiceId: string;
          invoiceLineId: string | null;
          allocatedAmount: number;
        }[]
      | {
          id: string;
          createdAt: Date;
          companyId: string;
          updatedAt: Date;
          amount: number;
          reason: string;
          createdByUserId: string | null;
          invoiceId: string;
        }[]
      | {
          id: string;
          createdAt: Date;
          companyId: string;
          name: string;
          isActive: boolean;
          updatedAt: Date;
          code: string;
          capacity: number;
          building: string | null;
          floor: string | null;
        }[]
      | {
          subject: string | null;
          id: string;
          createdAt: Date;
          companyId: string;
          isActive: boolean;
          updatedAt: Date;
          version: number;
          key: string;
          channel: string;
          body: string;
        }[]
      | {
          data: import('@prisma/client/runtime/library').JsonValue | null;
          id: string;
          entityId: string;
          createdAt: Date;
          companyId: string;
          updatedAt: Date;
          state: import('.prisma/client').$Enums.WorkflowState;
          type: import('.prisma/client').$Enums.WorkflowType;
          metadata: import('@prisma/client/runtime/library').JsonValue | null;
          completedAt: Date | null;
          entityType: string;
          initiatedByUserId: string;
          completedByUserId: string | null;
        }[]
      | {
          id: string;
          createdAt: Date;
          companyId: string;
          name: string;
          isActive: boolean;
          updatedAt: Date;
          minPercentage: number;
          lateThresholdMinutes: number;
          gracePerMonth: number;
        }[]
      | {
          id: string;
          createdAt: Date;
          companyId: string;
          updatedAt: Date;
          documentType: string;
          documentId: string | null;
          applicationId: string;
          documentUrl: string | null;
          verificationStatus: import('.prisma/client').$Enums.VerificationStatus;
          verificationRemark: string | null;
        }[]
      | {
          id: string;
          createdAt: Date;
          companyId: string;
          updatedAt: Date;
          remarks: string | null;
          applicationId: string;
          fromStatus:
            | import('.prisma/client').$Enums.AdmissionApplicationStatus
            | null;
          toStatus: import('.prisma/client').$Enums.AdmissionApplicationStatus;
          actionByUserId: string | null;
        }[]
      | {
          id: string;
          createdAt: Date;
          companyId: string;
          updatedAt: Date;
          parentId: string;
          emailEnabled: boolean;
          smsEnabled: boolean;
          pushEnabled: boolean;
          doNotDisturbStart: string | null;
          doNotDisturbEnd: string | null;
        }[]
      | {
          id: string;
          createdAt: Date;
          companyId: string;
          isActive: boolean;
          updatedAt: Date;
          description: string | null;
          title: string;
          createdByUserId: string;
          feedbackType: import('.prisma/client').$Enums.FeedbackType;
          isAnonymous: boolean;
          targetDepartmentId: string | null;
          targetSectionId: string | null;
        }[]
      | {
          id: string;
          createdAt: Date;
          companyId: string;
          updatedAt: Date;
          formId: string;
          questionText: string;
          questionType: string;
          isRequired: boolean;
          options: import('@prisma/client/runtime/library').JsonValue | null;
        }[]
      | {
          id: string;
          createdAt: Date;
          companyId: string;
          name: string;
          isActive: boolean;
          updatedAt: Date;
          category: string;
          sku: string;
          unit: string;
          quantityOnHand: number;
          minimumQuantity: number;
          location: string | null;
        }[]
      | {
          id: string;
          createdAt: Date;
          companyId: string;
          updatedAt: Date;
          transactionType: import('.prisma/client').$Enums.InventoryTransactionType;
          reason: string | null;
          itemId: string;
          quantity: number;
          referenceNo: string | null;
          performedByUserId: string;
        }[]
      | {
          id: string;
          createdAt: Date;
          companyId: string;
          isActive: boolean;
          updatedAt: Date;
          description: string | null;
          title: string;
          location: string | null;
          companyName: string;
          eligibility: string | null;
          packageLpa: number | null;
          applyDeadline: Date | null;
        }[]
      | {
          id: string;
          createdAt: Date;
          companyId: string;
          name: string;
          isActive: boolean;
          updatedAt: Date;
          genderType: string | null;
          totalRooms: number;
          wardenName: string | null;
          wardenContact: string | null;
        }[]
      | {
          id: string;
          createdAt: Date;
          companyId: string;
          isActive: boolean;
          updatedAt: Date;
          capacity: number;
          blockId: string;
          roomNumber: string;
          occupiedCount: number;
          roomType: string | null;
        }[]
      | {
          id: string;
          createdAt: Date;
          companyId: string;
          name: string;
          isActive: boolean;
          updatedAt: Date;
          headerTitle: string;
          logoUrl: string | null;
          primaryColor: string | null;
          secondaryColor: string | null;
        }[];
    [x: number]: never;
    [x: symbol]: never;
  }>;
  updateReceiptBranding(
    companyId: string,
    dto: UpdateReceiptBrandingDto,
  ): Promise<{
    id: string;
    createdAt: Date;
    name: string;
    email: string;
    phone: string | null;
    isActive: boolean;
    updatedAt: Date;
    companyCode: string;
    website: string | null;
    logo: string | null;
    receiptSealUrl: string | null;
    receiptSignUrl: string | null;
    receiptAccountantName: string | null;
    receiptFooterNote: string | null;
    address: string | null;
    city: string | null;
    state: string | null;
    postalCode: string | null;
    country: string | null;
  }>;
}
export {};
