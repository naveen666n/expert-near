export declare enum UserRole {
    CUSTOMER = "customer",
    EXPERT = "expert",
    ADMIN = "admin"
}
export declare enum UserStatus {
    ACTIVE = "active",
    INACTIVE = "inactive",
    SUSPENDED = "suspended"
}
export declare class SimpleUser {
    id: number;
    first_name: string;
    last_name: string;
    email: string;
    phone?: string;
    role: UserRole;
    status: UserStatus;
    password_hash: string;
    email_verified: boolean;
    phone_verified: boolean;
    created_at: Date;
    updated_at: Date;
}
