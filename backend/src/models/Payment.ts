/**
 * Expert Near - Premium Payment Model
 * Comprehensive payment processing and financial transaction management
 */

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
  ManyToOne,
  JoinColumn
} from 'typeorm';
import { IsOptional, IsEnum, IsNumber, Min, Length } from 'class-validator';
import { User } from './User';
import { Booking } from './Booking';

export enum PaymentStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  SUCCEEDED = 'succeeded',
  FAILED = 'failed',
  CANCELLED = 'cancelled',
  REFUNDED = 'refunded',
  PARTIALLY_REFUNDED = 'partially_refunded',
  DISPUTED = 'disputed'
}

export enum PaymentType {
  BOOKING_PAYMENT = 'booking_payment',
  DEPOSIT = 'deposit',
  ADDITIONAL_CHARGES = 'additional_charges',
  REFUND = 'refund',
  CANCELLATION_FEE = 'cancellation_fee',
  PLATFORM_FEE = 'platform_fee',
  EXPERT_PAYOUT = 'expert_payout'
}

export enum PaymentMethod {
  CREDIT_CARD = 'credit_card',
  DEBIT_CARD = 'debit_card',
  BANK_TRANSFER = 'bank_transfer',
  DIGITAL_WALLET = 'digital_wallet',
  CASH = 'cash',
  CHECK = 'check'
}

export enum PaymentGateway {
  STRIPE = 'stripe',
  PAYPAL = 'paypal',
  SQUARE = 'square',
  BANK_TRANSFER = 'bank_transfer',
  CASH = 'cash'
}

@Entity('payments')
@Index(['user_id'])
@Index(['booking_id'])
@Index(['status'])
@Index(['payment_type'])
@Index(['payment_gateway'])
@Index(['transaction_id'])
@Index(['created_at'])
export class Payment {
  @PrimaryGeneratedColumn()
  id!: number;

  // === RELATIONSHIPS ===
  @Column({ type: 'integer' })
  user_id!: number; // Payer (customer) or payee (expert)

  @ManyToOne(() => User, (user) => user.payments)
  @JoinColumn({ name: 'user_id' })
  user!: User;

  @Column({ type: 'integer', nullable: true })
  booking_id?: number;

  @ManyToOne(() => Booking, (booking) => booking.payments)
  @JoinColumn({ name: 'booking_id' })
  booking?: Booking;

  // === PAYMENT IDENTIFICATION ===
  @Column({ type: 'varchar', length: 50, unique: true })
  payment_id!: string; // Internal payment ID (PAY-2024-001234)

  @Column({ type: 'varchar', length: 100, nullable: true })
  @IsOptional()
  transaction_id?: string; // Gateway transaction ID

  @Column({ type: 'varchar', length: 100, nullable: true })
  @IsOptional()
  external_reference?: string; // Customer reference

  @Column({ type: 'varchar', length: 100, nullable: true })
  @IsOptional()
  invoice_number?: string; // Invoice number if applicable

  // === PAYMENT DETAILS ===
  @Column({
    type: 'enum',
    enum: PaymentStatus,
    default: PaymentStatus.PENDING
  })
  @IsEnum(PaymentStatus, { message: 'Invalid payment status' })
  status!: PaymentStatus;

  @Column({
    type: 'enum',
    enum: PaymentType,
    default: PaymentType.BOOKING_PAYMENT
  })
  @IsEnum(PaymentType, { message: 'Invalid payment type' })
  payment_type!: PaymentType;

  @Column({
    type: 'enum',
    enum: PaymentMethod,
    default: PaymentMethod.CREDIT_CARD
  })
  @IsEnum(PaymentMethod, { message: 'Invalid payment method' })
  payment_method!: PaymentMethod;

  @Column({
    type: 'enum',
    enum: PaymentGateway,
    default: PaymentGateway.STRIPE
  })
  @IsEnum(PaymentGateway, { message: 'Invalid payment gateway' })
  payment_gateway!: PaymentGateway;

  // === AMOUNTS (in cents to avoid floating point issues) ===
  @Column({ type: 'bigint' })
  @IsNumber({}, { message: 'Invalid amount' })
  @Min(0, { message: 'Amount must be positive' })
  amount_cents!: number; // Amount in cents

  @Column({ type: 'varchar', length: 3, default: 'USD' })
  @Length(3, 3, { message: 'Currency must be 3 characters' })
  currency!: string;

  @Column({ type: 'bigint', default: 0 })
  @Min(0, { message: 'Platform fee must be positive' })
  platform_fee_cents!: number; // Platform commission in cents

  @Column({ type: 'bigint', default: 0 })
  @Min(0, { message: 'Processing fee must be positive' })
  processing_fee_cents!: number; // Payment gateway fee in cents

  @Column({ type: 'bigint', default: 0 })
  @Min(0, { message: 'Net amount must be positive' })
  net_amount_cents!: number; // Amount after fees

