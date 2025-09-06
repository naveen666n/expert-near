/**
 * Expert Near - Premium Review Model
 * Comprehensive review and rating system for quality assurance
 */
import { User } from './User';
import { Service } from './Service';
import { Booking } from './Booking';
export declare enum ReviewType {
    SERVICE_REVIEW = "service_review",
    EXPERT_REVIEW = "expert_review",
    PLATFORM_REVIEW = "platform_review"
}
export declare enum ReviewStatus {
    PENDING = "pending",
    APPROVED = "approved",
    REJECTED = "rejected",
    FLAGGED = "flagged"
}
export declare class Review {
    id: number;
    reviewer_id: number;
    reviewer: User;
    expert_id: number;
    expert: User;
    service_id: number;
    service: Service;
    booking_id: number;
    booking: Booking;
    review_type: ReviewType;
    status: ReviewStatus;
    overall_rating: number;
    quality_rating?: number;
    communication_rating?: number;
    punctuality_rating?: number;
    professionalism_rating?: number;
    value_rating?: number;
    title?: string;
    comment: string;
    pros: string[];
    cons: string[];
    tags: string[];
    photos: string[];
    video_url?: string;
    would_recommend: boolean;
    would_book_again: boolean;
    recommendation_reason?: string;
    is_verified_booking: boolean;
    is_verified_customer: boolean;
    verified_at?: Date;
    expert_response?: string;
    expert_response_at?: Date;
    platform_response?: string;
    platform_response_at?: Date;
    helpful_count: number;
    not_helpful_count: number;
    report_count: number;
    is_featured: boolean;
    is_flagged: boolean;
    moderation_notes?: string;
    moderated_by_user_id?: number;
    moderated_at?: Date;
    review_analytics?: {
        time_to_submit_hours?: number;
        word_count?: number;
        sentiment_score?: number;
        topics?: string[];
        language?: string;
        device_type?: string;
        views?: number;
        clicks?: number;
        shares?: number;
    };
    created_at: Date;
    updated_at: Date;
    published_at?: Date;
    deleted_at?: Date;
    get rating_breakdown(): Record<string, number>;
    get average_category_rating(): number;
    get helpfulness_ratio(): number;
    get is_positive(): boolean;
    get is_negative(): boolean;
    get rating_stars(): string;
    get time_since_booking(): string;
    get is_recent(): boolean;
    /**
     * Calculate overall rating from category ratings
     */
    calculateOverallRating(): void;
    /**
     * Mark review as helpful
     */
    markHelpful(): void;
    /**
     * Mark review as not helpful
     */
    markNotHelpful(): void;
    /**
     * Report review for moderation
     */
    reportReview(): void;
    /**
     * Add expert response
     */
    addExpertResponse(response: string): void;
    /**
     * Approve review for publication
     */
    approve(): void;
    /**
     * Reject review
     */
    reject(reason?: string): void;
    /**
     * Get sentiment label
     */
    getSentimentLabel(): string;
    /**
     * Get frontend-compatible review card data
     */
    toFrontendCard(): any;
    /**
     * Convert to JSON (exclude sensitive fields)
     */
    toJSON(): Partial<Review>;
}
