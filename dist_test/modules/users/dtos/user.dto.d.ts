export declare class CreateUserDto {
    email: string;
    firstName: string;
    lastName: string;
    password: string;
    phone?: string;
    companyId: string;
    roleId?: string;
}
export declare class UpdateUserDto {
    firstName?: string;
    lastName?: string;
    phone?: string;
    avatar?: string;
}
export declare class UpdatePasswordDto {
    currentPassword: string;
    newPassword: string;
}
export declare class UserResponseDto {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    phone?: string;
    companyId: string;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}
