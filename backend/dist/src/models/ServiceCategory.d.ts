/**
 * Expert Near - Premium Service Category Model
 * Hierarchical service categorization matching the premium frontend design
 */
import { Service } from './Service';
export declare enum CategoryStatus {
    ACTIVE = "active",
    INACTIVE = "inactive",
    COMING_SOON = "coming_soon"
}
export declare enum CategoryType {
    PREMIUM_HOME = "premium_home",
    INSTANT_PRO = "instant_pro",
    EXPERT_CONSULT = "expert_consult",
    DIGITAL_ELITE = "digital_elite"
}
export declare class ServiceCategory {
    id: number;
    name: string;
    slug: string;
    description?: string;
    short_description?: string;
    icon?: string;
    color?: string;
    image_url?: string;
    banner_url?: string;
    category_type?: CategoryType;
    parent_id?: number;
    parent?: ServiceCategory;
    children?: ServiceCategory[];
    price_range_min?: number;
    price_range_max?: number;
    price_display?: string;
    is_premium: boolean;
    is_featured: boolean;
    is_trending: boolean;
    is_popular: boolean;
    average_rating: number;
    total_services: number;
    total_bookings: number;
    total_reviews: number;
    commission_rate: number;
    default_duration_minutes: number;
    requires_location: boolean;
    supports_online_service: boolean;
    meta_title?: string;
    meta_description?: string;
    keywords: string[];
    sort_order: number;
    status: CategoryStatus;
    configuration?: {
        service_radius_km?: number;
        max_experts_per_area?: number;
        min_advance_booking_hours?: number;
        max_advance_booking_days?: number;
        required_certifications?: string[];
        required_equipment?: string[];
        priority_booking?: boolean;
        express_service?: boolean;
        white_glove_service?: boolean;
        track_completion_time?: boolean;
        track_customer_satisfaction?: boolean;
        track_repeat_bookings?: boolean;
    };
    created_at: Date;
    updated_at: Date;
    deleted_at?: Date;
    services?: Service[];
    get display_price(): string;
    get premium_badge(): string | null;
    get metrics_display(): string;
    get is_active(): boolean;
    get hierarchy_level(): number;
    /**
     * Update metrics from aggregated data
     */
    updateMetrics(stats: {
        average_rating?: number;
        total_services?: number;
        total_bookings?: number;
        total_reviews?: number;
    }): void;
    /**
     * Generate category slug from name
     */
    generateSlug(): void;
    /**
     * Get full hierarchy path
     */
    getFullPath(): string;
    /**
     * Check if category can accept new bookings
     */
    canAcceptBookings(): boolean;
    /**
     * Get frontend-compatible data structure
     */
    toFrontendFormat(): any;
    /**
     * Convert to JSON (exclude internal fields)
     */
    toJSON(): object;
}
