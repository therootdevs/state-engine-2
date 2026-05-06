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
var AuthService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const users_service_1 = require("@/modules/users/services/users.service");
const prisma_service_1 = require("@/common/database/prisma.service");
const bcrypt = __importStar(require("bcrypt"));
const uuid_1 = require("uuid");
let AuthService = AuthService_1 = class AuthService {
    constructor(usersService, jwtService, prisma) {
        this.usersService = usersService;
        this.jwtService = jwtService;
        this.prisma = prisma;
        this.logger = new common_1.Logger(AuthService_1.name);
        this.permissionFeatures = [
            'attendance',
            'finance',
            'students',
            'campus.feedback',
            'campus.lms',
            'campus.inventory',
            'campus.mentoring',
            'campus.tnp',
            'campus.hostel',
            'campus.certificates',
            'campus.id_cards',
            'campus.leave',
        ];
    }
    async login(loginDto) {
        const { password } = loginDto;
        const identifier = loginDto.identifier || loginDto.email;
        if (!identifier) {
            throw new common_1.UnauthorizedException('Email or employee login ID is required');
        }
        this.logger.log(`User login attempt: ${identifier}`);
        const user = await this.usersService.findByLoginIdentifier(identifier);
        if (!user) {
            this.logger.warn(`Login failed: User not found - ${identifier}`);
            throw new common_1.UnauthorizedException('Invalid email or password');
        }
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            this.logger.warn(`Login failed: Invalid password - ${identifier}`);
            throw new common_1.UnauthorizedException('Invalid email or password');
        }
        await this.ensureDefaultRolePermissions(user.companyId);
        await this.prisma.user.update({
            where: { id: user.id },
            data: { lastLogin: new Date() },
        });
        const accessToken = this.jwtService.sign({
            id: user.id,
            email: user.email,
            companyId: user.companyId,
        }, {
            expiresIn: 86400,
        });
        this.logger.log(`User logged in successfully: ${identifier}`);
        return {
            id: user.id,
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            companyId: user.companyId,
            roles: (user.userRoles || []).map((assignment) => assignment.role?.name || 'USER'),
            accessToken,
        };
    }
    async register(registerDto) {
        const { email, password, firstName, lastName, companyId: providedCompanyId } = registerDto;
        this.logger.log(`User registration attempt: ${email}`);
        const existingUser = await this.usersService.findOne(email);
        if (existingUser) {
            this.logger.warn(`Registration failed: User already exists - ${email}`);
            throw new common_1.ConflictException('User with this email already exists');
        }
        let companyId = providedCompanyId;
        if (!companyId) {
            const defaultCompany = await this.prisma.company.findFirst();
            if (!defaultCompany) {
                this.logger.warn(`Registration failed: No company found`);
                throw new common_1.ConflictException('No company available for registration');
            }
            companyId = defaultCompany.id;
            this.logger.log(`Using default company: ${companyId}`);
        }
        const company = await this.prisma.company.findUnique({
            where: { id: companyId },
        });
        if (!company) {
            this.logger.warn(`Registration failed: Company not found - ${companyId}`);
            throw new common_1.ConflictException('Company does not exist');
        }
        await this.ensureDefaultRolePermissions(companyId);
        const hashedPassword = await bcrypt.hash(password, 10);
        const studentRole = await this.prisma.role.findFirst({
            where: { name: 'STUDENT', companyId },
        });
        const user = await this.prisma.user.create({
            data: {
                id: (0, uuid_1.v4)(),
                email,
                password: hashedPassword,
                firstName,
                lastName,
                companyId,
                userRoles: {
                    create: studentRole
                        ? [
                            {
                                id: (0, uuid_1.v4)(),
                                roleId: studentRole.id,
                                companyId,
                            },
                        ]
                        : [],
                },
            },
            include: {
                userRoles: true,
            },
        });
        const accessToken = this.jwtService.sign({
            id: user.id,
            email: user.email,
            companyId: user.companyId,
        }, {
            expiresIn: 86400,
        });
        this.logger.log(`User registered successfully: ${email}`);
        return {
            id: user.id,
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            companyId: user.companyId,
            roles: studentRole ? [studentRole.name] : [],
            accessToken,
        };
    }
    async createUser(createUserDto) {
        const { email, password, firstName = 'User', lastName = 'Account', role = 'STUDENT', companyId: providedCompanyId, } = createUserDto;
        this.logger.log(`User creation attempt: ${email}`);
        const existingUser = await this.usersService.findOne(email);
        if (existingUser) {
            this.logger.warn(`User creation failed: User already exists - ${email}`);
            throw new common_1.ConflictException('User with this email already exists');
        }
        let companyId = providedCompanyId;
        if (!companyId) {
            const defaultCompany = await this.prisma.company.findFirst();
            if (!defaultCompany) {
                this.logger.warn(`User creation failed: No company found`);
                throw new common_1.ConflictException('No company available for user creation');
            }
            companyId = defaultCompany.id;
            this.logger.log(`Using default company: ${companyId}`);
        }
        const company = await this.prisma.company.findUnique({
            where: { id: companyId },
        });
        if (!company) {
            this.logger.warn(`User creation failed: Company not found - ${companyId}`);
            throw new common_1.ConflictException('Company does not exist');
        }
        await this.ensureDefaultRolePermissions(companyId);
        const hashedPassword = await bcrypt.hash(password, 10);
        const userRole = await this.prisma.role.findFirst({
            where: { name: role, companyId },
        });
        if (!userRole) {
            this.logger.warn(`User creation failed: Role not found - ${role}`);
            throw new common_1.ConflictException(`Role "${role}" does not exist`);
        }
        const user = await this.prisma.user.create({
            data: {
                id: (0, uuid_1.v4)(),
                email,
                password: hashedPassword,
                firstName,
                lastName,
                companyId,
                userRoles: {
                    create: [
                        {
                            id: (0, uuid_1.v4)(),
                            roleId: userRole.id,
                            companyId,
                        },
                    ],
                },
            },
            include: {
                userRoles: {
                    include: {
                        role: true,
                    },
                },
            },
        });
        const accessToken = this.jwtService.sign({
            id: user.id,
            email: user.email,
            companyId: user.companyId,
        }, {
            expiresIn: 86400,
        });
        this.logger.log(`User created successfully: ${email}`);
        return {
            id: user.id,
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            companyId: user.companyId,
            roles: (user.userRoles || []).map((assignment) => assignment.role?.name || 'USER'),
            accessToken,
        };
    }
    validateToken(token) {
        try {
            return this.jwtService.verify(token);
        }
        catch (error) {
            this.logger.warn(`Token validation failed: ${error.message}`);
            throw new common_1.UnauthorizedException('Invalid token');
        }
    }
    async upsertRolePermission(companyId, roleName, payload) {
        const role = await this.prisma.role.findFirst({
            where: {
                companyId,
                name: roleName,
            },
        });
        if (!role) {
            throw new common_1.NotFoundException(`Role ${roleName} not found`);
        }
        return this.prisma.rolePermission.upsert({
            where: {
                roleId_companyId_feature: {
                    roleId: role.id,
                    companyId,
                    feature: payload.feature,
                },
            },
            update: {
                canView: payload.canView,
                canCreate: payload.canCreate,
                canUpdate: payload.canUpdate,
                canDelete: payload.canDelete,
                dataScope: payload.dataScope,
            },
            create: {
                id: (0, uuid_1.v4)(),
                roleId: role.id,
                companyId,
                feature: payload.feature,
                canView: payload.canView ?? false,
                canCreate: payload.canCreate ?? false,
                canUpdate: payload.canUpdate ?? false,
                canDelete: payload.canDelete ?? false,
                dataScope: payload.dataScope || 'ALL',
            },
        });
    }
    async getRolePermissions(companyId, roleName) {
        return this.prisma.rolePermission.findMany({
            where: {
                companyId,
                role: roleName
                    ? {
                        is: {
                            name: roleName,
                        },
                    }
                    : undefined,
            },
            include: {
                role: true,
            },
            orderBy: [
                { role: { name: 'asc' } },
                { feature: 'asc' },
            ],
        });
    }
    async getUserCapabilities(userId, companyId) {
        var _a, _b, _c, _d;
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            include: {
                userRoles: {
                    include: {
                        role: true,
                    },
                },
            },
        });
        if (!user || user.companyId !== companyId) {
            throw new common_1.NotFoundException('User not found');
        }
        const roleNames = (user.userRoles || [])
            .map((r) => r.role?.name)
            .filter(Boolean);
        const permissions = await this.prisma.rolePermission.findMany({
            where: {
                companyId,
                role: {
                    is: {
                        name: {
                            in: roleNames,
                        },
                    },
                },
            },
        });
        const capabilityByFeature = {};
        for (const permission of permissions) {
            if (!capabilityByFeature[permission.feature]) {
                capabilityByFeature[permission.feature] = {
                    feature: permission.feature,
                    canView: false,
                    canCreate: false,
                    canUpdate: false,
                    canDelete: false,
                    dataScopes: [],
                };
            }
            (_a = capabilityByFeature[permission.feature]).canView || (_a.canView = permission.canView);
            (_b = capabilityByFeature[permission.feature]).canCreate || (_b.canCreate = permission.canCreate);
            (_c = capabilityByFeature[permission.feature]).canUpdate || (_c.canUpdate = permission.canUpdate);
            (_d = capabilityByFeature[permission.feature]).canDelete || (_d.canDelete = permission.canDelete);
            if (!capabilityByFeature[permission.feature].dataScopes.includes(permission.dataScope)) {
                capabilityByFeature[permission.feature].dataScopes.push(permission.dataScope);
            }
        }
        return {
            userId,
            roles: roleNames,
            capabilities: Object.values(capabilityByFeature),
        };
    }
    async bootstrapDefaultPermissions(companyId) {
        await this.ensureDefaultRolePermissions(companyId);
        return this.getRolePermissions(companyId);
    }
    buildDefaultRoleMatrix() {
        const allFeatures = this.permissionFeatures;
        const adminRules = allFeatures.map((feature) => ({
            feature,
            canView: true,
            canCreate: true,
            canUpdate: true,
            canDelete: true,
            dataScope: 'ALL',
        }));
        const hodRules = allFeatures.map((feature) => ({
            feature,
            canView: true,
            canCreate: true,
            canUpdate: true,
            canDelete: false,
            dataScope: 'DEPARTMENT',
        }));
        const facultyRules = [
            {
                feature: 'attendance',
                canView: true,
                canCreate: true,
                canUpdate: true,
                canDelete: false,
                dataScope: 'SECTION',
            },
            {
                feature: 'finance',
                canView: true,
                canCreate: false,
                canUpdate: true,
                canDelete: false,
                dataScope: 'DEPARTMENT',
            },
            {
                feature: 'students',
                canView: true,
                canCreate: false,
                canUpdate: true,
                canDelete: false,
                dataScope: 'SECTION',
            },
            {
                feature: 'campus.feedback',
                canView: true,
                canCreate: false,
                canUpdate: false,
                canDelete: false,
                dataScope: 'DEPARTMENT',
            },
            {
                feature: 'campus.lms',
                canView: true,
                canCreate: true,
                canUpdate: true,
                canDelete: false,
                dataScope: 'DEPARTMENT',
            },
            {
                feature: 'campus.inventory',
                canView: true,
                canCreate: false,
                canUpdate: false,
                canDelete: false,
                dataScope: 'DEPARTMENT',
            },
            {
                feature: 'campus.mentoring',
                canView: true,
                canCreate: false,
                canUpdate: false,
                canDelete: false,
                dataScope: 'DEPARTMENT',
            },
            {
                feature: 'campus.tnp',
                canView: true,
                canCreate: false,
                canUpdate: false,
                canDelete: false,
                dataScope: 'DEPARTMENT',
            },
            {
                feature: 'campus.hostel',
                canView: true,
                canCreate: false,
                canUpdate: false,
                canDelete: false,
                dataScope: 'DEPARTMENT',
            },
            {
                feature: 'campus.certificates',
                canView: false,
                canCreate: false,
                canUpdate: false,
                canDelete: false,
                dataScope: 'NONE',
            },
            {
                feature: 'campus.id_cards',
                canView: false,
                canCreate: false,
                canUpdate: false,
                canDelete: false,
                dataScope: 'NONE',
            },
            {
                feature: 'campus.leave',
                canView: true,
                canCreate: true,
                canUpdate: true,
                canDelete: false,
                dataScope: 'DEPARTMENT',
            },
        ];
        const studentRules = [
            {
                feature: 'attendance',
                canView: true,
                canCreate: false,
                canUpdate: false,
                canDelete: false,
                dataScope: 'OWN',
            },
            {
                feature: 'finance',
                canView: true,
                canCreate: true,
                canUpdate: false,
                canDelete: false,
                dataScope: 'OWN',
            },
            {
                feature: 'students',
                canView: true,
                canCreate: false,
                canUpdate: false,
                canDelete: false,
                dataScope: 'OWN',
            },
            {
                feature: 'campus.feedback',
                canView: true,
                canCreate: true,
                canUpdate: false,
                canDelete: false,
                dataScope: 'OWN',
            },
            {
                feature: 'campus.lms',
                canView: true,
                canCreate: false,
                canUpdate: false,
                canDelete: false,
                dataScope: 'OWN',
            },
            {
                feature: 'campus.inventory',
                canView: false,
                canCreate: false,
                canUpdate: false,
                canDelete: false,
                dataScope: 'NONE',
            },
            {
                feature: 'campus.mentoring',
                canView: true,
                canCreate: false,
                canUpdate: false,
                canDelete: false,
                dataScope: 'OWN',
            },
            {
                feature: 'campus.tnp',
                canView: true,
                canCreate: true,
                canUpdate: false,
                canDelete: false,
                dataScope: 'OWN',
            },
            {
                feature: 'campus.hostel',
                canView: true,
                canCreate: false,
                canUpdate: false,
                canDelete: false,
                dataScope: 'OWN',
            },
            {
                feature: 'campus.certificates',
                canView: true,
                canCreate: true,
                canUpdate: false,
                canDelete: false,
                dataScope: 'OWN',
            },
            {
                feature: 'campus.id_cards',
                canView: true,
                canCreate: false,
                canUpdate: false,
                canDelete: false,
                dataScope: 'OWN',
            },
            {
                feature: 'campus.leave',
                canView: true,
                canCreate: true,
                canUpdate: false,
                canDelete: false,
                dataScope: 'OWN',
            },
        ];
        const financeOfficeRules = [
            {
                feature: 'finance',
                canView: true,
                canCreate: true,
                canUpdate: true,
                canDelete: false,
                dataScope: 'ALL',
            },
        ];
        const parentRules = [
            {
                feature: 'attendance',
                canView: true,
                canCreate: false,
                canUpdate: false,
                canDelete: false,
                dataScope: 'OWN',
            },
            {
                feature: 'finance',
                canView: true,
                canCreate: true,
                canUpdate: false,
                canDelete: false,
                dataScope: 'OWN',
            },
            {
                feature: 'students',
                canView: true,
                canCreate: false,
                canUpdate: false,
                canDelete: false,
                dataScope: 'OWN',
            },
        ];
        return {
            ADMIN: adminRules,
            HOD: hodRules,
            FACULTY: facultyRules,
            STUDENT: studentRules,
            FINANCE: financeOfficeRules,
            PARENT: parentRules,
        };
    }
    async ensureDefaultRolePermissions(companyId) {
        const matrix = this.buildDefaultRoleMatrix();
        const roleNames = Object.keys(matrix);
        const roles = await this.prisma.role.findMany({
            where: {
                companyId,
                name: {
                    in: roleNames,
                },
            },
        });
        if (!roles.length)
            return;
        const upserts = roles.flatMap((role) => {
            const rules = matrix[role.name] || [];
            return rules.map((rule) => this.prisma.rolePermission.upsert({
                where: {
                    roleId_companyId_feature: {
                        roleId: role.id,
                        companyId,
                        feature: rule.feature,
                    },
                },
                update: {
                    canView: rule.canView,
                    canCreate: rule.canCreate,
                    canUpdate: rule.canUpdate,
                    canDelete: rule.canDelete,
                    dataScope: rule.dataScope,
                },
                create: {
                    id: (0, uuid_1.v4)(),
                    roleId: role.id,
                    companyId,
                    feature: rule.feature,
                    canView: rule.canView,
                    canCreate: rule.canCreate,
                    canUpdate: rule.canUpdate,
                    canDelete: rule.canDelete,
                    dataScope: rule.dataScope,
                },
            }));
        });
        if (upserts.length) {
            await this.prisma.$transaction(upserts);
        }
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = AuthService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [users_service_1.UsersService,
        jwt_1.JwtService,
        prisma_service_1.PrismaService])
], AuthService);
//# sourceMappingURL=auth.service.js.map