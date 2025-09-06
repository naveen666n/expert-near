"use strict";
/**
 * Expert Near - Premium Payment Model
 * Comprehensive payment processing and financial transaction management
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
exports.Payment = exports.PaymentGateway = exports.PaymentMethod = exports.PaymentType = exports.PaymentStatus = void 0;
const typeorm_1 = require("typeorm");
const class_validator_1 = require("class-validator");
const User_1 = require("./User");
const Booking_1 = require("./Booking");
var PaymentStatus;
(function (PaymentStatus) {
    PaymentStatus["PENDING"] = "pending";
    PaymentStatus["PROCESSING"] = "processing";
    PaymentStatus["SUCCEEDED"] = "succeeded";
    PaymentStatus["FAILED"] = "failed";
    PaymentStatus["CANCELLED"] = "cancelled";
    PaymentStatus["REFUNDED"] = "refunded";
    PaymentStatus["PARTIALLY_REFUNDED"] = "partially_refunded";
    PaymentStatus["DISPUTED"] = "disputed";
})(PaymentStatus || (exports.PaymentStatus = PaymentStatus = {}));
var PaymentType;
(function (PaymentType) {
    PaymentType["BOOKING_PAYMENT"] = "booking_payment";
    PaymentType["DEPOSIT"] = "deposit";
    PaymentType["ADDITIONAL_CHARGES"] = "additional_charges";
    PaymentType["REFUND"] = "refund";
    PaymentType["CANCELLATION_FEE"] = "cancellation_fee";
    PaymentType["PLATFORM_FEE"] = "platform_fee";
    PaymentType["EXPERT_PAYOUT"] = "expert_payout";
})(PaymentType || (exports.PaymentType = PaymentType = {}));
var PaymentMethod;
(function (PaymentMethod) {
    PaymentMethod["CREDIT_CARD"] = "credit_card";
    PaymentMethod["DEBIT_CARD"] = "debit_card";
    PaymentMethod["BANK_TRANSFER"] = "bank_transfer";
    PaymentMethod["DIGITAL_WALLET"] = "digital_wallet";
    PaymentMethod["CASH"] = "cash";
    PaymentMethod["CHECK"] = "check";
})(PaymentMethod || (exports.PaymentMethod = PaymentMethod = {}));
var PaymentGateway;
(function (PaymentGateway) {
    PaymentGateway["STRIPE"] = "stripe";
    PaymentGateway["PAYPAL"] = "paypal";
    PaymentGateway["SQUARE"] = "square";
    PaymentGateway["BANK_TRANSFER"] = "bank_transfer";
    PaymentGateway["CASH"] = "cash";
})(PaymentGateway || (exports.PaymentGateway = PaymentGateway = {}));
let Payment = class Payment {
    id;
    // === RELATIONSHIPS ===
    user_id; // Payer (customer) or payee (expert)
    user;
    booking_id;
    booking;
    // === PAYMENT IDENTIFICATION ===
    payment_id; // Internal payment ID (PAY-2024-001234)
    transaction_id; // Gateway transaction ID
    external_reference; // Customer reference
    invoice_number; // Invoice number if applicable
    // === PAYMENT DETAILS ===
    status;
    payment_type;
    payment_method;
    payment_gateway;
    // === AMOUNTS (in cents to avoid floating point issues) ===
    amount_cents; // Amount in cents
    currency;
    platform_fee_cents; // Platform commission in cents
    processing_fee_cents; // Payment gateway fee in cents
    net_amount_cents; // Amount after fees
    tax_amount_cents; // Tax amount in cents
    tax_rate; // Tax rate (0.08 = 8%)
    refunded_amount_cents; // Total refunded amount
    // === PAYMENT METHOD DETAILS ===
    payment_method_details;
    // === BILLING INFORMATION ===
    billing_details;
    // === PAYMENT PROCESSING ===
    authorized_at;
    captured_at;
    settled_at;
    failed_at;
    refunded_at;
    failure_reason;
    failure_code; // Gateway-specific failure code
    // === GATEWAY RESPONSE ===
    gateway_response;
    // === DISPUTE & CHARGEBACK ===
    is_disputed;
    disputed_at;
    dispute_id; // Gateway dispute ID
    dispute_status; // warning_needs_response, under_review, etc.
    dispute_reason;
    // === REFUND DETAILS ===
    refund_id; // Gateway refund ID
    refund_reason;
    refund_initiated_at;
    refunded_by_user_id; // Admin who processed refund
    // === EXPERT PAYOUT (for expert payments) ===
    expert_id; // Expert receiving payout
    payout_date;
    payout_method; // bank_transfer, paypal, etc.
    payout_details;
    // === METADATA & TRACKING ===
    metadata;
    // === RECONCILIATION ===
    is_reconciled;
    reconciled_at;
    reconciliation_reference;
    // === TIMESTAMPS ===
    created_at;
    updated_at;
    deleted_at;
    // === COMPUTED PROPERTIES ===
    get amount_dollars() {
        return this.amount_cents / 100;
    }
    get platform_fee_dollars() {
        return this.platform_fee_cents / 100;
    }
    get processing_fee_dollars() {
        return this.processing_fee_cents / 100;
    }
    get net_amount_dollars() {
        return this.net_amount_cents / 100;
    }
    get tax_amount_dollars() {
        return this.tax_amount_cents / 100;
    }
    get refunded_amount_dollars() {
        return this.refunded_amount_cents / 100;
    }
    get remaining_amount_dollars() {
        return (this.amount_cents - this.refunded_amount_cents) / 100;
    }
    get formatted_amount() {
        return `${this.currency} ${(this.amount_cents / 100).toFixed(2)}`;
    }
    get is_successful() {
        return this.status === PaymentStatus.SUCCEEDED;
    }
    get is_refundable() {
        return (this.is_successful &&
            this.refunded_amount_cents < this.amount_cents &&
            !this.is_disputed);
    }
    get card_display() {
        if (!this.payment_method_details?.card_last_four || !this.payment_method_details?.card_brand) {
            return null;
        }
        return `**** **** **** ${this.payment_method_details.card_last_four} (${this.payment_method_details.card_brand.toUpperCase()})`;
    }
    get payment_method_display() {
        switch (this.payment_method) {
            case PaymentMethod.CREDIT_CARD:
            case PaymentMethod.DEBIT_CARD:
                return this.card_display || 'Card payment';
            case PaymentMethod.BANK_TRANSFER:
                return 'Bank transfer';
            case PaymentMethod.DIGITAL_WALLET:
                return this.payment_method_details?.wallet_type || 'Digital wallet';
            case PaymentMethod.CASH:
                return 'Cash payment';
            case PaymentMethod.CHECK:
                return 'Check payment';
            default:
                return 'Payment';
        }
    }
    get status_display() {
        switch (this.status) {
            case PaymentStatus.PENDING:
                return 'Pending';
            case PaymentStatus.PROCESSING:
                return 'Processing';
            case PaymentStatus.SUCCEEDED:
                return 'Completed';
            case PaymentStatus.FAILED:
                return 'Failed';
            case PaymentStatus.CANCELLED:
                return 'Cancelled';
            case PaymentStatus.REFUNDED:
                return 'Refunded';
            case PaymentStatus.PARTIALLY_REFUNDED:
                return 'Partially refunded';
            case PaymentStatus.DISPUTED:
                return 'Disputed';
            default:
                return this.status;
        }
    }
    // === METHODS ===
    /**
     * Generate unique payment ID
     */
    generatePaymentId() {
        const year = new Date().getFullYear();
        const timestamp = Date.now().toString().slice(-8);
        this.payment_id = `PAY-${year}-${timestamp}`;
    }
    /**
     * Calculate platform fee based on amount
     */
    calculatePlatformFee(feeRate = 0.05) {
        this.platform_fee_cents = Math.round(this.amount_cents * feeRate);
        this.calculateNetAmount();
    }
    /**
     * Calculate processing fee based on gateway
     */
    calculateProcessingFee() {
        // Stripe-like fee structure: 2.9% + 30¢
        if (this.payment_gateway === PaymentGateway.STRIPE) {
            this.processing_fee_cents = Math.round(this.amount_cents * 0.029) + 30;
        }
        else {
            this.processing_fee_cents = Math.round(this.amount_cents * 0.025); // Default 2.5%
        }
        this.calculateNetAmount();
    }
    /**
     * Calculate net amount after fees
     */
    calculateNetAmount() {
        this.net_amount_cents = this.amount_cents - this.platform_fee_cents - this.processing_fee_cents;
    }
    /**
     * Calculate tax amount
     */
    calculateTax(taxRate) {
        this.tax_rate = taxRate;
        this.tax_amount_cents = Math.round(this.amount_cents * taxRate);
    }
    /**
     * Mark payment as succeeded
     */
    markSucceeded(transactionId) {
        this.status = PaymentStatus.SUCCEEDED;
        this.captured_at = new Date();
        if (transactionId) {
            this.transaction_id = transactionId;
        }
    }
    /**
     * Mark payment as failed
     */
    markFailed(reason, code) {
        this.status = PaymentStatus.FAILED;
        this.failed_at = new Date();
        if (reason)
            this.failure_reason = reason;
        if (code)
            this.failure_code = code;
    }
    /**
     * Process refund
     */
    processRefund(refundAmountCents, reason, refundId) {
        this.refunded_amount_cents += refundAmountCents;
        if (this.refunded_amount_cents >= this.amount_cents) {
            this.status = PaymentStatus.REFUNDED;
        }
        else {
            this.status = PaymentStatus.PARTIALLY_REFUNDED;
        }
        this.refunded_at = new Date();
        this.refund_initiated_at = new Date();
        if (reason)
            this.refund_reason = reason;
        if (refundId)
            this.refund_id = refundId;
    }
    /**
     * Mark as disputed
     */
    markDisputed(disputeId, reason) {
        this.is_disputed = true;
        this.status = PaymentStatus.DISPUTED;
        this.disputed_at = new Date();
        if (disputeId)
            this.dispute_id = disputeId;
        if (reason)
            this.dispute_reason = reason;
    }
    /**
     * Get payment summary for frontend
     */
    toFrontendSummary() {
        return {
            id: this.id,
            payment_id: this.payment_id,
            status: this.status,
            status_display: this.status_display,
            payment_type: this.payment_type,
            payment_method: this.payment_method,
            payment_method_display: this.payment_method_display,
            amount: this.amount_dollars,
            currency: this.currency,
            formatted_amount: this.formatted_amount,
            refunded_amount: this.refunded_amount_dollars,
            remaining_amount: this.remaining_amount_dollars,
            created_at: this.created_at,
            captured_at: this.captured_at,
            booking_id: this.booking_id,
            invoice_number: this.invoice_number,
            is_refundable: this.is_refundable,
            is_disputed: this.is_disputed
        };
    }
    /**
     * Convert to JSON (exclude sensitive fields)
     */
    toJSON() {
        const { payment_method_details, billing_details, gateway_response, metadata, deleted_at, ...publicData } = this;
        return {
            ...publicData,
            amount_dollars: this.amount_dollars,
            platform_fee_dollars: this.platform_fee_dollars,
            processing_fee_dollars: this.processing_fee_dollars,
            net_amount_dollars: this.net_amount_dollars,
            tax_amount_dollars: this.tax_amount_dollars,
            refunded_amount_dollars: this.refunded_amount_dollars,
            remaining_amount_dollars: this.remaining_amount_dollars,
            formatted_amount: this.formatted_amount,
            payment_method_display: this.payment_method_display,
            status_display: this.status_display,
            card_display: this.card_display
        };
    }
};
exports.Payment = Payment;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], Payment.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'integer' }),
    __metadata("design:type", Number)
], Payment.prototype, "user_id", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => User_1.User, (user) => user.payments),
    (0, typeorm_1.JoinColumn)({ name: 'user_id' }),
    __metadata("design:type", User_1.User)
], Payment.prototype, "user", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'integer', nullable: true }),
    __metadata("design:type", Number)
], Payment.prototype, "booking_id", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => Booking_1.Booking, (booking) => booking.payments),
    (0, typeorm_1.JoinColumn)({ name: 'booking_id' }),
    __metadata("design:type", Booking_1.Booking)
], Payment.prototype, "booking", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 50, unique: true }),
    __metadata("design:type", String)
], Payment.prototype, "payment_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 100, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], Payment.prototype, "transaction_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 100, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], Payment.prototype, "external_reference", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 100, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], Payment.prototype, "invoice_number", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: PaymentStatus,
        default: PaymentStatus.PENDING
    }),
    (0, class_validator_1.IsEnum)(PaymentStatus, { message: 'Invalid payment status' }),
    __metadata("design:type", String)
], Payment.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: PaymentType,
        default: PaymentType.BOOKING_PAYMENT
    }),
    (0, class_validator_1.IsEnum)(PaymentType, { message: 'Invalid payment type' }),
    __metadata("design:type", String)
], Payment.prototype, "payment_type", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: PaymentMethod,
        default: PaymentMethod.CREDIT_CARD
    }),
    (0, class_validator_1.IsEnum)(PaymentMethod, { message: 'Invalid payment method' }),
    __metadata("design:type", String)
], Payment.prototype, "payment_method", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: PaymentGateway,
        default: PaymentGateway.STRIPE
    }),
    (0, class_validator_1.IsEnum)(PaymentGateway, { message: 'Invalid payment gateway' }),
    __metadata("design:type", String)
], Payment.prototype, "payment_gateway", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'bigint' }),
    (0, class_validator_1.IsNumber)({}, { message: 'Invalid amount' }),
    (0, class_validator_1.Min)(0, { message: 'Amount must be positive' }),
    __metadata("design:type", Number)
], Payment.prototype, "amount_cents", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 3, default: 'USD' }),
    (0, class_validator_1.Length)(3, 3, { message: 'Currency must be 3 characters' }),
    __metadata("design:type", String)
], Payment.prototype, "currency", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'bigint', default: 0 }),
    (0, class_validator_1.Min)(0, { message: 'Platform fee must be positive' }),
    __metadata("design:type", Number)
], Payment.prototype, "platform_fee_cents", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'bigint', default: 0 }),
    (0, class_validator_1.Min)(0, { message: 'Processing fee must be positive' }),
    __metadata("design:type", Number)
], Payment.prototype, "processing_fee_cents", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'bigint', default: 0 }),
    (0, class_validator_1.Min)(0, { message: 'Net amount must be positive' }),
    __metadata("design:type", Number)
], Payment.prototype, "net_amount_cents", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'bigint', default: 0 }),
    (0, class_validator_1.Min)(0, { message: 'Tax amount must be positive' }),
    __metadata("design:type", Number)
], Payment.prototype, "tax_amount_cents", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 5, scale: 4, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.Min)(0, { message: 'Tax rate must be positive' }),
    __metadata("design:type", Number)
], Payment.prototype, "tax_rate", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'bigint', default: 0 }),
    (0, class_validator_1.Min)(0, { message: 'Refunded amount must be positive' }),
    __metadata("design:type", Number)
], Payment.prototype, "refunded_amount_cents", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Object)
], Payment.prototype, "payment_method_details", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Object)
], Payment.prototype, "billing_details", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], Payment.prototype, "authorized_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], Payment.prototype, "captured_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], Payment.prototype, "settled_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], Payment.prototype, "failed_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], Payment.prototype, "refunded_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], Payment.prototype, "failure_reason", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 100, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], Payment.prototype, "failure_code", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Object)
], Payment.prototype, "gateway_response", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], Payment.prototype, "is_disputed", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], Payment.prototype, "disputed_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 100, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], Payment.prototype, "dispute_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 50, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], Payment.prototype, "dispute_status", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], Payment.prototype, "dispute_reason", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 100, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], Payment.prototype, "refund_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], Payment.prototype, "refund_reason", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], Payment.prototype, "refund_initiated_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'integer', nullable: true }),
    __metadata("design:type", Number)
], Payment.prototype, "refunded_by_user_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'integer', nullable: true }),
    __metadata("design:type", Number)
], Payment.prototype, "expert_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], Payment.prototype, "payout_date", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 100, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], Payment.prototype, "payout_method", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Object)
], Payment.prototype, "payout_details", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Object)
], Payment.prototype, "metadata", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], Payment.prototype, "is_reconciled", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], Payment.prototype, "reconciled_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 100, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], Payment.prototype, "reconciliation_reference", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], Payment.prototype, "created_at", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)(),
    __metadata("design:type", Date)
], Payment.prototype, "updated_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], Payment.prototype, "deleted_at", void 0);
exports.Payment = Payment = __decorate([
    (0, typeorm_1.Entity)('payments'),
    (0, typeorm_1.Index)(['user_id']),
    (0, typeorm_1.Index)(['booking_id']),
    (0, typeorm_1.Index)(['status']),
    (0, typeorm_1.Index)(['payment_type']),
    (0, typeorm_1.Index)(['payment_gateway']),
    (0, typeorm_1.Index)(['transaction_id']),
    (0, typeorm_1.Index)(['created_at'])
], Payment);
//# sourceMappingURL=Payment.js.map