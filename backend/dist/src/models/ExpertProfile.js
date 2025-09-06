"use strict";
/**
 * Expert Near - Premium Expert Profile Model
 * Comprehensive expert management matching the premium frontend design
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
exports.ExpertProfile = exports.ResponseTimeLevel = exports.VerificationLevel = exports.ExpertStatus = void 0;
const typeorm_1 = require("typeorm");
const class_validator_1 = require("class-validator");
const User_1 = require("./User");
const Service_1 = require("./Service");
const ServiceCategory_1 = require("./ServiceCategory");
const Booking_1 = require("./Booking");
var ExpertStatus;
(function (ExpertStatus) {
    ExpertStatus["PENDING_VERIFICATION"] = "pending_verification";
    ExpertStatus["VERIFIED"] = "verified";
    ExpertStatus["PREMIUM"] = "premium";
    ExpertStatus["SUSPENDED"] = "suspended";
    ExpertStatus["INACTIVE"] = "inactive";
})(ExpertStatus || (exports.ExpertStatus = ExpertStatus = {}));
var VerificationLevel;
(function (VerificationLevel) {
    VerificationLevel["BASIC"] = "basic";
    VerificationLevel["STANDARD"] = "standard";
    VerificationLevel["PREMIUM"] = "premium";
    VerificationLevel["ELITE"] = "elite";
})(VerificationLevel || (exports.VerificationLevel = VerificationLevel = {}));
var ResponseTimeLevel;
(function (ResponseTimeLevel) {
    ResponseTimeLevel["INSTANT"] = "instant";
    ResponseTimeLevel["FAST"] = "fast";
    ResponseTimeLevel["MODERATE"] = "moderate";
    ResponseTimeLevel["STANDARD"] = "standard"; // < 24 hours
})(ResponseTimeLevel || (exports.ResponseTimeLevel = ResponseTimeLevel = {}));
let ExpertProfile = class ExpertProfile {
    id;
    // === USER RELATIONSHIP ===
    user_id;
    user;
    // === PROFESSIONAL INFORMATION ===
    business_name;
    professional_summary;
    title; // "Senior Plumber", "Master Electrician"
    years_experience;
    // === SPECIALIZATION & CATEGORIES ===
    category_specializations; // ServiceCategory IDs
    categories;
    skills; // ["Plumbing", "Leak Detection", "Pipe Installation"]
    certifications; // ["Licensed Plumber", "Gas Safe Certified"]
    languages; // ["English", "Spanish", "French"]
    // === VERIFICATION & STATUS ===
    status;
    verification_level;
    identity_verified;
    background_check_verified;
    credentials_verified;
    insurance_verified;
    verification_completed_at;
    // === SERVICE AREA & AVAILABILITY ===
    service_location; // PostGIS point (longitude, latitude)
    service_address;
    service_city;
    service_state;
    service_postal_code;
    service_radius_km;
    availability_schedule;
    is_available;
    last_online_at;
    // === PRICING & BUSINESS ===
    hourly_rate;
    minimum_charge;
    call_out_fee;
    offers_free_quotes;
    offers_emergency_service;
    emergency_rate_multiplier; // 1.5 = 150% of normal rate
    // === PERFORMANCE METRICS ===
    average_rating;
    total_reviews;
    total_bookings;
    completed_bookings;
    completion_rate; // Percentage
    response_time_level;
    average_response_time_minutes;
    // === FINANCIAL INFORMATION ===
    total_earnings;
    monthly_earnings;
    commission_rate; // Platform commission percentage
    // === PREMIUM FEATURES ===
    is_premium_expert;
    is_featured;
    is_top_rated;
    is_elite;
    premium_badge_level; // 0 = none, 1 = bronze, 2 = silver, 3 = gold, 4 = platinum
    // === MEDIA & PORTFOLIO ===
    portfolio_images; // URLs to portfolio images
    portfolio_video_url;
    before_after_images; // Before/after work images
    certification_documents; // URLs to certification documents
    // === BUSINESS CONFIGURATION ===
    business_settings;
    // === SEO & MARKETING ===
    seo_title;
    seo_description;
    marketing_keywords;
    // === TIMESTAMPS ===
    created_at;
    updated_at;
    deleted_at;
    // === RELATIONSHIPS ===
    services;
    bookings;
    // === COMPUTED PROPERTIES ===
    get display_rate() {
        if (this.hourly_rate) {
            return `$${this.hourly_rate}/hour`;
        }
        if (this.minimum_charge) {
            return `From $${this.minimum_charge}`;
        }
        return 'Contact for pricing';
    }
    get verification_badge() {
        switch (this.verification_level) {
            case VerificationLevel.ELITE:
                return 'ELITE VERIFIED';
            case VerificationLevel.PREMIUM:
                return 'PREMIUM VERIFIED';
            case VerificationLevel.STANDARD:
                return 'VERIFIED';
            case VerificationLevel.BASIC:
                return 'BASIC VERIFIED';
            default:
                return null;
        }
    }
    get premium_badge() {
        if (this.is_elite)
            return 'ELITE';
        if (this.is_top_rated)
            return 'TOP RATED';
        if (this.is_premium_expert)
            return 'PREMIUM';
        if (this.is_featured)
            return 'FEATURED';
        return null;
    }
    get response_time_display() {
        switch (this.response_time_level) {
            case ResponseTimeLevel.INSTANT:
                return 'Responds instantly';
            case ResponseTimeLevel.FAST:
                return 'Responds quickly';
            case ResponseTimeLevel.MODERATE:
                return 'Responds within hours';
            case ResponseTimeLevel.STANDARD:
                return 'Responds within a day';
            default:
                return 'Response time varies';
        }
    }
    get completion_rate_display() {
        return `${this.completion_rate.toFixed(1)}%`;
    }
    get experience_display() {
        if (!this.years_experience)
            return 'New to platform';
        if (this.years_experience === 1)
            return '1 year experience';
        return `${this.years_experience} years experience`;
    }
    // === METHODS ===
    /**
     * Update expert metrics from aggregated data
     */
    updateMetrics(stats) {
        if (stats.average_rating !== undefined) {
            this.average_rating = Math.round(stats.average_rating * 100) / 100;
        }
        if (stats.total_reviews !== undefined) {
            this.total_reviews = stats.total_reviews;
        }
        if (stats.total_bookings !== undefined) {
            this.total_bookings = stats.total_bookings;
        }
        if (stats.completed_bookings !== undefined) {
            this.completed_bookings = stats.completed_bookings;
            // Update completion rate
            this.completion_rate = this.total_bookings > 0
                ? (this.completed_bookings / this.total_bookings) * 100
                : 0;
        }
        if (stats.total_earnings !== undefined) {
            this.total_earnings = stats.total_earnings;
        }
        if (stats.monthly_earnings !== undefined) {
            this.monthly_earnings = stats.monthly_earnings;
        }
        if (stats.average_response_time_minutes !== undefined) {
            this.average_response_time_minutes = stats.average_response_time_minutes;
            this.updateResponseTimeLevel();
        }
    }
    /**
     * Update response time level based on average response time
     */
    updateResponseTimeLevel() {
        if (this.average_response_time_minutes <= 5) {
            this.response_time_level = ResponseTimeLevel.INSTANT;
        }
        else if (this.average_response_time_minutes <= 30) {
            this.response_time_level = ResponseTimeLevel.FAST;
        }
        else if (this.average_response_time_minutes <= 120) {
            this.response_time_level = ResponseTimeLevel.MODERATE;
        }
        else {
            this.response_time_level = ResponseTimeLevel.STANDARD;
        }
    }
    /**
     * Check if expert is within service radius of location
     */
    isWithinServiceArea(latitude, longitude) {
        // This would typically use PostGIS functions in a real query
        // For now, return true - actual implementation would be in service layer
        return true;
    }
    /**
     * Check if expert is available for booking
     */
    canAcceptBooking() {
        return (this.is_available &&
            this.status === ExpertStatus.VERIFIED &&
            !this.user?.deleted_at &&
            this.user?.is_active);
    }
    /**
     * Get frontend-compatible expert card data
     */
    toFrontendCard() {
        return {
            id: this.id,
            user_id: this.user_id,
            name: this.user?.full_name || 'Expert',
            title: this.title,
            business_name: this.business_name,
            avatar: this.user?.avatar_url,
            rating: this.average_rating,
            total_reviews: this.total_reviews,
            price: this.display_rate,
            response_time: this.response_time_display,
            experience: this.experience_display,
            completion_rate: this.completion_rate_display,
            verification_badge: this.verification_badge,
            premium_badge: this.premium_badge,
            skills: this.skills.slice(0, 5), // Top 5 skills
            location: this.service_city && this.service_state
                ? `${this.service_city}, ${this.service_state}`
                : 'Location not specified',
            is_available: this.is_available,
            offers_emergency: this.offers_emergency_service,
            offers_free_quotes: this.offers_free_quotes,
            portfolio_images: this.portfolio_images.slice(0, 3), // First 3 images
            is_premium: this.is_premium_expert,
            is_featured: this.is_featured,
            is_top_rated: this.is_top_rated
        };
    }
    /**
     * Convert to JSON (exclude sensitive fields)
     */
    toJSON() {
        const { deleted_at, business_settings, ...publicData } = this;
        return {
            ...publicData,
            display_rate: this.display_rate,
            verification_badge: this.verification_badge,
            premium_badge: this.premium_badge,
            response_time_display: this.response_time_display,
            completion_rate_display: this.completion_rate_display,
            experience_display: this.experience_display
        };
    }
};
exports.ExpertProfile = ExpertProfile;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], ExpertProfile.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'integer', unique: true }),
    __metadata("design:type", Number)
], ExpertProfile.prototype, "user_id", void 0);
__decorate([
    (0, typeorm_1.OneToOne)(() => User_1.User, (user) => user.expert_profile),
    (0, typeorm_1.JoinColumn)({ name: 'user_id' }),
    __metadata("design:type", User_1.User)
], ExpertProfile.prototype, "user", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 200, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], ExpertProfile.prototype, "business_name", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], ExpertProfile.prototype, "professional_summary", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 100, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], ExpertProfile.prototype, "title", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'integer', nullable: true }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.Min)(0, { message: 'Years of experience must be positive' }),
    __metadata("design:type", Number)
], ExpertProfile.prototype, "years_experience", void 0);
__decorate([
    (0, typeorm_1.Column)('integer', { array: true, default: '{}' }),
    __metadata("design:type", Array)
], ExpertProfile.prototype, "category_specializations", void 0);
__decorate([
    (0, typeorm_1.ManyToMany)(() => ServiceCategory_1.ServiceCategory, { cascade: false }),
    (0, typeorm_1.JoinTable)({
        name: 'expert_categories',
        joinColumn: { name: 'expert_id', referencedColumnName: 'id' },
        inverseJoinColumn: { name: 'category_id', referencedColumnName: 'id' }
    }),
    __metadata("design:type", Array)
], ExpertProfile.prototype, "categories", void 0);
__decorate([
    (0, typeorm_1.Column)('text', { array: true, default: '{}' }),
    __metadata("design:type", Array)
], ExpertProfile.prototype, "skills", void 0);
__decorate([
    (0, typeorm_1.Column)('text', { array: true, default: '{}' }),
    __metadata("design:type", Array)
], ExpertProfile.prototype, "certifications", void 0);
__decorate([
    (0, typeorm_1.Column)('text', { array: true, default: '{}' }),
    __metadata("design:type", Array)
], ExpertProfile.prototype, "languages", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: ExpertStatus,
        default: ExpertStatus.PENDING_VERIFICATION
    }),
    (0, class_validator_1.IsEnum)(ExpertStatus, { message: 'Invalid expert status' }),
    __metadata("design:type", String)
], ExpertProfile.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: VerificationLevel,
        default: VerificationLevel.BASIC
    }),
    (0, class_validator_1.IsEnum)(VerificationLevel, { message: 'Invalid verification level' }),
    __metadata("design:type", String)
], ExpertProfile.prototype, "verification_level", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], ExpertProfile.prototype, "identity_verified", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], ExpertProfile.prototype, "background_check_verified", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], ExpertProfile.prototype, "credentials_verified", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], ExpertProfile.prototype, "insurance_verified", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], ExpertProfile.prototype, "verification_completed_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'point', nullable: true }),
    (0, typeorm_1.Index)({ spatial: true }),
    __metadata("design:type", String)
], ExpertProfile.prototype, "service_location", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 500, nullable: true }),
    __metadata("design:type", String)
], ExpertProfile.prototype, "service_address", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 100, nullable: true }),
    __metadata("design:type", String)
], ExpertProfile.prototype, "service_city", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 100, nullable: true }),
    __metadata("design:type", String)
], ExpertProfile.prototype, "service_state", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 20, nullable: true }),
    __metadata("design:type", String)
], ExpertProfile.prototype, "service_postal_code", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'integer', default: 25 }),
    (0, class_validator_1.Min)(1, { message: 'Service radius must be at least 1 km' }),
    (0, class_validator_1.Max)(200, { message: 'Service radius cannot exceed 200 km' }),
    __metadata("design:type", Number)
], ExpertProfile.prototype, "service_radius_km", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Object)
], ExpertProfile.prototype, "availability_schedule", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: true }),
    __metadata("design:type", Boolean)
], ExpertProfile.prototype, "is_available", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], ExpertProfile.prototype, "last_online_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 10, scale: 2, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)({ maxDecimalPlaces: 2 }, { message: 'Invalid hourly rate' }),
    (0, class_validator_1.Min)(0, { message: 'Hourly rate must be positive' }),
    __metadata("design:type", Number)
], ExpertProfile.prototype, "hourly_rate", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 10, scale: 2, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)({ maxDecimalPlaces: 2 }, { message: 'Invalid minimum charge' }),
    (0, class_validator_1.Min)(0, { message: 'Minimum charge must be positive' }),
    __metadata("design:type", Number)
], ExpertProfile.prototype, "minimum_charge", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 10, scale: 2, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)({ maxDecimalPlaces: 2 }, { message: 'Invalid call out fee' }),
    (0, class_validator_1.Min)(0, { message: 'Call out fee must be positive' }),
    __metadata("design:type", Number)
], ExpertProfile.prototype, "call_out_fee", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], ExpertProfile.prototype, "offers_free_quotes", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], ExpertProfile.prototype, "offers_emergency_service", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 5, scale: 2, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.Min)(0, { message: 'Emergency rate multiplier must be positive' }),
    __metadata("design:type", Number)
], ExpertProfile.prototype, "emergency_rate_multiplier", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 3, scale: 2, default: 0 }),
    (0, class_validator_1.Min)(0, { message: 'Average rating must be positive' }),
    (0, class_validator_1.Max)(5, { message: 'Average rating cannot exceed 5' }),
    __metadata("design:type", Number)
], ExpertProfile.prototype, "average_rating", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'integer', default: 0 }),
    (0, class_validator_1.Min)(0, { message: 'Total reviews must be positive' }),
    __metadata("design:type", Number)
], ExpertProfile.prototype, "total_reviews", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'integer', default: 0 }),
    (0, class_validator_1.Min)(0, { message: 'Total bookings must be positive' }),
    __metadata("design:type", Number)
], ExpertProfile.prototype, "total_bookings", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'integer', default: 0 }),
    (0, class_validator_1.Min)(0, { message: 'Completed bookings must be positive' }),
    __metadata("design:type", Number)
], ExpertProfile.prototype, "completed_bookings", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 5, scale: 2, default: 0 }),
    (0, class_validator_1.Min)(0, { message: 'Completion rate must be positive' }),
    (0, class_validator_1.Max)(100, { message: 'Completion rate cannot exceed 100%' }),
    __metadata("design:type", Number)
], ExpertProfile.prototype, "completion_rate", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: ResponseTimeLevel,
        default: ResponseTimeLevel.STANDARD
    }),
    (0, class_validator_1.IsEnum)(ResponseTimeLevel, { message: 'Invalid response time level' }),
    __metadata("design:type", String)
], ExpertProfile.prototype, "response_time_level", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'integer', default: 0 }) // in minutes
    ,
    (0, class_validator_1.Min)(0, { message: 'Average response time must be positive' }),
    __metadata("design:type", Number)
], ExpertProfile.prototype, "average_response_time_minutes", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 12, scale: 2, default: 0 }),
    (0, class_validator_1.Min)(0, { message: 'Total earnings must be positive' }),
    __metadata("design:type", Number)
], ExpertProfile.prototype, "total_earnings", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 12, scale: 2, default: 0 }),
    (0, class_validator_1.Min)(0, { message: 'Monthly earnings must be positive' }),
    __metadata("design:type", Number)
], ExpertProfile.prototype, "monthly_earnings", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 5, scale: 2, default: 5.0 }),
    (0, class_validator_1.Min)(0, { message: 'Commission rate must be positive' }),
    (0, class_validator_1.Max)(100, { message: 'Commission rate cannot exceed 100%' }),
    __metadata("design:type", Number)
], ExpertProfile.prototype, "commission_rate", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], ExpertProfile.prototype, "is_premium_expert", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], ExpertProfile.prototype, "is_featured", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], ExpertProfile.prototype, "is_top_rated", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], ExpertProfile.prototype, "is_elite", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'integer', default: 0 }),
    __metadata("design:type", Number)
], ExpertProfile.prototype, "premium_badge_level", void 0);
__decorate([
    (0, typeorm_1.Column)('text', { array: true, default: '{}' }),
    __metadata("design:type", Array)
], ExpertProfile.prototype, "portfolio_images", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 500, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUrl)({}, { message: 'Invalid portfolio video URL' }),
    __metadata("design:type", String)
], ExpertProfile.prototype, "portfolio_video_url", void 0);
__decorate([
    (0, typeorm_1.Column)('text', { array: true, default: '{}' }),
    __metadata("design:type", Array)
], ExpertProfile.prototype, "before_after_images", void 0);
__decorate([
    (0, typeorm_1.Column)('text', { array: true, default: '{}' }),
    __metadata("design:type", Array)
], ExpertProfile.prototype, "certification_documents", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Object)
], ExpertProfile.prototype, "business_settings", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 200, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], ExpertProfile.prototype, "seo_title", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], ExpertProfile.prototype, "seo_description", void 0);
__decorate([
    (0, typeorm_1.Column)('text', { array: true, default: '{}' }),
    __metadata("design:type", Array)
], ExpertProfile.prototype, "marketing_keywords", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], ExpertProfile.prototype, "created_at", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)(),
    __metadata("design:type", Date)
], ExpertProfile.prototype, "updated_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], ExpertProfile.prototype, "deleted_at", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => Service_1.Service, (service) => service.expert),
    __metadata("design:type", Array)
], ExpertProfile.prototype, "services", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => Booking_1.Booking, (booking) => booking.expert),
    __metadata("design:type", Array)
], ExpertProfile.prototype, "bookings", void 0);
exports.ExpertProfile = ExpertProfile = __decorate([
    (0, typeorm_1.Entity)('expert_profiles'),
    (0, typeorm_1.Index)(['user_id'], { unique: true }),
    (0, typeorm_1.Index)(['status', 'verification_level']),
    (0, typeorm_1.Index)(['category_specializations']),
    (0, typeorm_1.Index)(['service_radius_km']),
    (0, typeorm_1.Index)(['average_rating'])
], ExpertProfile);
//# sourceMappingURL=ExpertProfile.js.map