  @Column({ type: 'bigint', default: 0 })
  @Min(0, { message: 'Tax amount must be positive' })
  tax_amount_cents!: number; // Tax amount in cents

  @Column({ type: 'decimal', precision: 5, scale: 4, nullable: true })
  @IsOptional()
  @Min(0, { message: 'Tax rate must be positive' })
  tax_rate?: number; // Tax rate (0.08 = 8%)

  @Column({ type: 'bigint', default: 0 })
  @Min(0, { message: 'Refunded amount must be positive' })
  refunded_amount_cents!: number; // Total refunded amount

  // === PAYMENT METHOD DETAILS ===
  @Column({ type: 'jsonb', nullable: true })
  payment_method_details?: {
    // Credit/Debit Card
    card_last_four?: string;
    card_brand?: string; // visa, mastercard, amex, etc.
    card_exp_month?: number;
    card_exp_year?: number;
    card_fingerprint?: string; // Unique card identifier
    
    // Bank Transfer
    bank_name?: string;
    account_last_four?: string;
    routing_number?: string;
    
    // Digital Wallet
    wallet_type?: string; // apple_pay, google_pay, etc.
    wallet_transaction_id?: string;
    
    // Cash
    received_by?: string; // Expert who received cash
    receipt_number?: string;
  };

  // === BILLING INFORMATION ===
  @Column({ type: 'jsonb', nullable: true })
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

  // === PAYMENT PROCESSING ===
  @Column({ type: 'timestamp', nullable: true })
  authorized_at?: Date;

  @Column({ type: 'timestamp', nullable: true })
  captured_at?: Date;

  @Column({ type: 'timestamp', nullable: true })
  settled_at?: Date;

  @Column({ type: 'timestamp', nullable: true })
  failed_at?: Date;

  @Column({ type: 'timestamp', nullable: true })
  refunded_at?: Date;

  @Column({ type: 'text', nullable: true })
  @IsOptional()
  failure_reason?: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  @IsOptional()
  failure_code?: string; // Gateway-specific failure code

  // === GATEWAY RESPONSE ===
  @Column({ type: 'jsonb', nullable: true })
  gateway_response?: {
    gateway_transaction_id?: string;
    gateway_response_code?: string;
    gateway_message?: string;
    risk_score?: number;
    avs_result?: string; // Address verification result
    cvv_result?: string; // CVV verification result
    raw_response?: any; // Full gateway response
  };

  // === DISPUTE & CHARGEBACK ===
  @Column({ type: 'boolean', default: false })
  is_disputed!: boolean;

  @Column({ type: 'timestamp', nullable: true })
  disputed_at?: Date;

  @Column({ type: 'varchar', length: 100, nullable: true })
  @IsOptional()
  dispute_id?: string; // Gateway dispute ID

  @Column({ type: 'varchar', length: 50, nullable: true })
  @IsOptional()
  dispute_status?: string; // warning_needs_response, under_review, etc.

  @Column({ type: 'text', nullable: true })
  @IsOptional()
  dispute_reason?: string;

  // === REFUND DETAILS ===
  @Column({ type: 'varchar', length: 100, nullable: true })
  @IsOptional()
  refund_id?: string; // Gateway refund ID

  @Column({ type: 'text', nullable: true })
  @IsOptional()
  refund_reason?: string;

  @Column({ type: 'timestamp', nullable: true })
  refund_initiated_at?: Date;

  @Column({ type: 'integer', nullable: true })
  refunded_by_user_id?: number; // Admin who processed refund

  // === EXPERT PAYOUT (for expert payments) ===
  @Column({ type: 'integer', nullable: true })
  expert_id?: number; // Expert receiving payout

  @Column({ type: 'timestamp', nullable: true })
  payout_date?: Date;

  @Column({ type: 'varchar', length: 100, nullable: true })
  @IsOptional()
  payout_method?: string; // bank_transfer, paypal, etc.

  @Column({ type: 'jsonb', nullable: true })
  payout_details?: {
    bank_account_id?: string;
    paypal_email?: string;
    payout_transaction_id?: string;
    expected_arrival_date?: string;
    payout_status?: string;
  };

  // === METADATA & TRACKING ===
  @Column({ type: 'jsonb', nullable: true })
  metadata?: {
    ip_address?: string;
    user_agent?: string;
    device_fingerprint?: string;
    session_id?: string;
    source?: string; // web, mobile_app, etc.
    
    // Risk assessment
    risk_level?: 'low' | 'medium' | 'high';
    fraud_score?: number;
    
    // Business context
    booking_date?: string;
    service_category?: string;
    expert_name?: string;
    customer_notes?: string;
  };

  // === RECONCILIATION ===
  @Column({ type: 'boolean', default: false })
  is_reconciled!: boolean;

  @Column({ type: 'timestamp', nullable: true })
  reconciled_at?: Date;

