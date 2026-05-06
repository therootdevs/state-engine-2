export declare class LoginDto {
    email?: string;
    identifier?: string;
    password: string;
}
export declare class RegisterDto {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    companyId?: string;
    phone?: string;
}
export declare class CreateUserDto {
    email: string;
    password: string;
    firstName?: string;
    lastName?: string;
    role?: string;
    companyId?: string;
}
export declare class AuthResponseDto {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    companyId: string;
    roles: string[];
    accessToken: string;
}
