export declare enum UserType {
    CUSTOMER = "customer",
    EXPERT = "expert",
    ADMIN = "admin"
}
export declare enum UserRole {
    CUSTOMER = "customer",
    EXPERT = "expert",
    ADMIN = "admin"
}
export declare enum UserStatus {
    ACTIVE = "active",
    INACTIVE = "inactive",
    PENDING = "pending",
    SUSPENDED = "suspended"
}
export declare class User {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    phone: string;
    userType: UserType;
    role: UserType;
    status: string;
    isVerified: boolean;
    address: string;
    city: string;
    zipCode: string;
    businessName: string;
    businessType: string;
    experience: string;
    hourlyRate: number;
    skills: string;
    description: string;
    profileStatus: string;
    createdAt: Date;
    updatedAt: Date;
}
