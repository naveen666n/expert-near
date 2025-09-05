/**
 * Expert Near - Premium Booking Model
 * Comprehensive booking management system matching frontend workflow
 */

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
  ManyToOne,
  OneToMany,
  OneToOne,
  JoinColumn
} from 'typeorm';
import { IsOptional, IsEnum, IsNumber, Min, IsDateString } from 'class-validator';
import { User } from './User';
import { ExpertProfile } from './ExpertProfile';
import { Service } from './Service';
import { Payment } from './Payment';
import { Review } from './Review';

export enum BookingStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
  NO_SHOW = 'no_show',
  DISPUTED = 'disputed'
}

export enum BookingType {
  INSTANT = 'instant',
  SCHEDULED = 'scheduled',
  CONSULTATION = 'consultation',
  EMERGENCY = 'emergency'
}

export enum CancellationReason {
  CUSTOMER_REQUEST = 'customer_request',
  EXPERT_UNAVAILABLE = 'expert_unavailable',
  WEATHER = 'weather',
  EMERGENCY = 'emergency',
  NO_SHOW = 'no_show',
  TECHNICAL_ISSUE = 'technical_issue',
  OTHER = 'other'
}

export enum PaymentStatus {
  PENDING = 'pending',
  AUTHORIZED = 'authorized',
  PAID = 'paid',
  FAILED = 'failed',
  REFUNDED = 'refunded',
  PARTIALLY_REFUNDED = 'partially_refunded'
}

@Entity('bookings')
@Index(['customer_id'])
@Index(['expert_id'])
@Index(['service_id'])
@Index(['status'])
@Index(['booking_type'])
@Index(['scheduled_date'])
@Index(['created_at'])
export class Booking {
  @PrimaryGeneratedColumn()
  id!: number;

  // === RELATIONSHIPS ===
  @Column({ type: 'integer' })
  customer_id!: number;

  @ManyToOne(() => User, (user) => user.customer_bookings)
  @JoinColumn({ name: 'customer_id' })
  customer!: User;

  @Column({ type: 'integer' })
  expert_id!: number;

  @ManyToOne(() => User, (user) => user.expert_bookings)
  @JoinColumn({ name: 'expert_id' })
  expert!: User;

  @Column({ type: 'integer' })
  service_id!: number;

  @ManyToOne(() => Service, (service) => service.bookings)
  @JoinColumn({ name: 'service_id' })
  service!: Service;

  // === BOOKING IDENTIFICATION ===
  @Column({ type: 'varchar', length: 20, unique: true })
  booking_number!: string; // BK-2024-001234

  @Column({ type: 'varchar', length: 100, nullable: true })
  @IsOptional()
  external_reference?: string; // Customer's reference number

  // === BOOKING DETAILS ===
  @Column({
    type: 'enum',
    enum: BookingStatus,
    default: BookingStatus.PENDING
  })
  @IsEnum(BookingStatus, { message: 'Invalid booking status' })
  status!: BookingStatus;

  @Column({
    type: 'enum',
    enum: BookingType,
    default: BookingType.SCHEDULED
  })
  @IsEnum(BookingType, { message: 'Invalid booking type' })
  booking_type!: BookingType;

  @Column({ type: 'text' })
  description!: string; // Customer's description of what they need

  @Column({ type: 'text', nullable: true })
  @IsOptional()
  special_instructions?: string;

  // === SCHEDULING ===
  @Column({ type: 'timestamp' })
  @IsDateString({}, { message: 'Invalid scheduled date' })
  scheduled_date!: Date;

  @Column({ type: 'time', nullable: true })
  scheduled_start_time?: string; // "09:00:00"

  @Column({ type: 'time', nullable: true })
  scheduled_end_time?: string; // "12:00:00"

  @Column({ type: 'integer', nullable: true })
  @IsOptional()
  @Min(15, { message: 'Estimated duration must be at least 15 minutes' })
  estimated_duration_minutes?: number;

  @Column({ type: 'timestamp', nullable: true })
  actual_start_time?: Date;

  @Column({ type: 'timestamp', nullable: true })
  actual_end_time?: Date;

  // === LOCATION ===
  @Column({ type: 'point', nullable: true })
  @Index({ spatial: true })
  service_location?: string; // PostGIS point (longitude, latitude)

  @Column({ type: 'varchar', length: 500 })
  service_address!: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  service_city?: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  service_state?: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  service_postal_code?: string;

  @Column({ type: 'text', nullable: true })
  @IsOptional()
  location_notes?: string; // "Apartment 4B, Ring buzzer twice"

