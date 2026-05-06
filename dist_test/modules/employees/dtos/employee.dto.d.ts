declare const EMPLOYEE_ROLES: readonly ["ADMIN", "HOD", "FACULTY"];
export declare class CreateEmployeeDto {
    firstName: string;
    lastName: string;
    password: string;
    departmentId: string;
    designation: string;
    joiningDate?: string;
    employmentType?: 'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'VISITING';
    phone?: string;
    email?: string;
    role?: (typeof EMPLOYEE_ROLES)[number];
}
export declare class UpdateEmployeeDto {
    firstName?: string;
    lastName?: string;
    departmentId?: string;
    designation?: string;
    joiningDate?: string;
    employmentType?: 'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'VISITING';
    phone?: string;
    email?: string;
    isActive?: boolean;
    role?: (typeof EMPLOYEE_ROLES)[number];
}
export declare class UpdateEmployeeStatusDto {
    isActive: boolean;
}
export {};
