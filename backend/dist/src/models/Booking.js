"use strict";
/**
 * Expert Near - Premium Booking Model
 * Comprehensive booking management system matching frontend workflow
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
exports.Booking = exports.PaymentStatus = exports.CancellationReason = exports.BookingType = exports.BookingStatus = void 0;
const typeorm_1 = require("typeorm");
const class_validator_1 = require("class-validator");
const User_1 = require("./User");
const Service_1 = require("./Service");
const Payment_1 = require("./Payment");
const Review_1 = require("./Review");
var BookingStatus;
(function (BookingStatus) {
    BookingStatus["PENDING"] = "pending";
    BookingStatus["CONFIRMED"] = "confirmed";
    BookingStatus["IN_PROGRESS"] = "in_progress";
    BookingStatus["COMPLETED"] = "completed";
    BookingStatus["CANCELLED"] = "cancelled";
    BookingStatus["NO_SHOW"] = "no_show";
    BookingStatus["DISPUTED"] = "disputed";
})(BookingStatus || (exports.BookingStatus = BookingStatus = {}));
var BookingType;
(function (BookingType) {
    BookingType["INSTANT"] = "instant";
    BookingType["SCHEDULED"] = "scheduled";
    BookingType["CONSULTATION"] = "consultation";
    BookingType["EMERGENCY"] = "emergency";
})(BookingType || (exports.BookingType = BookingType = {}));
var CancellationReason;
(function (CancellationReason) {
    CancellationReason["CUSTOMER_REQUEST"] = "customer_request";
    CancellationReason["EXPERT_UNAVAILABLE"] = "expert_unavailable";
    CancellationReason["WEATHER"] = "weather";
    CancellationReason["EMERGENCY"] = "emergency";
    CancellationReason["NO_SHOW"] = "no_show";
    CancellationReason["TECHNICAL_ISSUE"] = "technical_issue";
    CancellationReason["OTHER"] = "other";
})(CancellationReason || (exports.CancellationReason = CancellationReason = {}));
var PaymentStatus;
(function (PaymentStatus) {
    PaymentStatus["PENDING"] = "pending";
    PaymentStatus["AUTHORIZED"] = "authorized";
    PaymentStatus["PAID"] = "paid";
    PaymentStatus["FAILED"] = "failed";
    PaymentStatus["REFUNDED"] = "refunded";
    PaymentStatus["PARTIALLY_REFUNDED"] = "partially_refunded";
})(PaymentStatus || (exports.PaymentStatus = PaymentStatus = {}));
let Booking = class Booking {
    id;
    // === RELATIONSHIPS ===
    customer_id;
    customer;
    expert_id;
    expert;
    service_id;
    service;
    // === BOOKING IDENTIFICATION ===
    booking_number; // BK-2024-001234
    external_reference; // Customer's reference number
    // === BOOKING DETAILS ===
    status;
    booking_type;
    description; // Customer's description of what they need
    special_instructions;
    // === SCHEDULING ===
    scheduled_date;
    scheduled_start_time; // "09:00:00"
    scheduled_end_time; // "12:00:00"
    estimated_duration_minutes;
    actual_start_time;
    actual_end_time;
    // === LOCATION ===
    service_location; // PostGIS point (longitude, latitude)
    service_address;
    service_city;
    service_state;
    service_postal_code;
    location_notes; // "Apartment 4B, Ring buzzer twice"
    // === PRICING ===
    quoted_price;
    final_price;
    travel_fee;
    materials_cost;
    additional_charges;
    additional_charges_description;
    // === PAYMENT INFORMATION ===
    payment_status;
    requires_deposit;
    deposit_percentage;
    deposit_amount;
    deposit_paid;
    // === MATERIALS & REQUIREMENTS ===
    required_materials; // Materials customer needs to provide
    expert_materials; // Materials expert will bring
    required_access; // "Electricity", "Water", "Parking"
    materials_purchased;
    // === COMMUNICATION ===
    customer_contact_info;
    internal_notes; // Expert's private notes
    customer_feedback; // Customer's feedback during service
    // === COMPLETION & QUALITY ===
    completion_photos; // Before/during/after photos
    work_summary; // Summary of work completed
    completed_tasks; // List of completed tasks
    follow_up_items; // Items that need follow-up
    warranty_period_days;
    warranty_expires_at;
    // === CANCELLATION ===
    cancelled_at;
    cancellation_reason;
    cancellation_notes;
    cancelled_by_user_id; // Who cancelled the booking
    cancellation_fee;
    // === RATINGS & REVIEWS ===
    customer_rating;
    expert_rating; // Expert rates the customer
    review_requested;
    review_completed;
    // === EMERGENCY & PRIORITY ===
    is_emergency;
    priority_level; // 1 = Low, 3 = Normal, 5 = Critical
    urgency_reason;
    // === NOTIFICATIONS ===
    reminder_sent_at;
    confirmation_sent_at;
    completion_notification_sent_at;
    // === ANALYTICS ===
    booking_metrics;
    // === TIMESTAMPS ===
    created_at;
    updated_at;
    confirmed_at;
    completed_at;
    deleted_at;
    // === RELATIONSHIPS ===
    payments;
    review;
    // === COMPUTED PROPERTIES ===
    get total_amount() {
        let total = this.final_price || this.quoted_price;
        if (this.travel_fee)
            total += this.travel_fee;
        if (this.materials_cost)
            total += this.materials_cost;
        if (this.additional_charges)
            total += this.additional_charges;
        return Math.round(total * 100) / 100;
    }
    get duration_display() {
        if (this.actual_start_time && this.actual_end_time) {
            const duration = Math.round((this.actual_end_time.getTime() - this.actual_start_time.getTime()) / (1000 * 60));
            return `${Math.floor(duration / 60)}h ${duration % 60}m`;
        }
        if (this.estimated_duration_minutes) {
            const hours = Math.floor(this.estimated_duration_minutes / 60);
            const minutes = this.estimated_duration_minutes % 60;
            return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
        }
        return 'Duration not specified';
    }
    get status_display() {
        switch (this.status) {
            case BookingStatus.PENDING:
                return 'Waiting for confirmation';
            case BookingStatus.CONFIRMED:
                return 'Confirmed';
            case BookingStatus.IN_PROGRESS:
                return 'In progress';
            case BookingStatus.COMPLETED:
                return 'Completed';
            case BookingStatus.CANCELLED:
                return 'Cancelled';
            case BookingStatus.NO_SHOW:
                return 'No show';
            case BookingStatus.DISPUTED:
                return 'Disputed';
            default:
                return this.status;
        }
    }
    get priority_display() {
        switch (this.priority_level) {
            case 1:
                return 'Low Priority';
            case 2:
                return 'Normal Priority';
            case 3:
                return 'Standard';
            case 4:
                return 'High Priority';
            case 5:
                return 'Critical';
            default:
                return 'Standard';
        }
    }
    get can_be_cancelled() {
        const now = new Date();
        const scheduledTime = new Date(this.scheduled_date);
        const hoursDifference = (scheduledTime.getTime() - now.getTime()) / (1000 * 60 * 60);
        return ([BookingStatus.PENDING, BookingStatus.CONFIRMED].includes(this.status) &&
            hoursDifference > 2 // Can cancel up to 2 hours before
        );
    }
    get can_be_modified() {
        const now = new Date();
        const scheduledTime = new Date(this.scheduled_date);
        const hoursDifference = (scheduledTime.getTime() - now.getTime()) / (1000 * 60 * 60);
        return ([BookingStatus.PENDING, BookingStatus.CONFIRMED].includes(this.status) &&
            hoursDifference > 24 // Can modify up to 24 hours before
        );
    }
    get is_completed() {
        return this.status === BookingStatus.COMPLETED;
    }
    get needs_review() {
        return (this.is_completed &&
            !this.review_completed &&
            this.customer_rating === null);
    }
    // === METHODS ===
    /**
     * Generate unique booking number
     */
    generateBookingNumber() {
        const year = new Date().getFullYear();
        const timestamp = Date.now().toString().slice(-6);
        this.booking_number = `BK-${year}-${timestamp}`;
    }
    /**
     * Calculate deposit amount
     */
    calculateDeposit() {
        if (!this.requires_deposit || !this.deposit_percentage) {
            return 0;
        }
        return Math.round((this.quoted_price * this.deposit_percentage / 100) * 100) / 100;
    }
    /**
     * Update booking status with timestamp
     */
    updateStatus(newStatus) {
        this.status = newStatus;
        switch (newStatus) {
            case BookingStatus.CONFIRMED:
                this.confirmed_at = new Date();
                break;
            case BookingStatus.COMPLETED:
                this.completed_at = new Date();
                this.actual_end_time = this.actual_end_time || new Date();
                break;
            case BookingStatus.CANCELLED:
                this.cancelled_at = new Date();
                break;
        }
    }
    /**
     * Calculate cancellation fee
     */
    calculateCancellationFee() {
        if (!this.can_be_cancelled) {
            return this.quoted_price * 0.5; // 50% fee for late cancellation
        }
        const now = new Date();
        const scheduledTime = new Date(this.scheduled_date);
        const hoursDifference = (scheduledTime.getTime() - now.getTime()) / (1000 * 60 * 60);
        if (hoursDifference < 24) {
            return this.quoted_price * 0.25; // 25% fee for cancellation within 24 hours
        }
        return 0; // No fee for early cancellation
    }
    /**
     * Check if booking is overdue
     */
    isOverdue() {
        const now = new Date();
        const scheduled = new Date(this.scheduled_date);
        return (scheduled < now &&
            [BookingStatus.PENDING, BookingStatus.CONFIRMED].includes(this.status));
    }
    /**
     * Get frontend-compatible booking data
     */
    toFrontendCard() {
        return {
            id: this.id,
            booking_number: this.booking_number,
            status: this.status,
            status_display: this.status_display,
            booking_type: this.booking_type,
            priority_level: this.priority_level,
            priority_display: this.priority_display,
            scheduled_date: this.scheduled_date,
            scheduled_start_time: this.scheduled_start_time,
            duration: this.duration_display,
            description: this.description,
            service: {
                id: this.service?.id,
                title: this.service?.title,
                image: this.service?.featured_image
            },
            expert: {
                id: this.expert?.id,
                name: this.expert?.full_name,
                avatar: this.expert?.avatar_url,
                rating: this.expert?.overall_rating
            },
            customer: {
                id: this.customer?.id,
                name: this.customer?.full_name,
                avatar: this.customer?.avatar_url
            },
            location: {
                address: this.service_address,
                city: this.service_city,
                state: this.service_state
            },
            pricing: {
                quoted_price: this.quoted_price,
                final_price: this.final_price,
                total_amount: this.total_amount,
                payment_status: this.payment_status
            },
            is_emergency: this.is_emergency,
            can_be_cancelled: this.can_be_cancelled,
            can_be_modified: this.can_be_modified,
            needs_review: this.needs_review,
            created_at: this.created_at,
            completion_photos: this.completion_photos.slice(0, 3)
        };
    }
    /**
     * Convert to JSON (exclude sensitive fields)
     */
    toJSON() {
        const { deleted_at, internal_notes, booking_metrics, ...publicData } = this;
        return {
            ...publicData,
            total_amount: this.total_amount,
            duration_display: this.duration_display,
            status_display: this.status_display,
            priority_display: this.priority_display,
            can_be_cancelled: this.can_be_cancelled,
            can_be_modified: this.can_be_modified,
            needs_review: this.needs_review
        };
    }
};
exports.Booking = Booking;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], Booking.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'integer' }),
    __metadata("design:type", Number)
], Booking.prototype, "customer_id", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => User_1.User, (user) => user.customer_bookings),
    (0, typeorm_1.JoinColumn)({ name: 'customer_id' }),
    __metadata("design:type", User_1.User)
], Booking.prototype, "customer", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'integer' }),
    __metadata("design:type", Number)
], Booking.prototype, "expert_id", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => User_1.User, (user) => user.expert_bookings),
    (0, typeorm_1.JoinColumn)({ name: 'expert_id' }),
    __metadata("design:type", User_1.User)
], Booking.prototype, "expert", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'integer' }),
    __metadata("design:type", Number)
], Booking.prototype, "service_id", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => Service_1.Service, (service) => service.bookings),
    (0, typeorm_1.JoinColumn)({ name: 'service_id' }),
    __metadata("design:type", Service_1.Service)
], Booking.prototype, "service", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 20, unique: true }),
    __metadata("design:type", String)
], Booking.prototype, "booking_number", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 100, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], Booking.prototype, "external_reference", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: BookingStatus,
        default: BookingStatus.PENDING
    }),
    (0, class_validator_1.IsEnum)(BookingStatus, { message: 'Invalid booking status' }),
    __metadata("design:type", String)
], Booking.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: BookingType,
        default: BookingType.SCHEDULED
    }),
    (0, class_validator_1.IsEnum)(BookingType, { message: 'Invalid booking type' }),
    __metadata("design:type", String)
], Booking.prototype, "booking_type", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text' }),
    __metadata("design:type", String)
], Booking.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], Booking.prototype, "special_instructions", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp' }),
    (0, class_validator_1.IsDateString)({}, { message: 'Invalid scheduled date' }),
    __metadata("design:type", Date)
], Booking.prototype, "scheduled_date", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'time', nullable: true }),
    __metadata("design:type", String)
], Booking.prototype, "scheduled_start_time", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'time', nullable: true }),
    __metadata("design:type", String)
], Booking.prototype, "scheduled_end_time", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'integer', nullable: true }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.Min)(15, { message: 'Estimated duration must be at least 15 minutes' }),
    __metadata("design:type", Number)
], Booking.prototype, "estimated_duration_minutes", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], Booking.prototype, "actual_start_time", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], Booking.prototype, "actual_end_time", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'point', nullable: true }),
    (0, typeorm_1.Index)({ spatial: true }),
    __metadata("design:type", String)
], Booking.prototype, "service_location", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 500 }),
    __metadata("design:type", String)
], Booking.prototype, "service_address", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 100, nullable: true }),
    __metadata("design:type", String)
], Booking.prototype, "service_city", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 100, nullable: true }),
    __metadata("design:type", String)
], Booking.prototype, "service_state", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 20, nullable: true }),
    __metadata("design:type", String)
], Booking.prototype, "service_postal_code", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], Booking.prototype, "location_notes", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 10, scale: 2 }),
    (0, class_validator_1.IsNumber)({ maxDecimalPlaces: 2 }, { message: 'Invalid quoted price' }),
    (0, class_validator_1.Min)(0, { message: 'Quoted price must be positive' }),
    __metadata("design:type", Number)
], Booking.prototype, "quoted_price", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 10, scale: 2, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)({ maxDecimalPlaces: 2 }, { message: 'Invalid final price' }),
    (0, class_validator_1.Min)(0, { message: 'Final price must be positive' }),
    __metadata("design:type", Number)
], Booking.prototype, "final_price", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 10, scale: 2, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)({ maxDecimalPlaces: 2 }, { message: 'Invalid travel fee' }),
    (0, class_validator_1.Min)(0, { message: 'Travel fee must be positive' }),
    __metadata("design:type", Number)
], Booking.prototype, "travel_fee", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 10, scale: 2, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)({ maxDecimalPlaces: 2 }, { message: 'Invalid materials cost' }),
    (0, class_validator_1.Min)(0, { message: 'Materials cost must be positive' }),
    __metadata("design:type", Number)
], Booking.prototype, "materials_cost", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 10, scale: 2, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)({ maxDecimalPlaces: 2 }, { message: 'Invalid additional charges' }),
    (0, class_validator_1.Min)(0, { message: 'Additional charges must be positive' }),
    __metadata("design:type", Number)
], Booking.prototype, "additional_charges", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], Booking.prototype, "additional_charges_description", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: PaymentStatus,
        default: PaymentStatus.PENDING
    }),
    (0, class_validator_1.IsEnum)(PaymentStatus, { message: 'Invalid payment status' }),
    __metadata("design:type", String)
], Booking.prototype, "payment_status", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], Booking.prototype, "requires_deposit", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 5, scale: 2, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.Min)(0, { message: 'Deposit percentage must be positive' }),
    Max(100, { message: 'Deposit percentage cannot exceed 100%' }),
    __metadata("design:type", Number)
], Booking.prototype, "deposit_percentage", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 10, scale: 2, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)({ maxDecimalPlaces: 2 }, { message: 'Invalid deposit amount' }),
    (0, class_validator_1.Min)(0, { message: 'Deposit amount must be positive' }),
    __metadata("design:type", Number)
], Booking.prototype, "deposit_amount", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], Booking.prototype, "deposit_paid", void 0);
__decorate([
    (0, typeorm_1.Column)('text', { array: true, default: '{}' }),
    __metadata("design:type", Array)
], Booking.prototype, "required_materials", void 0);
__decorate([
    (0, typeorm_1.Column)('text', { array: true, default: '{}' }),
    __metadata("design:type", Array)
], Booking.prototype, "expert_materials", void 0);
__decorate([
    (0, typeorm_1.Column)('text', { array: true, default: '{}' }),
    __metadata("design:type", Array)
], Booking.prototype, "required_access", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], Booking.prototype, "materials_purchased", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Object)
], Booking.prototype, "customer_contact_info", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], Booking.prototype, "internal_notes", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], Booking.prototype, "customer_feedback", void 0);
__decorate([
    (0, typeorm_1.Column)('text', { array: true, default: '{}' }),
    __metadata("design:type", Array)
], Booking.prototype, "completion_photos", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], Booking.prototype, "work_summary", void 0);
__decorate([
    (0, typeorm_1.Column)('text', { array: true, default: '{}' }),
    __metadata("design:type", Array)
], Booking.prototype, "completed_tasks", void 0);
__decorate([
    (0, typeorm_1.Column)('text', { array: true, default: '{}' }),
    __metadata("design:type", Array)
], Booking.prototype, "follow_up_items", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'integer', nullable: true }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.Min)(0, { message: 'Warranty period must be positive' }),
    __metadata("design:type", Number)
], Booking.prototype, "warranty_period_days", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'date', nullable: true }),
    __metadata("design:type", Date)
], Booking.prototype, "warranty_expires_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], Booking.prototype, "cancelled_at", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: CancellationReason,
        nullable: true
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(CancellationReason, { message: 'Invalid cancellation reason' }),
    __metadata("design:type", String)
], Booking.prototype, "cancellation_reason", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], Booking.prototype, "cancellation_notes", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'integer', nullable: true }),
    __metadata("design:type", Number)
], Booking.prototype, "cancelled_by_user_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 10, scale: 2, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)({ maxDecimalPlaces: 2 }, { message: 'Invalid cancellation fee' }),
    (0, class_validator_1.Min)(0, { message: 'Cancellation fee must be positive' }),
    __metadata("design:type", Number)
], Booking.prototype, "cancellation_fee", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 3, scale: 2, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.Min)(0, { message: 'Customer rating must be positive' }),
    Max(5, { message: 'Customer rating cannot exceed 5' }),
    __metadata("design:type", Number)
], Booking.prototype, "customer_rating", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 3, scale: 2, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.Min)(0, { message: 'Expert rating must be positive' }),
    Max(5, { message: 'Expert rating cannot exceed 5' }),
    __metadata("design:type", Number)
], Booking.prototype, "expert_rating", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], Booking.prototype, "review_requested", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], Booking.prototype, "review_completed", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], Booking.prototype, "is_emergency", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'integer', default: 3 }),
    (0, class_validator_1.Min)(1, { message: 'Priority must be between 1 and 5' }),
    Max(5, { message: 'Priority must be between 1 and 5' }),
    __metadata("design:type", Number)
], Booking.prototype, "priority_level", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], Booking.prototype, "urgency_reason", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], Booking.prototype, "reminder_sent_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], Booking.prototype, "confirmation_sent_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], Booking.prototype, "completion_notification_sent_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Object)
], Booking.prototype, "booking_metrics", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], Booking.prototype, "created_at", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)(),
    __metadata("design:type", Date)
], Booking.prototype, "updated_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], Booking.prototype, "confirmed_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], Booking.prototype, "completed_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], Booking.prototype, "deleted_at", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => Payment_1.Payment, (payment) => payment.booking),
    __metadata("design:type", Array)
], Booking.prototype, "payments", void 0);
__decorate([
    (0, typeorm_1.OneToOne)(() => Review_1.Review, (review) => review.booking),
    __metadata("design:type", Review_1.Review)
], Booking.prototype, "review", void 0);
exports.Booking = Booking = __decorate([
    (0, typeorm_1.Entity)('bookings'),
    (0, typeorm_1.Index)(['customer_id']),
    (0, typeorm_1.Index)(['expert_id']),
    (0, typeorm_1.Index)(['service_id']),
    (0, typeorm_1.Index)(['status']),
    (0, typeorm_1.Index)(['booking_type']),
    (0, typeorm_1.Index)(['scheduled_date']),
    (0, typeorm_1.Index)(['created_at'])
], Booking);
//# sourceMappingURL=Booking.js.map