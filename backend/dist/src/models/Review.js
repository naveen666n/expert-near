"use strict";
/**
 * Expert Near - Premium Review Model
 * Comprehensive review and rating system for quality assurance
 */
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Review = exports.ReviewStatus = exports.ReviewType = void 0;
const typeorm_1 = require("typeorm");
const class_validator_1 = require("class-validator");
const User_1 = require("./User");
const Service_1 = require("./Service");
const Booking_1 = require("./Booking");
var ReviewType;
(function (ReviewType) {
    ReviewType["SERVICE_REVIEW"] = "service_review";
    ReviewType["EXPERT_REVIEW"] = "expert_review";
    ReviewType["PLATFORM_REVIEW"] = "platform_review";
})(ReviewType || (exports.ReviewType = ReviewType = {}));
var ReviewStatus;
(function (ReviewStatus) {
    ReviewStatus["PENDING"] = "pending";
    ReviewStatus["APPROVED"] = "approved";
    ReviewStatus["REJECTED"] = "rejected";
    ReviewStatus["FLAGGED"] = "flagged";
})(ReviewStatus || (exports.ReviewStatus = ReviewStatus = {}));
let Review = class Review {
    id;
    // === RELATIONSHIPS ===
    reviewer_id; // Customer who wrote the review
    reviewer;
    expert_id; // Expert being reviewed
    expert;
    service_id;
    service;
    booking_id;
    booking;
    // === REVIEW DETAILS ===
    review_type;
    status;
    // === RATINGS (1-5 scale) ===
    overall_rating;
    quality_rating; // Quality of work
    communication_rating; // Communication skills
    punctuality_rating; // On-time arrival
    professionalism_rating; // Professional behavior
    value_rating; // Value for money
    // === REVIEW CONTENT ===
    title;
    comment;
    pros; // What the customer liked
    cons; // What could be improved
    tags; // Review tags for categorization
    // === MEDIA ===
    photos; // Review photos (before/after)
    video_url;
    // === RECOMMENDATIONS ===
    would_recommend;
    would_book_again;
    recommendation_reason;
    // === VERIFICATION ===
    is_verified_booking; // Review from actual booking
    is_verified_customer; // Verified customer identity
    verified_at;
    // === RESPONSES ===
    expert_response; // Expert's response to the review
    expert_response_at;
    platform_response; // Platform's response if needed
    platform_response_at;
    // === HELPFULNESS ===
    helpful_count; // How many found this review helpful
    not_helpful_count;
    report_count; // How many times this review was reported
    // === MODERATION ===
    is_featured; // Featured review
    is_flagged; // Flagged for review
    moderation_notes;
    moderated_by_user_id;
    moderated_at;
    // === ANALYTICS ===
    review_analytics;
    // === TIMESTAMPS ===
    created_at;
    updated_at;
    published_at;
    deleted_at;
    // === COMPUTED PROPERTIES ===
    get rating_breakdown() {
        return {
            overall: this.overall_rating,
            quality: this.quality_rating || 0,
            communication: this.communication_rating || 0,
            punctuality: this.punctuality_rating || 0,
            professionalism: this.professionalism_rating || 0,
            value: this.value_rating || 0
        };
    }
    get average_category_rating() {
        const ratings = [
            this.quality_rating,
            this.communication_rating,
            this.punctuality_rating,
            this.professionalism_rating,
            this.value_rating
        ].filter(rating => rating !== null && rating !== undefined);
        if (ratings.length === 0)
            return this.overall_rating;
        const sum = ratings.reduce((acc, rating) => acc + rating, 0);
        return Math.round((sum / ratings.length) * 100) / 100;
    }
    get helpfulness_ratio() {
        const total = this.helpful_count + this.not_helpful_count;
        return total > 0 ? this.helpful_count / total : 0;
    }
    get is_positive() {
        return this.overall_rating >= 4;
    }
    get is_negative() {
        return this.overall_rating <= 2;
    }
    get rating_stars() {
        const fullStars = Math.floor(this.overall_rating);
        const hasHalfStar = this.overall_rating % 1 >= 0.5;
        const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
        return '★'.repeat(fullStars) +
            (hasHalfStar ? '☆' : '') +
            '☆'.repeat(emptyStars);
    }
    get time_since_booking() {
        if (!this.booking?.completed_at)
            return 'Unknown';
        const hours = Math.round((this.created_at.getTime() - this.booking.completed_at.getTime()) / (1000 * 60 * 60));
        if (hours < 24)
            return `${hours} hour${hours === 1 ? '' : 's'} after completion`;
        const days = Math.floor(hours / 24);
        return `${days} day${days === 1 ? '' : 's'} after completion`;
    }
    get is_recent() {
        const monthsAgo = (Date.now() - this.created_at.getTime()) / (1000 * 60 * 60 * 24 * 30);
        return monthsAgo <= 6; // Recent if within 6 months
    }
    // === METHODS ===
    /**
     * Calculate overall rating from category ratings
     */
    calculateOverallRating() {
        const categoryRatings = [
            this.quality_rating,
            this.communication_rating,
            this.punctuality_rating,
            this.professionalism_rating,
            this.value_rating
        ].filter(rating => rating !== null && rating !== undefined);
        if (categoryRatings.length > 0) {
            const sum = categoryRatings.reduce((acc, rating) => acc + rating, 0);
            this.overall_rating = Math.round((sum / categoryRatings.length) * 100) / 100;
        }
    }
    /**
     * Mark review as helpful
     */
    markHelpful() {
        this.helpful_count += 1;
    }
    /**
     * Mark review as not helpful
     */
    markNotHelpful() {
        this.not_helpful_count += 1;
    }
    /**
     * Report review for moderation
     */
    reportReview() {
        this.report_count += 1;
        if (this.report_count >= 3) {
            this.is_flagged = true;
            this.status = ReviewStatus.FLAGGED;
        }
    }
    /**
     * Add expert response
     */
    addExpertResponse(response) {
        this.expert_response = response;
        this.expert_response_at = new Date();
    }
    /**
     * Approve review for publication
     */
    approve() {
        this.status = ReviewStatus.APPROVED;
        this.published_at = new Date();
        this.is_flagged = false;
    }
    /**
     * Reject review
     */
    reject(reason) {
        this.status = ReviewStatus.REJECTED;
        if (reason) {
            this.moderation_notes = reason;
        }
    }
    /**
     * Get sentiment label
     */
    getSentimentLabel() {
        if (!this.review_analytics?.sentiment_score)
            return 'Neutral';
        const score = this.review_analytics.sentiment_score;
        if (score > 0.3)
            return 'Positive';
        if (score < -0.3)
            return 'Negative';
        return 'Neutral';
    }
    /**
     * Get frontend-compatible review card data
     */
    toFrontendCard() {
        return {
            id: this.id,
            title: this.title,
            comment: this.comment,
            overall_rating: this.overall_rating,
            rating_breakdown: this.rating_breakdown,
            rating_stars: this.rating_stars,
            reviewer: {
                name: this.reviewer?.first_name || 'Anonymous',
                avatar: this.reviewer?.avatar_url,
                location: this.reviewer?.city && this.reviewer?.state
                    ? `${this.reviewer.city}, ${this.reviewer.state}`
                    : 'Location not specified'
            },
            service: {
                id: this.service?.id,
                title: this.service?.title
            },
            photos: this.photos.slice(0, 3),
            pros: this.pros,
            cons: this.cons,
            would_recommend: this.would_recommend,
            would_book_again: this.would_book_again,
            helpful_count: this.helpful_count,
            helpfulness_ratio: this.helpfulness_ratio,
            is_verified: this.is_verified_booking,
            is_recent: this.is_recent,
            time_since_booking: this.time_since_booking,
            expert_response: this.expert_response,
            expert_response_at: this.expert_response_at,
            created_at: this.created_at,
            sentiment: this.getSentimentLabel()
        };
    }
    /**
     * Convert to JSON (exclude sensitive fields)
     */
    toJSON() {
        const { deleted_at, moderation_notes, review_analytics, ...publicData } = this;
        return {
            ...publicData,
            rating_breakdown: this.rating_breakdown,
            average_category_rating: this.average_category_rating,
            helpfulness_ratio: this.helpfulness_ratio,
            rating_stars: this.rating_stars,
            time_since_booking: this.time_since_booking,
            is_recent: this.is_recent,
            sentiment: this.getSentimentLabel()
        };
    }
};
exports.Review = Review;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], Review.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'integer' }),
    __metadata("design:type", Number)
], Review.prototype, "reviewer_id", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => User_1.User, (user) => user.reviews_given),
    (0, typeorm_1.JoinColumn)({ name: 'reviewer_id' }),
    __metadata("design:type", User_1.User)
], Review.prototype, "reviewer", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'integer' }),
    __metadata("design:type", Number)
], Review.prototype, "expert_id", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => User_1.User, (user) => user.reviews_received),
    (0, typeorm_1.JoinColumn)({ name: 'expert_id' }),
    __metadata("design:type", User_1.User)
], Review.prototype, "expert", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'integer' }),
    __metadata("design:type", Number)
], Review.prototype, "service_id", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => Service_1.Service, (service) => service.reviews),
    (0, typeorm_1.JoinColumn)({ name: 'service_id' }),
    __metadata("design:type", Service_1.Service)
], Review.prototype, "service", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'integer', unique: true }),
    __metadata("design:type", Number)
], Review.prototype, "booking_id", void 0);
__decorate([
    (0, typeorm_1.OneToOne)(() => Booking_1.Booking, (booking) => booking.review),
    (0, typeorm_1.JoinColumn)({ name: 'booking_id' }),
    __metadata("design:type", Booking_1.Booking)
], Review.prototype, "booking", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: ReviewType,
        default: ReviewType.SERVICE_REVIEW
    }),
    (0, class_validator_1.IsEnum)(ReviewType, { message: 'Invalid review type' }),
    __metadata("design:type", String)
], Review.prototype, "review_type", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: ReviewStatus,
        default: ReviewStatus.PENDING
    }),
    (0, class_validator_1.IsEnum)(ReviewStatus, { message: 'Invalid review status' }),
    __metadata("design:type", String)
], Review.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 3, scale: 2 }),
    (0, class_validator_1.IsNumber)({ maxDecimalPlaces: 2 }, { message: 'Invalid overall rating' }),
    (0, class_validator_1.Min)(1, { message: 'Overall rating must be at least 1' }),
    (0, class_validator_1.Max)(5, { message: 'Overall rating cannot exceed 5' }),
    __metadata("design:type", Number)
], Review.prototype, "overall_rating", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 3, scale: 2, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)({ maxDecimalPlaces: 2 }, { message: 'Invalid quality rating' }),
    (0, class_validator_1.Min)(1, { message: 'Quality rating must be at least 1' }),
    (0, class_validator_1.Max)(5, { message: 'Quality rating cannot exceed 5' }),
    __metadata("design:type", Number)
], Review.prototype, "quality_rating", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 3, scale: 2, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)({ maxDecimalPlaces: 2 }, { message: 'Invalid communication rating' }),
    (0, class_validator_1.Min)(1, { message: 'Communication rating must be at least 1' }),
    (0, class_validator_1.Max)(5, { message: 'Communication rating cannot exceed 5' }),
    __metadata("design:type", Number)
], Review.prototype, "communication_rating", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 3, scale: 2, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)({ maxDecimalPlaces: 2 }, { message: 'Invalid punctuality rating' }),
    (0, class_validator_1.Min)(1, { message: 'Punctuality rating must be at least 1' }),
    (0, class_validator_1.Max)(5, { message: 'Punctuality rating cannot exceed 5' }),
    __metadata("design:type", Number)
], Review.prototype, "punctuality_rating", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 3, scale: 2, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)({ maxDecimalPlaces: 2 }, { message: 'Invalid professionalism rating' }),
    (0, class_validator_1.Min)(1, { message: 'Professionalism rating must be at least 1' }),
    (0, class_validator_1.Max)(5, { message: 'Professionalism rating cannot exceed 5' }),
    __metadata("design:type", Number)
], Review.prototype, "professionalism_rating", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 3, scale: 2, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)({ maxDecimalPlaces: 2 }, { message: 'Invalid value rating' }),
    (0, class_validator_1.Min)(1, { message: 'Value rating must be at least 1' }),
    (0, class_validator_1.Max)(5, { message: 'Value rating cannot exceed 5' }),
    __metadata("design:type", Number)
], Review.prototype, "value_rating", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 200, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.Length)(5, 200, { message: 'Review title must be between 5 and 200 characters' }),
    __metadata("design:type", String)
], Review.prototype, "title", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text' }),
    (0, class_validator_1.Length)(10, 2000, { message: 'Review comment must be between 10 and 2000 characters' }),
    __metadata("design:type", String)
], Review.prototype, "comment", void 0);
__decorate([
    (0, typeorm_1.Column)('text', { array: true, default: '{}' }),
    __metadata("design:type", Array)
], Review.prototype, "pros", void 0);
__decorate([
    (0, typeorm_1.Column)('text', { array: true, default: '{}' }),
    __metadata("design:type", Array)
], Review.prototype, "cons", void 0);
__decorate([
    (0, typeorm_1.Column)('text', { array: true, default: '{}' }),
    __metadata("design:type", Array)
], Review.prototype, "tags", void 0);
__decorate([
    (0, typeorm_1.Column)('text', { array: true, default: '{}' }),
    __metadata("design:type", Array)
], Review.prototype, "photos", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 500, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], Review.prototype, "video_url", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: true }),
    __metadata("design:type", Boolean)
], Review.prototype, "would_recommend", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], Review.prototype, "would_book_again", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 500, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], Review.prototype, "recommendation_reason", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: true }),
    __metadata("design:type", Boolean)
], Review.prototype, "is_verified_booking", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], Review.prototype, "is_verified_customer", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], Review.prototype, "verified_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], Review.prototype, "expert_response", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], Review.prototype, "expert_response_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], Review.prototype, "platform_response", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], Review.prototype, "platform_response_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'integer', default: 0 }),
    (0, class_validator_1.Min)(0, { message: 'Helpful count must be positive' }),
    __metadata("design:type", Number)
], Review.prototype, "helpful_count", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'integer', default: 0 }),
    (0, class_validator_1.Min)(0, { message: 'Not helpful count must be positive' }),
    __metadata("design:type", Number)
], Review.prototype, "not_helpful_count", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'integer', default: 0 }),
    (0, class_validator_1.Min)(0, { message: 'Report count must be positive' }),
    __metadata("design:type", Number)
], Review.prototype, "report_count", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], Review.prototype, "is_featured", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], Review.prototype, "is_flagged", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], Review.prototype, "moderation_notes", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'integer', nullable: true }),
    __metadata("design:type", Number)
], Review.prototype, "moderated_by_user_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], Review.prototype, "moderated_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Object)
], Review.prototype, "review_analytics", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], Review.prototype, "created_at", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)(),
    __metadata("design:type", Date)
], Review.prototype, "updated_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], Review.prototype, "published_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], Review.prototype, "deleted_at", void 0);
exports.Review = Review = __decorate([
    (0, typeorm_1.Entity)('reviews'),
    (0, typeorm_1.Index)(['reviewer_id']),
    (0, typeorm_1.Index)(['expert_id']),
    (0, typeorm_1.Index)(['service_id']),
    (0, typeorm_1.Index)(['booking_id'], { unique: true }),
    (0, typeorm_1.Index)(['overall_rating']),
    (0, typeorm_1.Index)(['status']),
    (0, typeorm_1.Index)(['review_type']),
    (0, typeorm_1.Index)(['created_at'])
], Review);
//# sourceMappingURL=Review.js.map