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
exports.AdmissionsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("@/common/database/prisma.service");
const event_emitter_1 = require("@nestjs/event-emitter");
const uuid_1 = require("uuid");
const bcrypt = __importStar(require("bcrypt"));
let AdmissionsService = class AdmissionsService {
    constructor(prisma, eventEmitter) {
        this.prisma = prisma;
        this.eventEmitter = eventEmitter;
    }
    async createParent(companyId, createParentDto) {
        const user = await this.prisma.user.findUnique({
            where: { id: createParentDto.userId },
        });
        if (!user || user.companyId !== companyId) {
            throw new common_1.NotFoundException('User not found');
        }
        const existingParent = await this.prisma.parent.findUnique({
            where: { userId: createParentDto.userId },
        });
        if (existingParent) {
            throw new common_1.ConflictException('Parent profile already exists for this user');
        }
        return this.prisma.parent.create({
            data: {
                id: (0, uuid_1.v4)(),
                userId: createParentDto.userId,
                companyId,
                relation: createParentDto.relation,
                occupation: createParentDto.occupation,
            },
            include: {
                user: true,
                studentMaps: true,
            },
        });
    }
    async getParent(parentId, companyId) {
        const parent = await this.prisma.parent.findUnique({
            where: { id: parentId },
            include: {
                user: true,
                studentMaps: {
                    include: {
                        studentProfile: true,
                    },
                },
            },
        });
        if (!parent || parent.companyId !== companyId) {
            throw new common_1.NotFoundException('Parent not found');
        }
        return parent;
    }
    async getParentsForCompany(companyId, skip = 0, take = 10) {
        return this.prisma.parent.findMany({
            where: { companyId },
            include: {
                user: true,
                studentMaps: true,
            },
            skip,
            take,
            orderBy: { createdAt: 'desc' },
        });
    }
    async getParentsCountForCompany(companyId) {
        return this.prisma.parent.count({
            where: { companyId },
        });
    }
    async updateParent(parentId, companyId, updateParentDto) {
        await this.getParent(parentId, companyId);
        return this.prisma.parent.update({
            where: { id: parentId },
            data: updateParentDto,
            include: {
                user: true,
                studentMaps: true,
            },
        });
    }
    async deleteParent(parentId, companyId) {
        await this.getParent(parentId, companyId);
        return this.prisma.parent.delete({
            where: { id: parentId },
        });
    }
    async getParentStudents(parentId, companyId) {
        await this.getParent(parentId, companyId);
        return this.prisma.studentParentMap.findMany({
            where: {
                parentId,
                companyId,
            },
            include: {
                studentProfile: {
                    include: {
                        user: true,
                        enrollments: {
                            include: {
                                section: true,
                            },
                        },
                    },
                },
            },
        });
    }
    async createAdmissionApplication(companyId, dto, userId) {
        if (dto.studentId) {
            const student = await this.prisma.studentProfile.findUnique({
                where: { id: dto.studentId },
            });
            if (!student || student.companyId !== companyId) {
                throw new common_1.NotFoundException('Student not found');
            }
        }
        const application = await this.prisma.admissionApplication.create({
            data: {
                id: (0, uuid_1.v4)(),
                companyId,
                studentId: dto.studentId,
                applicantName: dto.applicantName,
                applicantEmail: dto.applicantEmail,
                applicantPhone: dto.applicantPhone,
                intendedBranchId: dto.intendedBranchId,
                intendedDepartmentId: dto.intendedDepartmentId,
                studyYear: dto.studyYear,
                admissionRoute: dto.admissionRoute,
                status: 'ENQUIRY',
                remarks: dto.remarks,
            },
        });
        await this.prisma.admissionTimeline.create({
            data: {
                id: (0, uuid_1.v4)(),
                applicationId: application.id,
                companyId,
                fromStatus: null,
                toStatus: 'ENQUIRY',
                actionByUserId: userId,
                remarks: 'Application created',
            },
        });
        return application;
    }
    async getAdmissionApplications(companyId, status) {
        return this.prisma.admissionApplication.findMany({
            where: {
                companyId,
                status: status || undefined,
            },
            include: {
                studentProfile: {
                    include: {
                        user: true,
                    },
                },
                documents: true,
                timeline: {
                    orderBy: { createdAt: 'desc' },
                    take: 5,
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        });
    }
    async updateAdmissionStatus(applicationId, companyId, dto, userId) {
        const application = await this.prisma.admissionApplication.findUnique({
            where: { id: applicationId },
            include: {
                documents: true,
            },
        });
        if (!application || application.companyId !== companyId) {
            throw new common_1.NotFoundException('Admission application not found');
        }
        if (['OFFERED', 'ADMITTED'].includes(dto.status)) {
            if (application.documents.length === 0) {
                throw new common_1.BadRequestException('At least one admission document is required before offering admission');
            }
            const hasUnverified = application.documents.some((doc) => doc.verificationStatus !== 'VERIFIED');
            if (hasUnverified) {
                throw new common_1.BadRequestException('All admission documents must be verified before OFFERED/ADMITTED status');
            }
        }
        const updated = await this.prisma.admissionApplication.update({
            where: { id: applicationId },
            data: {
                status: dto.status,
                remarks: dto.remarks,
            },
        });
        await this.prisma.admissionTimeline.create({
            data: {
                id: (0, uuid_1.v4)(),
                applicationId,
                companyId,
                fromStatus: application.status,
                toStatus: dto.status,
                actionByUserId: userId,
                remarks: dto.remarks,
            },
        });
        return updated;
    }
    async addAdmissionDocument(applicationId, companyId, dto, userId) {
        const application = await this.prisma.admissionApplication.findUnique({
            where: { id: applicationId },
        });
        if (!application || application.companyId !== companyId) {
            throw new common_1.NotFoundException('Admission application not found');
        }
        const fileName = dto.documentUrl
            ? dto.documentUrl.split('/').filter(Boolean).pop() || `${dto.documentType}.bin`
            : `${dto.documentType}.bin`;
        const storageKey = dto.documentUrl || `admissions/${applicationId}/${fileName}`;
        const storedDocument = await this.prisma.document.create({
            data: {
                id: (0, uuid_1.v4)(),
                companyId,
                uploadedByUserId: userId,
                studentId: application.studentId,
                entityType: 'ADMISSION',
                entityId: applicationId,
                documentType: dto.documentType,
                fileName,
                storageKey,
            },
        });
        const document = await this.prisma.admissionDocument.create({
            data: {
                id: (0, uuid_1.v4)(),
                applicationId,
                companyId,
                documentType: dto.documentType,
                documentId: storedDocument.id,
                documentUrl: dto.documentUrl,
                verificationStatus: 'PENDING',
            },
        });
        await this.prisma.admissionTimeline.create({
            data: {
                id: (0, uuid_1.v4)(),
                applicationId,
                companyId,
                fromStatus: application.status,
                toStatus: application.status,
                actionByUserId: userId,
                remarks: `Document added: ${dto.documentType}`,
            },
        });
        return document;
    }
    async convertAdmissionToStudent(applicationId, companyId, dto, userId) {
        const application = await this.prisma.admissionApplication.findUnique({
            where: { id: applicationId },
            include: { documents: true },
        });
        if (!application || application.companyId !== companyId) {
            throw new common_1.NotFoundException('Admission application not found');
        }
        if (application.studentId) {
            throw new common_1.ConflictException('Application is already linked to a student');
        }
        if (application.status === 'REJECTED') {
            throw new common_1.BadRequestException('Rejected applications cannot be converted');
        }
        if (application.documents.length === 0) {
            throw new common_1.BadRequestException('At least one verified admission document is required');
        }
        const hasUnverifiedDocument = application.documents.some((d) => d.verificationStatus !== 'VERIFIED');
        if (hasUnverifiedDocument) {
            throw new common_1.BadRequestException('All admission documents must be verified before conversion');
        }
        const normalizedEmail = (dto.email || application.applicantEmail || '').trim().toLowerCase();
        if (!normalizedEmail) {
            throw new common_1.BadRequestException('Email is required to create student account');
        }
        const existingUser = await this.prisma.user.findUnique({
            where: { email: normalizedEmail },
        });
        if (existingUser) {
            throw new common_1.ConflictException('Email is already used by another user');
        }
        const existingRegistration = await this.prisma.studentProfile.findFirst({
            where: {
                companyId,
                registrationNo: dto.registrationNo,
            },
        });
        if (existingRegistration) {
            throw new common_1.ConflictException('Registration number already exists');
        }
        const branch = await this.prisma.branch.findUnique({ where: { id: dto.branchId } });
        if (!branch || branch.companyId !== companyId) {
            throw new common_1.NotFoundException('Branch not found');
        }
        if (dto.departmentId) {
            const department = await this.prisma.department.findUnique({ where: { id: dto.departmentId } });
            if (!department || department.companyId !== companyId) {
                throw new common_1.NotFoundException('Department not found');
            }
        }
        const [nameFirst, ...nameRest] = application.applicantName.trim().split(' ');
        const firstName = dto.firstName || nameFirst || 'Student';
        const lastName = dto.lastName || nameRest.join(' ') || 'User';
        const hashedPassword = await bcrypt.hash(dto.password, 10);
        const admissionDate = dto.admissionDate ? new Date(dto.admissionDate) : new Date();
        const category = dto.category || 'GENERAL';
        const studyYear = dto.studyYear || application.studyYear || 'FIRST';
        const admissionRoute = dto.admissionRoute || application.admissionRoute || 'FIRST_YEAR';
        const result = await this.prisma.$transaction(async (tx) => {
            const createdUser = await tx.user.create({
                data: {
                    id: (0, uuid_1.v4)(),
                    email: normalizedEmail,
                    password: hashedPassword,
                    firstName,
                    lastName,
                    phone: dto.phone || application.applicantPhone,
                    companyId,
                    isActive: true,
                },
            });
            const studentRole = await tx.role.findFirst({
                where: {
                    companyId,
                    name: 'STUDENT',
                },
            });
            if (studentRole) {
                await tx.userRoleAssignment.create({
                    data: {
                        id: (0, uuid_1.v4)(),
                        userId: createdUser.id,
                        roleId: studentRole.id,
                        companyId,
                    },
                });
            }
            const createdStudent = await tx.studentProfile.create({
                data: {
                    id: (0, uuid_1.v4)(),
                    userId: createdUser.id,
                    registrationNo: dto.registrationNo,
                    companyId,
                    branchId: dto.branchId,
                    departmentId: dto.departmentId,
                    dateOfBirth: new Date(dto.dateOfBirth),
                    gender: dto.gender,
                    category,
                    admissionRoute,
                    studyYear,
                    studentClass: dto.studentClass,
                    rollNumber: dto.rollNumber,
                    admissionDate,
                },
            });
            const updatedApplication = await tx.admissionApplication.update({
                where: { id: applicationId },
                data: {
                    studentId: createdStudent.id,
                    status: 'ADMITTED',
                    remarks: `Converted to student profile (${createdStudent.registrationNo})`,
                },
            });
            await tx.admissionTimeline.create({
                data: {
                    id: (0, uuid_1.v4)(),
                    applicationId,
                    companyId,
                    fromStatus: application.status,
                    toStatus: 'ADMITTED',
                    actionByUserId: userId,
                    remarks: `Converted to student profile (${createdStudent.registrationNo})`,
                },
            });
            return {
                user: createdUser,
                student: createdStudent,
                application: updatedApplication,
            };
        });
        const policy = await this.prisma.feePolicy.findUnique({
            where: {
                companyId_category: {
                    companyId,
                    category,
                },
            },
        });
        this.eventEmitter.emit('student.created', {
            studentId: result.student.id,
            companyId,
            userId: result.user.id,
            category,
            admissionDate: admissionDate.toISOString(),
            defaultFeeAmount: policy?.defaultAmount || 0,
            initialFeePayment: 0,
        });
        return result;
    }
    async verifyAdmissionDocument(documentId, companyId, dto, userId) {
        const document = await this.prisma.admissionDocument.findUnique({
            where: { id: documentId },
        });
        if (!document || document.companyId !== companyId) {
            throw new common_1.NotFoundException('Admission document not found');
        }
        const updated = await this.prisma.admissionDocument.update({
            where: { id: documentId },
            data: {
                verificationStatus: dto.verificationStatus,
                verificationRemark: dto.verificationRemark,
            },
        });
        if (document.documentId) {
            await this.prisma.document.update({
                where: { id: document.documentId },
                data: {
                    isVerified: dto.verificationStatus === 'VERIFIED',
                    verifiedByUserId: dto.verificationStatus === 'VERIFIED' ? userId : null,
                    verifiedAt: dto.verificationStatus === 'VERIFIED' ? new Date() : null,
                    remarks: dto.verificationRemark,
                },
            });
        }
        const application = await this.prisma.admissionApplication.findUnique({
            where: { id: document.applicationId },
        });
        if (application) {
            await this.prisma.admissionTimeline.create({
                data: {
                    id: (0, uuid_1.v4)(),
                    applicationId: application.id,
                    companyId,
                    fromStatus: application.status,
                    toStatus: application.status,
                    actionByUserId: userId,
                    remarks: `Document ${document.documentType}: ${dto.verificationStatus}`,
                },
            });
        }
        return updated;
    }
    async upsertStudentCompliance(studentId, companyId, dto) {
        const student = await this.prisma.studentProfile.findUnique({
            where: { id: studentId },
        });
        if (!student || student.companyId !== companyId) {
            throw new common_1.NotFoundException('Student not found');
        }
        return this.prisma.studentCompliance.upsert({
            where: { studentId },
            update: {
                profileComplete: dto.profileComplete,
                idProofSubmitted: dto.idProofSubmitted,
                addressProofSubmitted: dto.addressProofSubmitted,
                previousMarksheetSubmitted: dto.previousMarksheetSubmitted,
                medicalRecordSubmitted: dto.medicalRecordSubmitted,
                consentFormSubmitted: dto.consentFormSubmitted,
                notes: dto.notes,
            },
            create: {
                id: (0, uuid_1.v4)(),
                studentId,
                companyId,
                profileComplete: dto.profileComplete ?? false,
                idProofSubmitted: dto.idProofSubmitted ?? false,
                addressProofSubmitted: dto.addressProofSubmitted ?? false,
                previousMarksheetSubmitted: dto.previousMarksheetSubmitted ?? false,
                medicalRecordSubmitted: dto.medicalRecordSubmitted ?? false,
                consentFormSubmitted: dto.consentFormSubmitted ?? false,
                notes: dto.notes,
            },
        });
    }
    async getStudentCompliance(studentId, companyId) {
        const student = await this.prisma.studentProfile.findUnique({
            where: { id: studentId },
        });
        if (!student || student.companyId !== companyId) {
            throw new common_1.NotFoundException('Student not found');
        }
        return this.prisma.studentCompliance.findUnique({
            where: { studentId },
        });
    }
    async upsertParentCommunicationPreference(parentId, companyId, dto) {
        await this.getParent(parentId, companyId);
        return this.prisma.parentCommunicationPreference.upsert({
            where: { parentId },
            update: {
                emailEnabled: dto.emailEnabled,
                smsEnabled: dto.smsEnabled,
                pushEnabled: dto.pushEnabled,
                doNotDisturbStart: dto.doNotDisturbStart,
                doNotDisturbEnd: dto.doNotDisturbEnd,
            },
            create: {
                id: (0, uuid_1.v4)(),
                parentId,
                companyId,
                emailEnabled: dto.emailEnabled ?? true,
                smsEnabled: dto.smsEnabled ?? false,
                pushEnabled: dto.pushEnabled ?? true,
                doNotDisturbStart: dto.doNotDisturbStart,
                doNotDisturbEnd: dto.doNotDisturbEnd,
            },
        });
    }
    async getParentCommunicationPreference(parentId, companyId) {
        await this.getParent(parentId, companyId);
        return this.prisma.parentCommunicationPreference.findUnique({
            where: { parentId },
        });
    }
};
exports.AdmissionsService = AdmissionsService;
exports.AdmissionsService = AdmissionsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        event_emitter_1.EventEmitter2])
], AdmissionsService);
//# sourceMappingURL=admissions.service.js.map