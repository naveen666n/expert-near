/**
 * Expert Near - Premium Booking Model
 * Comprehensive booking management system matching frontend workflow
 */
import { User } from './User';
import { Service } from './Service';
import { Payment } from './Payment';
import { Review } from './Review';
export declare enum BookingStatus {
    PENDING = "pending",
    CONFIRMED = "confirmed",
    IN_PROGRESS = "in_progress",
    COMPLETED = "completed",
    CANCELLED = "cancelled",
    NO_SHOW = "no_show",
    DISPUTED = "disputed"
}
export declare enum BookingType {
    INSTANT = "instant",
    SCHEDULED = "scheduled",
    CONSULTATION = "consultation",
    EMERGENCY = "emergency"
}
export declare enum CancellationReason {
    CUSTOMER_REQUEST = "customer_request",
    EXPERT_UNAVAILABLE = "expert_unavailable",
    WEATHER = "weather",
    EMERGENCY = "emergency",
    NO_SHOW = "no_show",
    TECHNICAL_ISSUE = "technical_issue",
    OTHER = "other"
}
export declare enum PaymentStatus {
    PENDING = "pending",
    AUTHORIZED = "authorized",
    PAID = "paid",
    FAILED = "failed",
    REFUNDED = "refunded",
    PARTIALLY_REFUNDED = "partially_refunded"
}
export declare class Booking {
    id: number;
    customer_id: number;
    customer: User;
    expert_id: number;
    expert: User;
    service_id: number;
    service: Service;
    booking_number: string;
    external_reference?: string;
    status: BookingStatus;
    booking_type: BookingType;
    description: string;
    special_instructions?: string;
    scheduled_date: Date;
    scheduled_start_time?: string;
    scheduled_end_time?: string;
    estimated_duration_minutes?: number;
    actual_start_time?: Date;
    actual_end_time?: Date;
    service_location?: string;
    service_address: string;
    service_city?: string;
    service_state?: string;
    service_postal_code?: string;
    location_notes?: string;
    quoted_price: number;
    final_price?: number;
    travel_fee?: number;
    materials_cost?: number;
    additional_charges?: number;
    additional_charges_description?: string;
    payment_status: PaymentStatus;
    requires_deposit: boolean;
    deposit_percentage?: number;
    deposit_amount?: number;
    deposit_paid: boolean;
    required_materials: string[];
    expert_materials: string[];
    required_access: string[];
    materials_purchased: boolean;
    customer_contact_info?: {
        preferred_method?: 'phone' | 'email' | 'app' | 'sms';
        phone?: string;
        email?: string;
        alternative_phone?: string;
        emergency_contact?: {
            name: string;
            phone: string;
            relationship: string;
        };
    };
    internal_notes?: string;
    customer_feedback?: string;
    completion_photos: string[];
    work_summary?: string;
    completed_tasks: string[];
    follow_up_items: string[];
    warranty_period_days?: number;
    warranty_expires_at?: Date;
    cancelled_at?: Date;
    cancellation_reason?: CancellationReason;
    cancellation_notes?: string;
    cancelled_by_user_id?: number;
    cancellation_fee?: number;
    customer_rating?: number;
    expert_rating?: number;
    review_requested: boolean;
    review_completed: boolean;
    is_emergency: boolean;
    priority_level: number;
    urgency_reason?: string;
    reminder_sent_at?: Date;
    confirmation_sent_at?: Date;
    completion_notification_sent_at?: Date;
    booking_metrics?: {
        response_time_minutes?: number;
        travel_time_minutes?: number;
        setup_time_minutes?: number;
        actual_work_time_minutes?: number;
        cleanup_time_minutes?: number;
        total_time_minutes?: number;
        arrived_on_time?: boolean;
        completed_as_scheduled?: boolean;
        customer_satisfaction_score?: number;
        would_recommend?: boolean;
    };
    created_at: Date;
    updated_at: Date;
    confirmed_at?: Date;
    completed_at?: Date;
    deleted_at?: Date;
    payments?: Payment[];
    review?: Review;
    get total_amount(): number;
    get duration_display(): string;
    get status_display(): string;
    get priority_display(): string;
    get can_be_cancelled(): boolean;
    get can_be_modified(): boolean;
    get is_completed(): boolean;
    get needs_review(): boolean;
    /**
     * Generate unique booking number
     */
    generateBookingNumber(): void;
    /**
     * Calculate deposit amount
     */
    calculateDeposit(): number;
    /**
     * Update booking status with timestamp
     */
    updateStatus(newStatus: BookingStatus): void;
    /**
     * Calculate cancellation fee
     */
    calculateCancellationFee(): number;
    /**
     * Check if booking is overdue
     */
    isOverdue(): boolean;
    /**
     * Get frontend-compatible booking data
     */
    toFrontendCard(): any;
    /**
     * Convert to JSON (exclude sensitive fields)
     */
    toJSON(): Partial<Booking>;
}