  @Column({ type: 'varchar', length: 100, nullable: true })
  @IsOptional()
  reconciliation_reference?: string;

  // === TIMESTAMPS ===
  @CreateDateColumn()
  created_at!: Date;

  @UpdateDateColumn()
  updated_at!: Date;

  @Column({ type: 'timestamp', nullable: true })
  deleted_at?: Date;

  // === COMPUTED PROPERTIES ===
  get amount_dollars(): number {
    return this.amount_cents / 100;
  }

  get platform_fee_dollars(): number {
    return this.platform_fee_cents / 100;
  }

  get processing_fee_dollars(): number {
    return this.processing_fee_cents / 100;
  }

  get net_amount_dollars(): number {
    return this.net_amount_cents / 100;
  }

  get tax_amount_dollars(): number {
    return this.tax_amount_cents / 100;
  }

  get refunded_amount_dollars(): number {
    return this.refunded_amount_cents / 100;
  }

  get remaining_amount_dollars(): number {
    return (this.amount_cents - this.refunded_amount_cents) / 100;
  }

  get formatted_amount(): string {
    return `${this.currency} ${(this.amount_cents / 100).toFixed(2)}`;
  }

  get is_successful(): boolean {
    return this.status === PaymentStatus.SUCCEEDED;
  }

  get is_refundable(): boolean {
    return (
      this.is_successful &&
      this.refunded_amount_cents < this.amount_cents &&
      !this.is_disputed
    );
  }

  get card_display(): string | null {
    if (!this.payment_method_details?.card_last_four || !this.payment_method_details?.card_brand) {
      return null;
    }
    return `**** **** **** ${this.payment_method_details.card_last_four} (${this.payment_method_details.card_brand.toUpperCase()})`;
  }

  get payment_method_display(): string {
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

  get status_display(): string {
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
  generatePaymentId(): void {
    const year = new Date().getFullYear();
    const timestamp = Date.now().toString().slice(-8);
    this.payment_id = `PAY-${year}-${timestamp}`;
  }

  /**
   * Calculate platform fee based on amount
   */
  calculatePlatformFee(feeRate: number = 0.05): void {
    this.platform_fee_cents = Math.round(this.amount_cents * feeRate);
    this.calculateNetAmount();
  }

  /**
   * Calculate processing fee based on gateway
   */
  calculateProcessingFee(): void {
    // Stripe-like fee structure: 2.9% + 30¢
    if (this.payment_gateway === PaymentGateway.STRIPE) {
      this.processing_fee_cents = Math.round(this.amount_cents * 0.029) + 30;
    } else {
      this.processing_fee_cents = Math.round(this.amount_cents * 0.025); // Default 2.5%
    }
    this.calculateNetAmount();
  }

  /**
   * Calculate net amount after fees
   */
  calculateNetAmount(): void {
    this.net_amount_cents = this.amount_cents - this.platform_fee_cents - this.processing_fee_cents;
  }

  /**
   * Calculate tax amount
   */
  calculateTax(taxRate: number): void {
    this.tax_rate = taxRate;
    this.tax_amount_cents = Math.round(this.amount_cents * taxRate);
  }

  /**
   * Mark payment as succeeded
   */
  markSucceeded(transactionId?: string): void {
    this.status = PaymentStatus.SUCCEEDED;
    this.captured_at = new Date();
    if (transactionId) {
      this.transaction_id = transactionId;
    }
  }

  /**
   * Mark payment as failed
   */
  markFailed(reason?: string, code?: string): void {
    this.status = PaymentStatus.FAILED;
    this.failed_at = new Date();
    if (reason) this.failure_reason = reason;
    if (code) this.failure_code = code;
  }

  /**
   * Process refund
   */
  processRefund(refundAmountCents: number, reason?: string, refundId?: string): void {
    this.refunded_amount_cents += refundAmountCents;
    
    if (this.refunded_amount_cents >= this.amount_cents) {
      this.status = PaymentStatus.REFUNDED;
    } else {
      this.status = PaymentStatus.PARTIALLY_REFUNDED;
    }
    
    this.refunded_at = new Date();
    this.refund_initiated_at = new Date();
    
    if (reason) this.refund_reason = reason;
    if (refundId) this.refund_id = refundId;
  }

  /**
   * Mark as disputed
   */
  markDisputed(disputeId?: string, reason?: string): void {
    this.is_disputed = true;
    this.status = PaymentStatus.DISPUTED;
    this.disputed_at = new Date();
    if (disputeId) this.dispute_id = disputeId;
    if (reason) this.dispute_reason = reason;
  }

  /**
   * Get payment summary for frontend
   */
  toFrontendSummary(): any {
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
  toJSON(): Partial<Payment> {
    const { 
      payment_method_details, 
      billing_details, 
      gateway_response, 
      metadata,
      deleted_at,
      ...publicData 
    } = this;
    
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
}