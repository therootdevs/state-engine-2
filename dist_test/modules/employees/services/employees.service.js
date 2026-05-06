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
exports.EmployeesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("@/common/database/prisma.service");
const bcrypt = __importStar(require("bcrypt"));
const uuid_1 = require("uuid");
let EmployeesService = class EmployeesService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    normalizeDepartmentCode(code) {
        return code.replace(/[^A-Za-z0-9]/g, '').toUpperCase();
    }
    async getNextEmployeeNumber(companyId, departmentId) {
        const latest = await this.prisma.employeeProfile.findFirst({
            where: { companyId, departmentId },
            orderBy: { employeeNumber: 'desc' },
            select: { employeeNumber: true },
        });
        return (latest?.employeeNumber ?? 0) + 1;
    }
    formatEmployeeLoginId(companyCode, departmentCode, employeeNumber) {
        return `${companyCode}${departmentCode}${String(employeeNumber).padStart(2, '0')}`;
    }
    async getEmployeeIdPreview(companyId, departmentId) {
        const [company, department] = await Promise.all([
            this.prisma.company.findUnique({
                where: { id: companyId },
                select: { id: true, companyCode: true },
            }),
            this.prisma.department.findUnique({
                where: { id: departmentId },
                select: { id: true, companyId: true, code: true, isActive: true },
            }),
        ]);
        if (!company) {
            throw new common_1.NotFoundException('Company not found');
        }
        if (!department || department.companyId !== companyId || !department.isActive) {
            throw new common_1.NotFoundException('Department not found');
        }
        const nextNumber = await this.getNextEmployeeNumber(companyId, departmentId);
        const departmentCode = this.normalizeDepartmentCode(department.code);
        return {
            employeeLoginId: this.formatEmployeeLoginId(company.companyCode, departmentCode, nextNumber),
            nextNumber,
            companyCode: company.companyCode,
            departmentCode,
        };
    }
    async createEmployee(companyId, dto) {
        const [company, department] = await Promise.all([
            this.prisma.company.findUnique({
                where: { id: companyId },
                select: { id: true, companyCode: true },
            }),
            this.prisma.department.findUnique({
                where: { id: dto.departmentId },
                select: { id: true, companyId: true, code: true, isActive: true },
            }),
        ]);
        if (!company) {
            throw new common_1.NotFoundException('Company not found');
        }
        if (!department || department.companyId !== companyId || !department.isActive) {
            throw new common_1.NotFoundException('Department not found');
        }
        const departmentCode = this.normalizeDepartmentCode(department.code);
        const nextNumber = await this.getNextEmployeeNumber(companyId, dto.departmentId);
        const employeeLoginId = this.formatEmployeeLoginId(company.companyCode, departmentCode, nextNumber);
        const email = (dto.email || `${employeeLoginId.toLowerCase()}@erp.local`).toLowerCase();
        const roleName = dto.role || 'FACULTY';
        const existingByEmail = await this.prisma.user.findUnique({ where: { email } });
        if (existingByEmail) {
            throw new common_1.ConflictException('User with this email already exists');
        }
        const existingByLoginId = await this.prisma.employeeProfile.findFirst({
            where: { companyId, employeeLoginId },
            select: { id: true },
        });
        if (existingByLoginId) {
            throw new common_1.ConflictException('Generated employee login ID already exists, please retry');
        }
        const role = await this.prisma.role.findFirst({
            where: { companyId, name: roleName },
            select: { id: true, name: true },
        });
        if (!role) {
            throw new common_1.NotFoundException(`Role ${roleName} not found for this company`);
        }
        const hashedPassword = await bcrypt.hash(dto.password, 10);
        const employee = await this.prisma.$transaction(async (tx) => {
            const user = await tx.user.create({
                data: {
                    id: (0, uuid_1.v4)(),
                    email,
                    password: hashedPassword,
                    firstName: dto.firstName,
                    lastName: dto.lastName,
                    phone: dto.phone,
                    companyId,
                    isActive: true,
                },
            });
            await tx.userRoleAssignment.create({
                data: {
                    id: (0, uuid_1.v4)(),
                    userId: user.id,
                    roleId: role.id,
                    companyId,
                },
            });
            return tx.employeeProfile.create({
                data: {
                    id: (0, uuid_1.v4)(),
                    userId: user.id,
                    companyId,
                    departmentId: dto.departmentId,
                    employeeLoginId,
                    employeeNumber: nextNumber,
                    designation: dto.designation,
                    joiningDate: dto.joiningDate ? new Date(dto.joiningDate) : new Date(),
                    employmentType: dto.employmentType || 'FULL_TIME',
                    isActive: true,
                },
                include: {
                    user: {
                        select: {
                            id: true,
                            email: true,
                            firstName: true,
                            lastName: true,
                            phone: true,
                            isActive: true,
                            userRoles: {
                                include: {
                                    role: true,
                                },
                            },
                        },
                    },
                    department: {
                        include: {
                            branch: true,
                        },
                    },
                },
            });
        });
        return {
            ...employee,
            generatedPasswordPolicy: 'Password is the one entered by admin during employee creation',
        };
    }
    async getEmployeesForCompany(companyId, skip = 0, take = 20, search, departmentId, isActive) {
        const activeFlag = isActive === 'true' ? true : isActive === 'false' ? false : undefined;
        const where = {
            companyId,
            ...(departmentId ? { departmentId } : {}),
            ...(typeof activeFlag === 'boolean' ? { isActive: activeFlag } : {}),
            ...(search
                ? {
                    OR: [
                        { employeeLoginId: { contains: search, mode: 'insensitive' } },
                        { designation: { contains: search, mode: 'insensitive' } },
                        {
                            user: {
                                OR: [
                                    { firstName: { contains: search, mode: 'insensitive' } },
                                    { lastName: { contains: search, mode: 'insensitive' } },
                                    { email: { contains: search, mode: 'insensitive' } },
                                ],
                            },
                        },
                    ],
                }
                : {}),
        };
        return this.prisma.employeeProfile.findMany({
            where,
            include: {
                user: {
                    select: {
                        id: true,
                        email: true,
                        firstName: true,
                        lastName: true,
                        phone: true,
                        isActive: true,
                        userRoles: {
                            include: {
                                role: true,
                            },
                        },
                    },
                },
                department: {
                    include: {
                        branch: true,
                    },
                },
            },
            skip,
            take,
            orderBy: { createdAt: 'desc' },
        });
    }
    async getEmployeesCountForCompany(companyId, search, departmentId, isActive) {
        const activeFlag = isActive === 'true' ? true : isActive === 'false' ? false : undefined;
        return this.prisma.employeeProfile.count({
            where: {
                companyId,
                ...(departmentId ? { departmentId } : {}),
                ...(typeof activeFlag === 'boolean' ? { isActive: activeFlag } : {}),
                ...(search
                    ? {
                        OR: [
                            { employeeLoginId: { contains: search, mode: 'insensitive' } },
                            { designation: { contains: search, mode: 'insensitive' } },
                            {
                                user: {
                                    OR: [
                                        { firstName: { contains: search, mode: 'insensitive' } },
                                        { lastName: { contains: search, mode: 'insensitive' } },
                                        { email: { contains: search, mode: 'insensitive' } },
                                    ],
                                },
                            },
                        ],
                    }
                    : {}),
            },
        });
    }
    async getEmployeeById(employeeId, companyId) {
        const employee = await this.prisma.employeeProfile.findUnique({
            where: { id: employeeId },
            include: {
                user: {
                    include: {
                        userRoles: {
                            include: {
                                role: true,
                            },
                        },
                    },
                },
                department: {
                    include: {
                        branch: true,
                    },
                },
            },
        });
        if (!employee || employee.companyId !== companyId) {
            throw new common_1.NotFoundException('Employee not found');
        }
        return employee;
    }
    async updateEmployee(employeeId, companyId, dto) {
        const existing = await this.getEmployeeById(employeeId, companyId);
        if (dto.departmentId && dto.departmentId !== existing.departmentId) {
            const department = await this.prisma.department.findUnique({
                where: { id: dto.departmentId },
                select: { id: true, companyId: true, isActive: true },
            });
            if (!department || department.companyId !== companyId || !department.isActive) {
                throw new common_1.NotFoundException('Department not found');
            }
        }
        if (dto.email && dto.email.toLowerCase() !== existing.user.email.toLowerCase()) {
            const emailExists = await this.prisma.user.findUnique({
                where: { email: dto.email.toLowerCase() },
                select: { id: true },
            });
            if (emailExists) {
                throw new common_1.ConflictException('User with this email already exists');
            }
        }
        const updated = await this.prisma.$transaction(async (tx) => {
            await tx.user.update({
                where: { id: existing.userId },
                data: {
                    firstName: dto.firstName,
                    lastName: dto.lastName,
                    phone: dto.phone,
                    email: dto.email?.toLowerCase(),
                    isActive: typeof dto.isActive === 'boolean' ? dto.isActive : undefined,
                },
            });
            if (dto.role) {
                const role = await tx.role.findFirst({
                    where: { companyId, name: dto.role },
                    select: { id: true },
                });
                if (!role) {
                    throw new common_1.NotFoundException(`Role ${dto.role} not found`);
                }
                await tx.userRoleAssignment.deleteMany({ where: { userId: existing.userId, companyId } });
                await tx.userRoleAssignment.create({
                    data: {
                        id: (0, uuid_1.v4)(),
                        userId: existing.userId,
                        roleId: role.id,
                        companyId,
                    },
                });
            }
            return tx.employeeProfile.update({
                where: { id: employeeId },
                data: {
                    departmentId: dto.departmentId,
                    designation: dto.designation,
                    joiningDate: dto.joiningDate ? new Date(dto.joiningDate) : undefined,
                    employmentType: dto.employmentType,
                    isActive: typeof dto.isActive === 'boolean' ? dto.isActive : undefined,
                },
                include: {
                    user: {
                        include: {
                            userRoles: {
                                include: {
                                    role: true,
                                },
                            },
                        },
                    },
                    department: {
                        include: {
                            branch: true,
                        },
                    },
                },
            });
        });
        return updated;
    }
    async updateEmployeeStatus(employeeId, companyId, isActive) {
        return this.updateEmployee(employeeId, companyId, { isActive });
    }
    async getEmployeeStats(companyId) {
        const [total, active, inactive, byType] = await Promise.all([
            this.prisma.employeeProfile.count({ where: { companyId } }),
            this.prisma.employeeProfile.count({ where: { companyId, isActive: true } }),
            this.prisma.employeeProfile.count({ where: { companyId, isActive: false } }),
            this.prisma.employeeProfile.groupBy({
                by: ['employmentType'],
                where: { companyId },
                _count: { _all: true },
            }),
        ]);
        return {
            total,
            active,
            inactive,
            byEmploymentType: byType.map((row) => ({
                type: row.employmentType,
                count: row._count._all,
            })),
        };
    }
};
exports.EmployeesService = EmployeesService;
exports.EmployeesService = EmployeesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], EmployeesService);
//# sourceMappingURL=employees.service.js.map