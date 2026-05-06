import { PrismaService } from '@/common/database/prisma.service';
export declare class UsersService {
    private prisma;
    constructor(prisma: PrismaService);
    findOne(email: string): Promise<({
        employeeProfile: {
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
            employmentType: import(".prisma/client").$Enums.EmploymentType;
        } | null;
        userRoles: ({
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
            userId: string;
            companyId: string;
            updatedAt: Date;
            roleId: string;
        })[];
    } & {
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
    }) | null>;
    findByLoginIdentifier(identifier: string): Promise<({
        employeeProfile: {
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
            employmentType: import(".prisma/client").$Enums.EmploymentType;
        } | null;
        userRoles: ({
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
            userId: string;
            companyId: string;
            updatedAt: Date;
            roleId: string;
        })[];
    } & {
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
    }) | null>;
    findById(id: string): Promise<({
        employeeProfile: {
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
            employmentType: import(".prisma/client").$Enums.EmploymentType;
        } | null;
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
            category: import(".prisma/client").$Enums.StudentCategory;
            admissionRoute: import(".prisma/client").$Enums.AdmissionRoute;
            studyYear: import(".prisma/client").$Enums.StudyYear;
            studentClass: string;
            rollNumber: number;
            admissionDate: Date;
            deletedAt: Date | null;
            deletionReason: string | null;
        } | null;
        userRoles: {
            id: string;
            createdAt: Date;
            userId: string;
            companyId: string;
            updatedAt: Date;
            roleId: string;
        }[];
    } & {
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
    }) | null>;
    getUsersForCompany(companyId: string, skip?: number, take?: number): Promise<({
        userRoles: ({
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
            userId: string;
            companyId: string;
            updatedAt: Date;
            roleId: string;
        })[];
    } & {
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
    })[]>;
    create(data: {
        email: string;
        password: string;
        firstName: string;
        lastName: string;
        phone?: string;
        companyId: string;
        roleId?: string;
    }): Promise<{
        userRoles: {
            id: string;
            createdAt: Date;
            userId: string;
            companyId: string;
            updatedAt: Date;
            roleId: string;
        }[];
    } & {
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
    }>;
    updateUser(id: string, data: {
        firstName?: string;
        lastName?: string;
        phone?: string;
        avatar?: string;
    }): Promise<{
        userRoles: {
            id: string;
            createdAt: Date;
            userId: string;
            companyId: string;
            updatedAt: Date;
            roleId: string;
        }[];
    } & {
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
    }>;
    updatePassword(id: string, newPassword: string): Promise<{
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
    }>;
    assignRole(userId: string, roleId: string, companyId: string): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        companyId: string;
        updatedAt: Date;
        roleId: string;
    }>;
    removeRole(userId: string, roleId: string): Promise<import(".prisma/client").Prisma.BatchPayload>;
    deactivateUser(id: string): Promise<{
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
    }>;
    activateUser(id: string): Promise<{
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
    }>;
    deleteUser(id: string): Promise<{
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
    }>;
    getUsersCountForCompany(companyId: string): Promise<number>;
}
