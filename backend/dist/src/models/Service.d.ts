/**
 * Expert Near - Service Model (Simplified)
 * Individual service offerings by experts
 */
import { User } from './User';
import { ServiceCategory } from './ServiceCategory';
export declare enum ServiceStatus {
    ACTIVE = "active",
    INACTIVE = "inactive",
    PENDING_APPROVAL = "pending_approval",
    SUSPENDED = "suspended"
}
export declare enum ServiceType {
    PREMIUM_HOME = "premium_home",
    INSTANT_PRO = "instant_pro",
    EXPERT_CONSULT = "expert_consult",
    DIGITAL_ELITE = "digital_elite",
    ON_SITE = "on_site",
    REMOTE = "remote",
    HYBRID = "hybrid"
}
export declare enum PricingType {
    FIXED = "fixed",
    HOURLY = "hourly",
    CONSULTATION = "consultation",
    QUOTE_REQUIRED = "quote_required",
    PACKAGE = "package"
}
export declare enum DurationUnit {
    MINUTES = "minutes",
    HOURS = "hours",
    DAYS = "days"
}
export declare class Service {
    id: string;
    title: string;
    description: string;
    shortDescription?: string;
    providerId: string;
    provider: User;
    categoryId: string;
    category: ServiceCategory;
    status: ServiceStatus;
    serviceType: ServiceType;
    pricingType: PricingType;
    basePrice: number;
    durationMinutes?: number;
    location?: string;
    featured: boolean;
    isAvailable: boolean;
    viewsCount: number;
    bookingsCount: number;
    averageRating: number;
    reviewsCount: number;
    createdAt: Date;
    updatedAt: Date;
}
