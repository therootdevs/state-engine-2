import { EmployeesService } from '@/modules/employees/services/employees.service';
import { CreateEmployeeDto, UpdateEmployeeDto, UpdateEmployeeStatusDto } from '@/modules/employees/dtos/employee.dto';
export declare class EmployeesController {
    private readonly employeesService;
    constructor(employeesService: EmployeesService);
    createEmployee(companyId: string, createEmployeeDto: CreateEmployeeDto): Promise<{
        generatedPasswordPolicy: string;
        user: {
            id: string;
            email: string;
            firstName: string;
            lastName: string;
            phone: string | null;
            isActive: boolean;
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
        };
        department: {
            branch: {
                id: string;
                createdAt: Date;
                companyId: string;
                name: string;
                email: string | null;
                phone: string | null;
                updatedAt: Date;
                address: string | null;
                code: string;
            };
        } & {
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
        };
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
    }>;
    getEmployeeStats(companyId: string): Promise<{
        total: number;
        active: number;
        inactive: number;
        byEmploymentType: {
            type: import(".prisma/client").$Enums.EmploymentType;
            count: number;
        }[];
    }>;
    getEmployeeIdPreview(companyId: string, departmentId: string): Promise<{
        employeeLoginId: string;
        nextNumber: number;
        companyCode: string;
        departmentCode: string;
    }>;
    getAllEmployees(companyId: string, skip?: number, take?: number, search?: string, departmentId?: string, isActive?: string): Promise<{
        data: ({
            user: {
                id: string;
                email: string;
                firstName: string;
                lastName: string;
                phone: string | null;
                isActive: boolean;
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
            };
            department: {
                branch: {
                    id: string;
                    createdAt: Date;
                    companyId: string;
                    name: string;
                    email: string | null;
                    phone: string | null;
                    updatedAt: Date;
                    address: string | null;
                    code: string;
                };
            } & {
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
            };
        } & {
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
        })[];
        pagination: {
            total: number;
            skip: number;
            take: number;
        };
    }>;
    getEmployeeById(employeeId: string, companyId: string): Promise<{
        user: {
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
        };
        department: {
            branch: {
                id: string;
                createdAt: Date;
                companyId: string;
                name: string;
                email: string | null;
                phone: string | null;
                updatedAt: Date;
                address: string | null;
                code: string;
            };
        } & {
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
        };
    } & {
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
    }>;
    updateEmployee(employeeId: string, companyId: string, updateEmployeeDto: UpdateEmployeeDto): Promise<{
        user: {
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
        };
        department: {
            branch: {
                id: string;
                createdAt: Date;
                companyId: string;
                name: string;
                email: string | null;
                phone: string | null;
                updatedAt: Date;
                address: string | null;
                code: string;
            };
        } & {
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
        };
    } & {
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
    }>;
    updateEmployeeStatus(employeeId: string, companyId: string, statusDto: UpdateEmployeeStatusDto): Promise<{
        user: {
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
        };
        department: {
            branch: {
                id: string;
                createdAt: Date;
                companyId: string;
                name: string;
                email: string | null;
                phone: string | null;
                updatedAt: Date;
                address: string | null;
                code: string;
            };
        } & {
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
        };
    } & {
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
    }>;
}
