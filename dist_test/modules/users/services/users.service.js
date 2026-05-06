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
exports.UsersService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("@/common/database/prisma.service");
const uuid_1 = require("uuid");
const bcrypt = __importStar(require("bcrypt"));
let UsersService = class UsersService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async findOne(email) {
        return this.prisma.user.findUnique({
            where: { email },
            include: {
                userRoles: {
                    include: {
                        role: true,
                    },
                },
                employeeProfile: true,
            },
        });
    }
    async findByLoginIdentifier(identifier) {
        const normalized = identifier.trim().toLowerCase();
        return this.prisma.user.findFirst({
            where: {
                OR: [
                    { email: normalized },
                    { employeeProfile: { is: { employeeLoginId: identifier.toUpperCase() } } },
                ],
            },
            include: {
                userRoles: {
                    include: {
                        role: true,
                    },
                },
                employeeProfile: true,
            },
        });
    }
    async findById(id) {
        return this.prisma.user.findUnique({
            where: { id },
            include: {
                userRoles: true,
                studentProfile: true,
                employeeProfile: true,
            },
        });
    }
    async getUsersForCompany(companyId, skip = 0, take = 10) {
        return this.prisma.user.findMany({
            where: { companyId },
            include: {
                userRoles: {
                    include: {
                        role: true,
                    },
                },
            },
            skip,
            take,
            orderBy: { createdAt: 'desc' },
        });
    }
    async create(data) {
        const hashedPassword = await bcrypt.hash(data.password, 10);
        try {
            return await this.prisma.user.create({
                data: {
                    id: (0, uuid_1.v4)(),
                    email: data.email,
                    password: hashedPassword,
                    firstName: data.firstName,
                    lastName: data.lastName,
                    phone: data.phone,
                    companyId: data.companyId,
                    userRoles: data.roleId
                        ? {
                            create: [
                                {
                                    id: (0, uuid_1.v4)(),
                                    roleId: data.roleId,
                                    companyId: data.companyId,
                                },
                            ],
                        }
                        : undefined,
                },
                include: {
                    userRoles: true,
                },
            });
        }
        catch (error) {
            if (error.code === 'P2002' && error.meta?.target?.includes('email')) {
                throw new common_1.ConflictException('User with this email already exists');
            }
            throw error;
        }
    }
    async updateUser(id, data) {
        return this.prisma.user.update({
            where: { id },
            data,
            include: {
                userRoles: true,
            },
        });
    }
    async updatePassword(id, newPassword) {
        const hashedPassword = await bcrypt.hash(newPassword, 10);
        return this.prisma.user.update({
            where: { id },
            data: { password: hashedPassword },
        });
    }
    async assignRole(userId, roleId, companyId) {
        return this.prisma.userRoleAssignment.create({
            data: {
                id: (0, uuid_1.v4)(),
                userId,
                roleId,
                companyId,
            },
        });
    }
    async removeRole(userId, roleId) {
        return this.prisma.userRoleAssignment.deleteMany({
            where: {
                userId,
                roleId,
            },
        });
    }
    async deactivateUser(id) {
        return this.prisma.user.update({
            where: { id },
            data: { isActive: false },
        });
    }
    async activateUser(id) {
        return this.prisma.user.update({
            where: { id },
            data: { isActive: true },
        });
    }
    async deleteUser(id) {
        return this.prisma.user.delete({
            where: { id },
        });
    }
    async getUsersCountForCompany(companyId) {
        return this.prisma.user.count({
            where: { companyId },
        });
    }
};
exports.UsersService = UsersService;
exports.UsersService = UsersService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], UsersService);
//# sourceMappingURL=users.service.js.map