/**
 * Expert Near - Premium Expert Profile Model
 * Comprehensive expert management matching the premium frontend design
 */
import { User } from './User';
import { Service } from './Service';
import { ServiceCategory } from './ServiceCategory';
import { Booking } from './Booking';
export declare enum ExpertStatus {
    PENDING_VERIFICATION = "pending_verification",
    VERIFIED = "verified",
    PREMIUM = "premium",
    SUSPENDED = "suspended",
    INACTIVE = "inactive"
}
export declare enum VerificationLevel {
    BASIC = "basic",
    STANDARD = "standard",
    PREMIUM = "premium",
    ELITE = "elite"
}
export declare enum ResponseTimeLevel {
    INSTANT = "instant",// < 5 minutes
    FAST = "fast",// < 30 minutes
    MODERATE = "moderate",// < 2 hours
    STANDARD = "standard"
}
export declare class ExpertProfile {
    id: number;
    user_id: number;
    user: User;
    business_name?: string;
    professional_summary?: string;
    title?: string;
    years_experience?: number;
    category_specializations: number[];
    categories?: ServiceCategory[];
    skills: string[];
    certifications: string[];
    languages: string[];
    status: ExpertStatus;
    verification_level: VerificationLevel;
    identity_verified: boolean;
    background_check_verified: boolean;
    credentials_verified: boolean;
    insurance_verified: boolean;
    verification_completed_at?: Date;
    service_location?: string;
    service_address?: string;
    service_city?: string;
    service_state?: string;
    service_postal_code?: string;
    service_radius_km: number;
    availability_schedule?: {
        monday?: {
            start: string;
            end: string;
            available: boolean;
        };
        tuesday?: {
            start: string;
            end: string;
            available: boolean;
        };
        wednesday?: {
            start: string;
            end: string;
            available: boolean;
        };
        thursday?: {
            start: string;
            end: string;
            available: boolean;
        };
        friday?: {
            start: string;
            end: string;
            available: boolean;
        };
        saturday?: {
            start: string;
            end: string;
            available: boolean;
        };
        sunday?: {
            start: string;
            end: string;
            available: boolean;
        };
        timezone?: string;
    };
    is_available: boolean;
    last_online_at?: Date;
    hourly_rate?: number;
    minimum_charge?: number;
    call_out_fee?: number;
    offers_free_quotes: boolean;
    offers_emergency_service: boolean;
    emergency_rate_multiplier?: number;
    average_rating: number;
    total_reviews: number;
    total_bookings: number;
    completed_bookings: number;
    completion_rate: number;
    response_time_level: ResponseTimeLevel;
    average_response_time_minutes: number;
    total_earnings: number;
    monthly_earnings: number;
    commission_rate: number;
    is_premium_expert: boolean;
    is_featured: boolean;
    is_top_rated: boolean;
    is_elite: boolean;
    premium_badge_level: number;
    portfolio_images: string[];
    portfolio_video_url?: string;
    before_after_images: string[];
    certification_documents: string[];
    business_settings?: {
        auto_accept_bookings?: boolean;
        require_advance_booking_hours?: number;
        max_bookings_per_day?: number;
        buffer_time_between_bookings_minutes?: number;
        preferred_contact_method?: 'phone' | 'email' | 'app' | 'sms';
        send_booking_confirmations?: boolean;
        send_completion_reminders?: boolean;
        travel_time_included?: boolean;
        materials_included_in_price?: boolean;
        warranty_period_days?: number;
        priority_support?: boolean;
        dedicated_account_manager?: boolean;
        custom_branding?: boolean;
    };
    seo_title?: string;
    seo_description?: string;
    marketing_keywords: string[];
    created_at: Date;
    updated_at: Date;
    deleted_at?: Date;
    services?: Service[];
    bookings?: Booking[];
    get display_rate(): string;
    get verification_badge(): string | null;
    get premium_badge(): string | null;
    get response_time_display(): string;
    get completion_rate_display(): string;
    get experience_display(): string;
    /**
     * Update expert metrics from aggregated data
     */
    updateMetrics(stats: {
        average_rating?: number;
        total_reviews?: number;
        total_bookings?: number;
        completed_bookings?: number;
        total_earnings?: number;
        monthly_earnings?: number;
        average_response_time_minutes?: number;
    }): void;
    /**
     * Update response time level based on average response time
     */
    updateResponseTimeLevel(): void;
    /**
     * Check if expert is within service radius of location
     */
    isWithinServiceArea(latitude: number, longitude: number): boolean;
    /**
     * Check if expert is available for booking
     */
    canAcceptBooking(): boolean;
    /**
     * Get frontend-compatible expert card data
     */
    toFrontendCard(): any;
    /**
     * Convert to JSON (exclude sensitive fields)
     */
    toJSON(): Partial<ExpertProfile>;
}
