import { JwtService } from '@nestjs/jwt';
import { UsersService } from '@/modules/users/services/users.service';
import { PrismaService } from '@/common/database/prisma.service';
import { LoginDto, RegisterDto, CreateUserDto, AuthResponseDto } from '@/modules/auth/dtos/auth.dto';
export declare class AuthService {
    private usersService;
    private jwtService;
    private prisma;
    private readonly logger;
    private readonly permissionFeatures;
    constructor(usersService: UsersService, jwtService: JwtService, prisma: PrismaService);
    login(loginDto: LoginDto): Promise<AuthResponseDto>;
    register(registerDto: RegisterDto): Promise<AuthResponseDto>;
    createUser(createUserDto: CreateUserDto): Promise<AuthResponseDto>;
    validateToken(token: string): any;
    upsertRolePermission(companyId: string, roleName: string, payload: {
        feature: string;
        canView?: boolean;
        canCreate?: boolean;
        canUpdate?: boolean;
        canDelete?: boolean;
        dataScope?: string;
    }): Promise<{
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
    }>;
    getRolePermissions(companyId: string, roleName?: string): Promise<({
        role: {
            id: string;
            createdAt: Date;
            companyId: string;
            name: string;
            updatedAt: Date;
            description: string | null;
            permissions: string[];
        };
    } & {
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
    })[]>;
    getUserCapabilities(userId: string, companyId: string): Promise<{
        userId: string;
        roles: any[];
        capabilities: any[];
    }>;
    bootstrapDefaultPermissions(companyId: string): Promise<({
        role: {
            id: string;
            createdAt: Date;
            companyId: string;
            name: string;
            updatedAt: Date;
            description: string | null;
            permissions: string[];
        };
    } & {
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
    })[]>;
    private buildDefaultRoleMatrix;
    private ensureDefaultRolePermissions;
}
