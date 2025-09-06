/**
 * Expert Near - Premium Payment Model
 * Comprehensive payment processing and financial transaction management
 */
import { User } from './User';
import { Booking } from './Booking';
export declare enum PaymentStatus {
    PENDING = "pending",
    PROCESSING = "processing",
    SUCCEEDED = "succeeded",
    FAILED = "failed",
    CANCELLED = "cancelled",
    REFUNDED = "refunded",
    PARTIALLY_REFUNDED = "partially_refunded",
    DISPUTED = "disputed"
}
export declare enum PaymentType {
    BOOKING_PAYMENT = "booking_payment",
    DEPOSIT = "deposit",
    ADDITIONAL_CHARGES = "additional_charges",
    REFUND = "refund",
    CANCELLATION_FEE = "cancellation_fee",
    PLATFORM_FEE = "platform_fee",
    EXPERT_PAYOUT = "expert_payout"
}
export declare enum PaymentMethod {
    CREDIT_CARD = "credit_card",
    DEBIT_CARD = "debit_card",
    BANK_TRANSFER = "bank_transfer",
    DIGITAL_WALLET = "digital_wallet",
    CASH = "cash",
    CHECK = "check"
}
export declare enum PaymentGateway {
    STRIPE = "stripe",
    PAYPAL = "paypal",
    SQUARE = "square",
    BANK_TRANSFER = "bank_transfer",
    CASH = "cash"
}
export declare class Payment {
    id: number;
    user_id: number;
    user: User;
    booking_id?: number;
    booking?: Booking;
    payment_id: string;
    transaction_id?: string;
    external_reference?: string;
    invoice_number?: string;
    status: PaymentStatus;
    payment_type: PaymentType;
    payment_method: PaymentMethod;
    payment_gateway: PaymentGateway;
    amount_cents: number;
    currency: string;
    platform_fee_cents: number;
    processing_fee_cents: number;
    net_amount_cents: number;
    tax_amount_cents: number;
    tax_rate?: number;
    refunded_amount_cents: number;
    payment_method_details?: {
        card_last_four?: string;
        card_brand?: string;
        card_exp_month?: number;
        card_exp_year?: number;
        card_fingerprint?: string;
        bank_name?: string;
        account_last_four?: string;
        routing_number?: string;
        wallet_type?: string;
        wallet_transaction_id?: string;
        received_by?: string;
        receipt_number?: string;
    };
    billing_details?: {
        name?: string;
        email?: string;
        phone?: string;
        address?: {
            line1: string;
            line2?: string;
            city: string;
            state: string;
            postal_code: string;
            country: string;
        };
    };
    authorized_at?: Date;
    captured_at?: Date;
    settled_at?: Date;
    failed_at?: Date;
    refunded_at?: Date;
    failure_reason?: string;
    failure_code?: string;
    gateway_response?: {
        gateway_transaction_id?: string;
        gateway_response_code?: string;
        gateway_message?: string;
        risk_score?: number;
        avs_result?: string;
        cvv_result?: string;
        raw_response?: any;
    };
    is_disputed: boolean;
    disputed_at?: Date;
    dispute_id?: string;
    dispute_status?: string;
    dispute_reason?: string;
    refund_id?: string;
    refund_reason?: string;
    refund_initiated_at?: Date;
    refunded_by_user_id?: number;
    expert_id?: number;
    payout_date?: Date;
    payout_method?: string;
    payout_details?: {
        bank_account_id?: string;
        paypal_email?: string;
        payout_transaction_id?: string;
        expected_arrival_date?: string;
        payout_status?: string;
    };
    metadata?: {
        ip_address?: string;
        user_agent?: string;
        device_fingerprint?: string;
        session_id?: string;
        source?: string;
        risk_level?: 'low' | 'medium' | 'high';
        fraud_score?: number;
        booking_date?: string;
        service_category?: string;
        expert_name?: string;
        customer_notes?: string;
    };
    is_reconciled: boolean;
    reconciled_at?: Date;
    reconciliation_reference?: string;
    created_at: Date;
    updated_at: Date;
    deleted_at?: Date;
    get amount_dollars(): number;
    get platform_fee_dollars(): number;
    get processing_fee_dollars(): number;
    get net_amount_dollars(): number;
    get tax_amount_dollars(): number;
    get refunded_amount_dollars(): number;
    get remaining_amount_dollars(): number;
    get formatted_amount(): string;
    get is_successful(): boolean;
    get is_refundable(): boolean;
    get card_display(): string | null;
    get payment_method_display(): string;
    get status_display(): string;
    /**
     * Generate unique payment ID
     */
    generatePaymentId(): void;
    /**
     * Calculate platform fee based on amount
     */
    calculatePlatformFee(feeRate?: number): void;
    /**
     * Calculate processing fee based on gateway
     */
    calculateProcessingFee(): void;
    /**
     * Calculate net amount after fees
     */
    calculateNetAmount(): void;
    /**
     * Calculate tax amount
     */
    calculateTax(taxRate: number): void;
    /**
     * Mark payment as succeeded
     */
    markSucceeded(transactionId?: string): void;
    /**
     * Mark payment as failed
     */
    markFailed(reason?: string, code?: string): void;
    /**
     * Process refund
     */
    processRefund(refundAmountCents: number, reason?: string, refundId?: string): void;
    /**
     * Mark as disputed
     */
    markDisputed(disputeId?: string, reason?: string): void;
    /**
     * Get payment summary for frontend
     */
    toFrontendSummary(): any;
    /**
     * Convert to JSON (exclude sensitive fields)
     */
    toJSON(): Partial<Payment>;
}
