"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CampusService = void 0;
const common_1 = require("@nestjs/common");
const bcrypt = __importStar(require("bcrypt"));
const uuid_1 = require("uuid");
const prisma_service_1 = require("@/common/database/prisma.service");
let CampusService = class CampusService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async createFeedbackForm(companyId, dto, userId) {
        return this.prisma.feedbackForm.create({
            data: {
                id: (0, uuid_1.v4)(),
                companyId,
                title: dto.title,
                description: dto.description,
                feedbackType: dto.feedbackType || 'INSTITUTION',
                isAnonymous: dto.isAnonymous ?? true,
                targetDepartmentId: dto.targetDepartmentId,
                targetSectionId: dto.targetSectionId,
                createdByUserId: userId,
            },
            include: { questions: true },
        });
    }
    async listFeedbackForms(companyId) {
        return this.prisma.feedbackForm.findMany({
            where: { companyId },
            include: { questions: true },
            orderBy: { createdAt: 'desc' },
        });
    }
    async addFeedbackQuestion(companyId, formId, dto) {
        const form = await this.prisma.feedbackForm.findUnique({ where: { id: formId } });
        if (!form || form.companyId !== companyId)
            throw new common_1.NotFoundException('Feedback form not found');
        return this.prisma.feedbackQuestion.create({
            data: {
                id: (0, uuid_1.v4)(),
                companyId,
                formId,
                questionText: dto.questionText,
                questionType: dto.questionType || 'RATING',
                isRequired: dto.isRequired ?? true,
                options: dto.options,
            },
        });
    }
    async submitFeedback(companyId, formId, dto) {
        const form = await this.prisma.feedbackForm.findUnique({ where: { id: formId } });
        if (!form || form.companyId !== companyId || !form.isActive) {
            throw new common_1.NotFoundException('Feedback form not found');
        }
        const student = await this.prisma.studentProfile.findUnique({ where: { id: dto.studentId } });
        if (!student || student.companyId !== companyId)
            throw new common_1.NotFoundException('Student not found');
        const existing = await this.prisma.feedbackResponse.findFirst({
            where: { companyId, formId, studentId: dto.studentId },
        });
        if (existing)
            throw new common_1.ConflictException('Feedback already submitted');
        return this.prisma.feedbackResponse.create({
            data: {
                id: (0, uuid_1.v4)(),
                companyId,
                formId,
                studentId: dto.studentId,
                answers: dto.answers || {},
            },
        });
    }
    async getFeedbackResponses(companyId, formId) {
        return this.prisma.feedbackResponse.findMany({
            where: { companyId, formId },
            include: {
                studentProfile: { include: { user: true } },
            },
            orderBy: { submittedAt: 'desc' },
        });
    }
    async createLmsMaterial(companyId, dto) {
        let subjectId;
        let subjectCode = dto.subjectCode;
        let subjectName = dto.subjectName;
        if (dto.subjectId) {
            const subject = await this.prisma.subject.findUnique({ where: { id: dto.subjectId } });
            if (!subject || subject.companyId !== companyId || !subject.isActive) {
                throw new common_1.NotFoundException('Subject not found');
            }
            subjectId = subject.id;
            subjectCode = subject.code;
            subjectName = subject.name;
        }
        else if (dto.subjectCode) {
            const subject = await this.prisma.subject.findFirst({
                where: {
                    companyId,
                    code: dto.subjectCode,
                    isActive: true,
                },
            });
            if (subject) {
                subjectId = subject.id;
                subjectCode = subject.code;
                subjectName = subject.name;
            }
        }
        const storageKey = dto.fileUrl;
        const document = await this.prisma.document.create({
            data: {
                id: (0, uuid_1.v4)(),
                companyId,
                entityType: 'LMS',
                documentType: dto.materialType || 'NOTE',
                fileName: dto.fileName,
                mimeType: dto.fileMimeType,
                fileSizeBytes: dto.fileSizeBytes,
                storageKey,
            },
        });
        return this.prisma.lmsMaterial.create({
            data: {
                id: (0, uuid_1.v4)(),
                companyId,
                title: dto.title,
                description: dto.description,
                materialType: dto.materialType || 'NOTE',
                subjectId,
                documentId: document.id,
                subjectCode,
                subjectName,
                facultyEmployeeId: dto.facultyEmployeeId,
                fileUrl: dto.fileUrl,
                fileName: dto.fileName,
                fileMimeType: dto.fileMimeType,
                fileSizeBytes: dto.fileSizeBytes,
                isPublished: true,
            },
        });
    }
    async listLmsMaterials(companyId, subjectCode) {
        let subjectId;
        if (subjectCode) {
            const subject = await this.prisma.subject.findFirst({
                where: {
                    companyId,
                    code: subjectCode,
                },
            });
            subjectId = subject?.id;
        }
        return this.prisma.lmsMaterial.findMany({
            where: {
                companyId,
                OR: subjectCode
                    ? [
                        { subjectId: subjectId || undefined },
                        { subjectCode },
                    ]
                    : undefined,
            },
            orderBy: { createdAt: 'desc' },
        });
    }
    async createInventoryItem(companyId, dto) {
        return this.prisma.inventoryItem.create({
            data: {
                id: (0, uuid_1.v4)(),
                companyId,
                name: dto.name,
                sku: dto.sku,
                category: dto.category,
                unit: dto.unit,
                quantityOnHand: dto.quantityOnHand ?? 0,
                minimumQuantity: dto.minimumQuantity ?? 0,
                location: dto.location,
            },
        });
    }
    async listInventoryItems(companyId) {
        return this.prisma.inventoryItem.findMany({
            where: { companyId },
            include: { logs: { take: 5, orderBy: { createdAt: 'desc' } } },
            orderBy: { createdAt: 'desc' },
        });
    }
    async addInventoryLog(companyId, itemId, dto, userId) {
        const item = await this.prisma.inventoryItem.findUnique({ where: { id: itemId } });
        if (!item || item.companyId !== companyId)
            throw new common_1.NotFoundException('Inventory item not found');
        let nextQuantity = Number(item.quantityOnHand || 0);
        if (dto.transactionType === 'IN')
            nextQuantity += Number(dto.quantity);
        if (dto.transactionType === 'OUT')
            nextQuantity -= Number(dto.quantity);
        if (dto.transactionType === 'ADJUSTMENT')
            nextQuantity = Number(dto.quantity);
        if (nextQuantity < 0)
            throw new common_1.BadRequestException('Quantity cannot be negative');
        await this.prisma.inventoryItem.update({
            where: { id: itemId },
            data: { quantityOnHand: nextQuantity },
        });
        return this.prisma.inventoryLog.create({
            data: {
                id: (0, uuid_1.v4)(),
                companyId,
                itemId,
                transactionType: dto.transactionType,
                quantity: dto.quantity,
                reason: dto.reason,
                referenceNo: dto.referenceNo,
                performedByUserId: userId,
            },
        });
    }
    async assignMentor(companyId, dto) {
        const student = await this.prisma.studentProfile.findUnique({ where: { id: dto.studentId } });
        if (!student || student.companyId !== companyId)
            throw new common_1.NotFoundException('Student not found');
        const mentor = await this.prisma.employeeProfile.findUnique({ where: { id: dto.mentorEmployeeId } });
        if (!mentor || mentor.companyId !== companyId)
            throw new common_1.NotFoundException('Mentor not found');
        await this.prisma.mentorAssignment.updateMany({
            where: { companyId, studentId: dto.studentId, isActive: true },
            data: { isActive: false, endDate: new Date() },
        });
        return this.prisma.mentorAssignment.create({
            data: {
                id: (0, uuid_1.v4)(),
                companyId,
                studentId: dto.studentId,
                mentorEmployeeId: dto.mentorEmployeeId,
                notes: dto.notes,
                isActive: true,
                startDate: new Date(),
            },
            include: {
                studentProfile: { include: { user: true } },
                mentorEmployee: { include: { user: true } },
            },
        });
    }
    async listMentorAssignments(companyId) {
        return this.prisma.mentorAssignment.findMany({
            where: { companyId, isActive: true },
            include: {
                studentProfile: { include: { user: true } },
                mentorEmployee: { include: { user: true } },
            },
            orderBy: { createdAt: 'desc' },
        });
    }
    async createTnpJob(companyId, dto) {
        return this.prisma.tnpJobPosting.create({
            data: {
                id: (0, uuid_1.v4)(),
                companyId,
                title: dto.title,
                companyName: dto.companyName,
                description: dto.description,
                eligibility: dto.eligibility,
                location: dto.location,
                packageLpa: dto.packageLpa,
                applyDeadline: dto.applyDeadline ? new Date(dto.applyDeadline) : undefined,
                isActive: true,
            },
        });
    }
    async listTnpJobs(companyId) {
        return this.prisma.tnpJobPosting.findMany({
            where: { companyId, isActive: true },
            orderBy: { createdAt: 'desc' },
        });
    }
    async applyTnpJob(companyId, jobId, dto) {
        const job = await this.prisma.tnpJobPosting.findUnique({ where: { id: jobId } });
        if (!job || job.companyId !== companyId || !job.isActive)
            throw new common_1.NotFoundException('Job not found');
        const student = await this.prisma.studentProfile.findUnique({ where: { id: dto.studentId } });
        if (!student || student.companyId !== companyId)
            throw new common_1.NotFoundException('Student not found');
        const existing = await this.prisma.tnpApplication.findFirst({
            where: { jobId, studentId: dto.studentId, companyId },
        });
        if (existing)
            throw new common_1.ConflictException('Already applied for this job');
        return this.prisma.tnpApplication.create({
            data: {
                id: (0, uuid_1.v4)(),
                companyId,
                jobId,
                studentId: dto.studentId,
                resumeUrl: dto.resumeUrl,
                remarks: dto.remarks,
                status: 'APPLIED',
            },
        });
    }
    async listTnpApplications(companyId) {
        return this.prisma.tnpApplication.findMany({
            where: { companyId },
            include: {
                job: true,
                studentProfile: { include: { user: true } },
            },
            orderBy: { appliedAt: 'desc' },
        });
    }
    async createHostelBlock(companyId, dto) {
        return this.prisma.hostelBlock.create({
            data: {
                id: (0, uuid_1.v4)(),
                companyId,
                name: dto.name,
                genderType: dto.genderType,
                totalRooms: dto.totalRooms ?? 0,
                wardenName: dto.wardenName,
                wardenContact: dto.wardenContact,
            },
        });
    }
    async listHostelBlocks(companyId) {
        return this.prisma.hostelBlock.findMany({
            where: { companyId },
            include: { rooms: true },
            orderBy: { createdAt: 'desc' },
        });
    }
    async createHostelRoom(companyId, dto) {
        const block = await this.prisma.hostelBlock.findUnique({ where: { id: dto.blockId } });
        if (!block || block.companyId !== companyId)
            throw new common_1.NotFoundException('Hostel block not found');
        return this.prisma.hostelRoom.create({
            data: {
                id: (0, uuid_1.v4)(),
                companyId,
                blockId: dto.blockId,
                roomNumber: dto.roomNumber,
                capacity: dto.capacity ?? 1,
                roomType: dto.roomType,
            },
        });
    }
    async allocateHostel(companyId, dto) {
        const student = await this.prisma.studentProfile.findUnique({ where: { id: dto.studentId } });
        if (!student || student.companyId !== companyId)
            throw new common_1.NotFoundException('Student not found');
        const room = await this.prisma.hostelRoom.findUnique({ where: { id: dto.roomId } });
        if (!room || room.companyId !== companyId)
            throw new common_1.NotFoundException('Hostel room not found');
        if (room.occupiedCount >= room.capacity) {
            throw new common_1.BadRequestException('Hostel room is full');
        }
        await this.prisma.hostelRoom.update({
            where: { id: dto.roomId },
            data: { occupiedCount: room.occupiedCount + 1 },
        });
        return this.prisma.hostelAllocation.create({
            data: {
                id: (0, uuid_1.v4)(),
                companyId,
                studentId: dto.studentId,
                roomId: dto.roomId,
                status: 'ACTIVE',
            },
            include: {
                studentProfile: { include: { user: true } },
                room: { include: { block: true } },
            },
        });
    }
    async listHostelAllocations(companyId) {
        return this.prisma.hostelAllocation.findMany({
            where: { companyId, status: 'ACTIVE' },
            include: {
                studentProfile: { include: { user: true } },
                room: { include: { block: true } },
            },
            orderBy: { allottedOn: 'desc' },
        });
    }
    async createCertificateRequest(companyId, dto) {
        const student = await this.prisma.studentProfile.findUnique({ where: { id: dto.studentId } });
        if (!student || student.companyId !== companyId)
            throw new common_1.NotFoundException('Student not found');
        const otpCode = String(Math.floor(100000 + Math.random() * 900000));
        const otpHash = await bcrypt.hash(otpCode, 10);
        return this.prisma.certificateRequest.create({
            data: {
                id: (0, uuid_1.v4)(),
                companyId,
                studentId: dto.studentId,
                certificateType: dto.certificateType || 'BONAFIDE',
                purpose: dto.purpose,
                status: 'OTP_PENDING',
                otpCode: otpHash,
                otpVerified: false,
            },
        });
    }
    async sendCertificateOtp(requestId, companyId) {
        const request = await this.prisma.certificateRequest.findUnique({ where: { id: requestId } });
        if (!request || request.companyId !== companyId)
            throw new common_1.NotFoundException('Certificate request not found');
        const otpCode = String(Math.floor(100000 + Math.random() * 900000));
        const otpHash = await bcrypt.hash(otpCode, 10);
        return this.prisma.certificateRequest.update({
            where: { id: requestId },
            data: { otpCode: otpHash, status: 'OTP_PENDING', otpVerified: false },
        });
    }
    async verifyCertificateOtp(requestId, companyId, dto) {
        const request = await this.prisma.certificateRequest.findUnique({ where: { id: requestId } });
        if (!request || request.companyId !== companyId)
            throw new common_1.NotFoundException('Certificate request not found');
        const isValidOtp = request.otpCode
            ? await bcrypt.compare(dto.otpCode, request.otpCode)
            : false;
        if (!isValidOtp) {
            throw new common_1.BadRequestException('Invalid OTP');
        }
        return this.prisma.certificateRequest.update({
            where: { id: requestId },
            data: {
                otpVerified: true,
                status: 'SUBMITTED',
            },
        });
    }
    async reviewCertificateRequest(requestId, companyId, dto, userId) {
        const request = await this.prisma.certificateRequest.findUnique({ where: { id: requestId } });
        if (!request || request.companyId !== companyId)
            throw new common_1.NotFoundException('Certificate request not found');
        if (!request.otpVerified) {
            throw new common_1.BadRequestException('OTP verification pending');
        }
        return this.prisma.certificateRequest.update({
            where: { id: requestId },
            data: {
                status: dto.status,
                reviewRemark: dto.reviewRemark,
                approvedByUserId: userId,
            },
        });
    }
    async listCertificateRequests(companyId, status) {
        return this.prisma.certificateRequest.findMany({
            where: {
                companyId,
                status: status || undefined,
            },
            include: {
                studentProfile: { include: { user: true } },
            },
            orderBy: { requestedAt: 'desc' },
        });
    }
    async createIdCardTemplate(companyId, dto) {
        await this.prisma.idCardTemplate.updateMany({
            where: { companyId, isActive: true },
            data: { isActive: false },
        });
        return this.prisma.idCardTemplate.create({
            data: {
                id: (0, uuid_1.v4)(),
                companyId,
                name: dto.name,
                headerTitle: dto.headerTitle,
                logoUrl: dto.logoUrl,
                primaryColor: dto.primaryColor,
                secondaryColor: dto.secondaryColor,
                isActive: true,
            },
        });
    }
    async generateIdCard(companyId, studentId) {
        const student = await this.prisma.studentProfile.findUnique({
            where: { id: studentId },
            include: {
                user: true,
                department: true,
                branch: true,
            },
        });
        if (!student || student.companyId !== companyId)
            throw new common_1.NotFoundException('Student not found');
        const template = await this.prisma.idCardTemplate.findFirst({
            where: { companyId, isActive: true },
            orderBy: { updatedAt: 'desc' },
        });
        const barcodeValue = `ID-${student.registrationNo}-${Date.now()}`;
        const cardData = {
            header: template?.headerTitle || 'College ID Card',
            studentName: `${student.user.firstName} ${student.user.lastName}`,
            registrationNo: student.registrationNo,
            photoUrl: student.user.avatar || null,
            academic: {
                studyYear: student.studyYear,
                class: student.studentClass,
                branch: student.branch?.name,
                department: student.department?.name,
            },
            address: student.branch?.address || null,
            contact: {
                email: student.user.email,
                phone: student.user.phone,
            },
            barcodeValue,
            colors: {
                primary: template?.primaryColor || '#1D4ED8',
                secondary: template?.secondaryColor || '#0F172A',
            },
        };
        return this.prisma.idCardRecord.create({
            data: {
                id: (0, uuid_1.v4)(),
                companyId,
                studentId,
                templateId: template?.id,
                barcodeValue,
                cardData,
            },
        });
    }
    async getLatestIdCard(companyId, studentId) {
        const card = await this.prisma.idCardRecord.findFirst({
            where: { companyId, studentId },
            orderBy: { issuedAt: 'desc' },
        });
        if (!card)
            throw new common_1.NotFoundException('ID card not found');
        return card;
    }
    async createLeaveRequest(companyId, userId, dto) {
        const user = await this.prisma.user.findFirst({
            where: { id: userId, companyId },
        });
        if (!user)
            throw new common_1.NotFoundException('User not found');
        const userRoleAssignments = await this.prisma.userRoleAssignment.findMany({
            where: { userId, companyId },
            include: { role: true },
        });
        const roleNames = userRoleAssignments.map((r) => r.role?.name).filter(Boolean);
        const studentProfile = await this.prisma.studentProfile.findFirst({
            where: { userId, companyId },
        });
        const employeeProfile = await this.prisma.employeeProfile.findFirst({
            where: { userId, companyId },
        });
        if (!roleNames.includes(dto.requesterRole)) {
            throw new common_1.ForbiddenException(`User does not have ${dto.requesterRole} role`);
        }
        if (new Date(dto.endDate) < new Date(dto.startDate)) {
            throw new common_1.BadRequestException('End date cannot be before start date');
        }
        if (dto.requesterRole === 'STUDENT' && !studentProfile) {
            throw new common_1.BadRequestException('Student profile not found for leave request');
        }
        if (dto.requesterRole === 'FACULTY' && !employeeProfile) {
            throw new common_1.BadRequestException('Employee profile not found for leave request');
        }
        return this.prisma.leaveRequest.create({
            data: {
                id: (0, uuid_1.v4)(),
                companyId,
                requesterUserId: userId,
                requesterRole: dto.requesterRole,
                targetStudentId: dto.requesterRole === 'STUDENT' ? studentProfile?.id : null,
                startDate: new Date(dto.startDate),
                endDate: new Date(dto.endDate),
                reason: dto.reason,
                status: 'PENDING',
            },
        });
    }
    async listLeaveRequests(companyId, userId, status) {
        const user = await this.prisma.user.findFirst({
            where: { id: userId, companyId },
        });
        if (!user)
            throw new common_1.NotFoundException('User not found');
        const userRoleAssignments = await this.prisma.userRoleAssignment.findMany({
            where: { userId, companyId },
            include: { role: true },
        });
        const roleNames = userRoleAssignments.map((r) => r.role?.name).filter(Boolean);
        const employeeProfile = await this.prisma.employeeProfile.findFirst({
            where: { userId, companyId },
        });
        const isAdmin = roleNames.includes('ADMIN');
        const isHod = roleNames.includes('HOD');
        const isFaculty = roleNames.includes('FACULTY');
        const isStudent = roleNames.includes('STUDENT');
        const departmentId = employeeProfile?.departmentId;
        const baseWhere = {
            companyId,
            status: status || undefined,
        };
        if (isAdmin) {
            return this.prisma.leaveRequest.findMany({
                where: baseWhere,
                include: {
                    requesterUser: true,
                    reviewedByUser: true,
                    studentProfile: { include: { user: true, department: true } },
                },
                orderBy: { createdAt: 'desc' },
            });
        }
        if (isHod && departmentId) {
            return this.prisma.leaveRequest.findMany({
                where: {
                    ...baseWhere,
                    OR: [
                        {
                            requesterUser: {
                                employeeProfile: {
                                    departmentId,
                                },
                            },
                        },
                        {
                            studentProfile: {
                                departmentId,
                            },
                        },
                    ],
                },
                include: {
                    requesterUser: true,
                    reviewedByUser: true,
                    studentProfile: { include: { user: true, department: true } },
                },
                orderBy: { createdAt: 'desc' },
            });
        }
        if (isFaculty && departmentId) {
            return this.prisma.leaveRequest.findMany({
                where: {
                    ...baseWhere,
                    OR: [
                        { requesterUserId: userId },
                        {
                            requesterRole: 'STUDENT',
                            studentProfile: {
                                departmentId,
                            },
                        },
                    ],
                },
                include: {
                    requesterUser: true,
                    reviewedByUser: true,
                    studentProfile: { include: { user: true, department: true } },
                },
                orderBy: { createdAt: 'desc' },
            });
        }
        if (isStudent) {
            return this.prisma.leaveRequest.findMany({
                where: {
                    ...baseWhere,
                    requesterUserId: userId,
                },
                include: {
                    requesterUser: true,
                    reviewedByUser: true,
                    studentProfile: { include: { user: true, department: true } },
                },
                orderBy: { createdAt: 'desc' },
            });
        }
        throw new common_1.ForbiddenException('Role does not have leave access');
    }
    async reviewLeaveRequest(companyId, requestId, reviewerUserId, dto) {
        const reviewer = await this.prisma.user.findFirst({
            where: { id: reviewerUserId, companyId },
        });
        if (!reviewer)
            throw new common_1.NotFoundException('Reviewer not found');
        const reviewerRoleAssignments = await this.prisma.userRoleAssignment.findMany({
            where: { userId: reviewerUserId, companyId },
            include: { role: true },
        });
        const reviewerEmployee = await this.prisma.employeeProfile.findFirst({
            where: { userId: reviewerUserId, companyId },
        });
        const request = await this.prisma.leaveRequest.findFirst({
            where: { id: requestId, companyId },
            include: {
                requesterUser: {
                    include: {
                        employeeProfile: true,
                    },
                },
                studentProfile: true,
            },
        });
        if (!request)
            throw new common_1.NotFoundException('Leave request not found');
        if (request.status !== 'PENDING') {
            throw new common_1.BadRequestException('Leave request is already reviewed');
        }
        const roleNames = reviewerRoleAssignments.map((r) => r.role?.name).filter(Boolean);
        const isAdmin = roleNames.includes('ADMIN');
        const isHod = roleNames.includes('HOD');
        const isFaculty = roleNames.includes('FACULTY');
        const reviewerDepartmentId = reviewerEmployee?.departmentId;
        if (!isAdmin) {
            if (!reviewerDepartmentId) {
                throw new common_1.ForbiddenException('Reviewer department is required for leave approval');
            }
            if (isHod) {
                const requesterDept = request.requesterUser?.employeeProfile?.departmentId;
                const studentDept = request.studentProfile?.departmentId;
                const sameDept = requesterDept === reviewerDepartmentId || studentDept === reviewerDepartmentId;
                if (!sameDept) {
                    throw new common_1.ForbiddenException('HOD can review only departmental leaves');
                }
            }
            else if (isFaculty) {
                if (request.requesterRole !== 'STUDENT') {
                    throw new common_1.ForbiddenException('Faculty can only review student leave requests');
                }
                if (request.studentProfile?.departmentId !== reviewerDepartmentId) {
                    throw new common_1.ForbiddenException('Faculty can review only their departmental student leaves');
                }
            }
            else {
                throw new common_1.ForbiddenException('Role does not have leave review access');
            }
        }
        return this.prisma.leaveRequest.update({
            where: { id: requestId },
            data: {
                status: dto.status,
                reviewRemark: dto.reviewRemark,
                reviewedByUserId: reviewerUserId,
            },
        });
    }
};
exports.CampusService = CampusService;
exports.CampusService = CampusService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], CampusService);
//# sourceMappingURL=campus.service.js.map