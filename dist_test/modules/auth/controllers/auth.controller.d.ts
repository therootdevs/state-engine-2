import { Response } from 'express';
import { AuthService } from '@/modules/auth/services/auth.service';
import { LoginDto, RegisterDto, CreateUserDto, AuthResponseDto } from '@/modules/auth/dtos/auth.dto';
export declare class AuthController {
    private authService;
    constructor(authService: AuthService);
    login(loginDto: LoginDto, response: Response): Promise<Omit<AuthResponseDto, 'accessToken'>>;
    register(registerDto: RegisterDto, response: Response): Promise<Omit<AuthResponseDto, 'accessToken'>>;
    createUser(createUserDto: CreateUserDto, response: Response): Promise<Omit<AuthResponseDto, 'accessToken'>>;
    upsertRolePermission(companyId: string, body: {
        roleName: string;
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
    listRolePermissions(companyId: string, role?: string): Promise<({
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
    bootstrapPermissions(companyId: string): Promise<({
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
    getCurrentUserCapabilities(userId: string, companyId: string): Promise<{
        userId: string;
        roles: any[];
        capabilities: any[];
    }>;
    logout(response: Response): Promise<{
        message: string;
    }>;
}