  // === PRICING ===
  @Column({ type: 'decimal', precision: 10, scale: 2 })
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'Invalid quoted price' })
  @Min(0, { message: 'Quoted price must be positive' })
  quoted_price!: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'Invalid final price' })
  @Min(0, { message: 'Final price must be positive' })
  final_price?: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'Invalid travel fee' })
  @Min(0, { message: 'Travel fee must be positive' })
  travel_fee?: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'Invalid materials cost' })
  @Min(0, { message: 'Materials cost must be positive' })
  materials_cost?: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'Invalid additional charges' })
  @Min(0, { message: 'Additional charges must be positive' })
  additional_charges?: number;

  @Column({ type: 'text', nullable: true })
  @IsOptional()
  additional_charges_description?: string;

  // === PAYMENT INFORMATION ===
  @Column({
    type: 'enum',
    enum: PaymentStatus,
    default: PaymentStatus.PENDING
  })
  @IsEnum(PaymentStatus, { message: 'Invalid payment status' })
  payment_status!: PaymentStatus;

  @Column({ type: 'boolean', default: false })
  requires_deposit!: boolean;

  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  @IsOptional()
  @Min(0, { message: 'Deposit percentage must be positive' })
  @Max(100, { message: 'Deposit percentage cannot exceed 100%' })
  deposit_percentage?: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'Invalid deposit amount' })
  @Min(0, { message: 'Deposit amount must be positive' })
  deposit_amount?: number;

  @Column({ type: 'boolean', default: false })
  deposit_paid!: boolean;

  // === MATERIALS & REQUIREMENTS ===
  @Column('text', { array: true, default: '{}' })
  required_materials!: string[]; // Materials customer needs to provide

  @Column('text', { array: true, default: '{}' })
  expert_materials!: string[]; // Materials expert will bring

  @Column('text', { array: true, default: '{}' })
  required_access!: string[]; // "Electricity", "Water", "Parking"

  @Column({ type: 'boolean', default: false })
  materials_purchased!: boolean;

  // === COMMUNICATION ===
  @Column({ type: 'jsonb', nullable: true })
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

  @Column({ type: 'text', nullable: true })
  @IsOptional()
  internal_notes?: string; // Expert's private notes

  @Column({ type: 'text', nullable: true })
  @IsOptional()
  customer_feedback?: string; // Customer's feedback during service

  // === COMPLETION & QUALITY ===
  @Column('text', { array: true, default: '{}' })
  completion_photos!: string[]; // Before/during/after photos

  @Column({ type: 'text', nullable: true })
  @IsOptional()
  work_summary?: string; // Summary of work completed

  @Column('text', { array: true, default: '{}' })
  completed_tasks!: string[]; // List of completed tasks

  @Column('text', { array: true, default: '{}' })
  follow_up_items!: string[]; // Items that need follow-up

  @Column({ type: 'integer', nullable: true })
  @IsOptional()
  @Min(0, { message: 'Warranty period must be positive' })
  warranty_period_days?: number;

  @Column({ type: 'date', nullable: true })
  warranty_expires_at?: Date;

  // === CANCELLATION ===
  @Column({ type: 'timestamp', nullable: true })
  cancelled_at?: Date;

  @Column({
    type: 'enum',
    enum: CancellationReason,
    nullable: true
  })
  @IsOptional()
  @IsEnum(CancellationReason, { message: 'Invalid cancellation reason' })
  cancellation_reason?: CancellationReason;

  @Column({ type: 'text', nullable: true })
  @IsOptional()
  cancellation_notes?: string;

  @Column({ type: 'integer', nullable: true })
  cancelled_by_user_id?: number; // Who cancelled the booking

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'Invalid cancellation fee' })
  @Min(0, { message: 'Cancellation fee must be positive' })
  cancellation_fee?: number;

  // === RATINGS & REVIEWS ===
  @Column({ type: 'decimal', precision: 3, scale: 2, nullable: true })
  @IsOptional()
  @Min(0, { message: 'Customer rating must be positive' })
  @Max(5, { message: 'Customer rating cannot exceed 5' })
  customer_rating?: number;

  @Column({ type: 'decimal', precision: 3, scale: 2, nullable: true })
  @IsOptional()
  @Min(0, { message: 'Expert rating must be positive' })
  @Max(5, { message: 'Expert rating cannot exceed 5' })
  expert_rating?: number; // Expert rates the customer

  @Column({ type: 'boolean', default: false })
  review_requested!: boolean;

  @Column({ type: 'boolean', default: false })
  review_completed!: boolean;

  // === EMERGENCY & PRIORITY ===
  @Column({ type: 'boolean', default: false })
  is_emergency!: boolean;

  @Column({ type: 'integer', default: 3 })
  @Min(1, { message: 'Priority must be between 1 and 5' })
  @Max(5, { message: 'Priority must be between 1 and 5' })
  priority_level!: number; // 1 = Low, 3 = Normal, 5 = Critical

  @Column({ type: 'text', nullable: true })
  @IsOptional()
  urgency_reason?: string;

  // === NOTIFICATIONS ===
  @Column({ type: 'timestamp', nullable: true })
  reminder_sent_at?: Date;

  @Column({ type: 'timestamp', nullable: true })
  confirmation_sent_at?: Date;

  @Column({ type: 'timestamp', nullable: true })
  completion_notification_sent_at?: Date;

  // === ANALYTICS ===
  @Column({ type: 'jsonb', nullable: true })
  booking_metrics?: {
    response_time_minutes?: number; // How long expert took to respond
    travel_time_minutes?: number; // Actual travel time
    setup_time_minutes?: number; // Time to set up
    actual_work_time_minutes?: number; // Actual work time
    cleanup_time_minutes?: number; // Time to clean up
    total_time_minutes?: number; // Total time on site
    
    // Quality metrics
    arrived_on_time?: boolean;
    completed_as_scheduled?: boolean;
    customer_satisfaction_score?: number;
    would_recommend?: boolean;
  };

  // === TIMESTAMPS ===
  @CreateDateColumn()
  created_at!: Date;

  @UpdateDateColumn()
  updated_at!: Date;

  @Column({ type: 'timestamp', nullable: true })
  confirmed_at?: Date;

  @Column({ type: 'timestamp', nullable: true })
  completed_at?: Date;

  @Column({ type: 'timestamp', nullable: true })
  deleted_at?: Date;

  // === RELATIONSHIPS ===
  @OneToMany(() => Payment, (payment) => payment.booking)
  payments?: Payment[];

  @OneToOne(() => Review, (review) => review.booking)
  review?: Review;

  // === COMPUTED PROPERTIES ===
  get total_amount(): number {
    let total = this.final_price || this.quoted_price;
    if (this.travel_fee) total += this.travel_fee;
    if (this.materials_cost) total += this.materials_cost;
    if (this.additional_charges) total += this.additional_charges;
    return Math.round(total * 100) / 100;
  }

  get duration_display(): string {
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

  get status_display(): string {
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

  get priority_display(): string {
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

  get can_be_cancelled(): boolean {
    const now = new Date();
    const scheduledTime = new Date(this.scheduled_date);
    const hoursDifference = (scheduledTime.getTime() - now.getTime()) / (1000 * 60 * 60);
    
    return (
      [BookingStatus.PENDING, BookingStatus.CONFIRMED].includes(this.status) &&
      hoursDifference > 2 // Can cancel up to 2 hours before
    );
  }

  get can_be_modified(): boolean {
    const now = new Date();
    const scheduledTime = new Date(this.scheduled_date);
    const hoursDifference = (scheduledTime.getTime() - now.getTime()) / (1000 * 60 * 60);
    
    return (
      [BookingStatus.PENDING, BookingStatus.CONFIRMED].includes(this.status) &&
      hoursDifference > 24 // Can modify up to 24 hours before
    );
  }

  get is_completed(): boolean {
    return this.status === BookingStatus.COMPLETED;
  }

  get needs_review(): boolean {
    return (
      this.is_completed &&
      !this.review_completed &&
      this.customer_rating === null
    );
  }

  // === METHODS ===

  /**
   * Generate unique booking number
   */
  generateBookingNumber(): void {
    const year = new Date().getFullYear();
    const timestamp = Date.now().toString().slice(-6);
    this.booking_number = `BK-${year}-${timestamp}`;
  }

  /**
   * Calculate deposit amount
   */
  calculateDeposit(): number {
    if (!this.requires_deposit || !this.deposit_percentage) {
      return 0;
    }
    return Math.round((this.quoted_price * this.deposit_percentage / 100) * 100) / 100;
  }

  /**
   * Update booking status with timestamp
   */
  updateStatus(newStatus: BookingStatus): void {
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
  calculateCancellationFee(): number {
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
  isOverdue(): boolean {
    const now = new Date();
    const scheduled = new Date(this.scheduled_date);
    
    return (
      scheduled < now &&
      [BookingStatus.PENDING, BookingStatus.CONFIRMED].includes(this.status)
    );
  }

  /**
   * Get frontend-compatible booking data
   */
  toFrontendCard(): any {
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
  toJSON(): Partial<Booking> {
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
}