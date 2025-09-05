/**
 * Expert Near - Premium Expert Profile Model
 * Comprehensive expert management matching the premium frontend design
 */

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
  OneToOne,
  OneToMany,
  ManyToMany,
  JoinColumn,
  JoinTable
} from 'typeorm';
import { IsOptional, IsEnum, IsNumber, Min, Max, IsUrl } from 'class-validator';
import { User } from './User';
import { Service } from './Service';
import { ServiceCategory } from './ServiceCategory';
import { Booking } from './Booking';

export enum ExpertStatus {
  PENDING_VERIFICATION = 'pending_verification',
  VERIFIED = 'verified',
  PREMIUM = 'premium',
  SUSPENDED = 'suspended',
  INACTIVE = 'inactive'
}

export enum VerificationLevel {
  BASIC = 'basic',
  STANDARD = 'standard',
  PREMIUM = 'premium',
  ELITE = 'elite'
}

export enum ResponseTimeLevel {
  INSTANT = 'instant', // < 5 minutes
  FAST = 'fast', // < 30 minutes
  MODERATE = 'moderate', // < 2 hours
  STANDARD = 'standard' // < 24 hours
}

@Entity('expert_profiles')
@Index(['user_id'], { unique: true })
@Index(['status', 'verification_level'])
@Index(['category_specializations'])
@Index(['service_radius_km'])
@Index(['average_rating'])
export class ExpertProfile {
  @PrimaryGeneratedColumn()
  id!: number;

  // === USER RELATIONSHIP ===
  @Column({ type: 'integer', unique: true })
  user_id!: number;

  @OneToOne(() => User, (user) => user.expert_profile)
  @JoinColumn({ name: 'user_id' })
  user!: User;

  // === PROFESSIONAL INFORMATION ===
  @Column({ type: 'varchar', length: 200, nullable: true })
  @IsOptional()
  business_name?: string;

  @Column({ type: 'text', nullable: true })
  @IsOptional()
  professional_summary?: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  @IsOptional()
  title?: string; // "Senior Plumber", "Master Electrician"

  @Column({ type: 'integer', nullable: true })
  @IsOptional()
  @Min(0, { message: 'Years of experience must be positive' })
  years_experience?: number;

  // === SPECIALIZATION & CATEGORIES ===
  @Column('integer', { array: true, default: '{}' })
  category_specializations!: number[]; // ServiceCategory IDs

  @ManyToMany(() => ServiceCategory, { cascade: false })
  @JoinTable({
    name: 'expert_categories',
    joinColumn: { name: 'expert_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'category_id', referencedColumnName: 'id' }
  })
  categories?: ServiceCategory[];

  @Column('text', { array: true, default: '{}' })
  skills!: string[]; // ["Plumbing", "Leak Detection", "Pipe Installation"]

  @Column('text', { array: true, default: '{}' })
  certifications!: string[]; // ["Licensed Plumber", "Gas Safe Certified"]

  @Column('text', { array: true, default: '{}' })
  languages!: string[]; // ["English", "Spanish", "French"]

  // === VERIFICATION & STATUS ===
  @Column({
    type: 'enum',
    enum: ExpertStatus,
    default: ExpertStatus.PENDING_VERIFICATION
  })
  @IsEnum(ExpertStatus, { message: 'Invalid expert status' })
  status!: ExpertStatus;

  @Column({
    type: 'enum',
    enum: VerificationLevel,
    default: VerificationLevel.BASIC
  })
  @IsEnum(VerificationLevel, { message: 'Invalid verification level' })
  verification_level!: VerificationLevel;

  @Column({ type: 'boolean', default: false })
  identity_verified!: boolean;

  @Column({ type: 'boolean', default: false })
  background_check_verified!: boolean;

  @Column({ type: 'boolean', default: false })
  credentials_verified!: boolean;

  @Column({ type: 'boolean', default: false })
  insurance_verified!: boolean;

  @Column({ type: 'timestamp', nullable: true })
  verification_completed_at?: Date;

  // === SERVICE AREA & AVAILABILITY ===
  @Column({ type: 'point', nullable: true })
  @Index({ spatial: true })
  service_location?: string; // PostGIS point (longitude, latitude)

  @Column({ type: 'varchar', length: 500, nullable: true })
  service_address?: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  service_city?: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  service_state?: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  service_postal_code?: string;

  @Column({ type: 'integer', default: 25 })
  @Min(1, { message: 'Service radius must be at least 1 km' })
  @Max(200, { message: 'Service radius cannot exceed 200 km' })
  service_radius_km!: number;

  @Column({ type: 'jsonb', nullable: true })
  availability_schedule?: {
    monday?: { start: string; end: string; available: boolean };
    tuesday?: { start: string; end: string; available: boolean };
    wednesday?: { start: string; end: string; available: boolean };
    thursday?: { start: string; end: string; available: boolean };
    friday?: { start: string; end: string; available: boolean };
    saturday?: { start: string; end: string; available: boolean };
    sunday?: { start: string; end: string; available: boolean };
    timezone?: string;
  };

  @Column({ type: 'boolean', default: true })
  is_available!: boolean;

  @Column({ type: 'timestamp', nullable: true })
  last_online_at?: Date;

  // === PRICING & BUSINESS ===
  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'Invalid hourly rate' })
  @Min(0, { message: 'Hourly rate must be positive' })
  hourly_rate?: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'Invalid minimum charge' })
  @Min(0, { message: 'Minimum charge must be positive' })
  minimum_charge?: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'Invalid call out fee' })
  @Min(0, { message: 'Call out fee must be positive' })
  call_out_fee?: number;

  @Column({ type: 'boolean', default: false })
  offers_free_quotes!: boolean;

  @Column({ type: 'boolean', default: false })
  offers_emergency_service!: boolean;

  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  @IsOptional()
  @Min(0, { message: 'Emergency rate multiplier must be positive' })
  emergency_rate_multiplier?: number; // 1.5 = 150% of normal rate

  // === PERFORMANCE METRICS ===
  @Column({ type: 'decimal', precision: 3, scale: 2, default: 0 })
  @Min(0, { message: 'Average rating must be positive' })
  @Max(5, { message: 'Average rating cannot exceed 5' })
  average_rating!: number;

  @Column({ type: 'integer', default: 0 })
  @Min(0, { message: 'Total reviews must be positive' })
  total_reviews!: number;

  @Column({ type: 'integer', default: 0 })
  @Min(0, { message: 'Total bookings must be positive' })
  total_bookings!: number;

  @Column({ type: 'integer', default: 0 })
  @Min(0, { message: 'Completed bookings must be positive' })
  completed_bookings!: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
  @Min(0, { message: 'Completion rate must be positive' })
  @Max(100, { message: 'Completion rate cannot exceed 100%' })
  completion_rate!: number; // Percentage

  @Column({
    type: 'enum',
    enum: ResponseTimeLevel,
    default: ResponseTimeLevel.STANDARD
  })
  @IsEnum(ResponseTimeLevel, { message: 'Invalid response time level' })
  response_time_level!: ResponseTimeLevel;

  @Column({ type: 'integer', default: 0 }) // in minutes
  @Min(0, { message: 'Average response time must be positive' })
  average_response_time_minutes!: number;

  // === FINANCIAL INFORMATION ===
  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  @Min(0, { message: 'Total earnings must be positive' })
  total_earnings!: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  @Min(0, { message: 'Monthly earnings must be positive' })
  monthly_earnings!: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 5.0 })
  @Min(0, { message: 'Commission rate must be positive' })
  @Max(100, { message: 'Commission rate cannot exceed 100%' })
  commission_rate!: number; // Platform commission percentage

  // === PREMIUM FEATURES ===
  @Column({ type: 'boolean', default: false })
  is_premium_expert!: boolean;

  @Column({ type: 'boolean', default: false })
  is_featured!: boolean;

  @Column({ type: 'boolean', default: false })
  is_top_rated!: boolean;

  @Column({ type: 'boolean', default: false })
  is_elite!: boolean;

  @Column({ type: 'integer', default: 0 })
  premium_badge_level!: number; // 0 = none, 1 = bronze, 2 = silver, 3 = gold, 4 = platinum

  // === MEDIA & PORTFOLIO ===
  @Column('text', { array: true, default: '{}' })
  portfolio_images!: string[]; // URLs to portfolio images

  @Column({ type: 'varchar', length: 500, nullable: true })
  @IsOptional()
  @IsUrl({}, { message: 'Invalid portfolio video URL' })
  portfolio_video_url?: string;

  @Column('text', { array: true, default: '{}' })
  before_after_images!: string[]; // Before/after work images

  @Column('text', { array: true, default: '{}' })
  certification_documents!: string[]; // URLs to certification documents

  // === BUSINESS CONFIGURATION ===
  @Column({ type: 'jsonb', nullable: true })
  business_settings?: {
    // Booking preferences
    auto_accept_bookings?: boolean;
    require_advance_booking_hours?: number;
    max_bookings_per_day?: number;
    buffer_time_between_bookings_minutes?: number;
    
    // Communication preferences
    preferred_contact_method?: 'phone' | 'email' | 'app' | 'sms';
    send_booking_confirmations?: boolean;
    send_completion_reminders?: boolean;
    
    // Service preferences
    travel_time_included?: boolean;
    materials_included_in_price?: boolean;
    warranty_period_days?: number;
    
    // Premium features
    priority_support?: boolean;
    dedicated_account_manager?: boolean;
    custom_branding?: boolean;
  };

  // === SEO & MARKETING ===
  @Column({ type: 'varchar', length: 200, nullable: true })
  @IsOptional()
  seo_title?: string;

  @Column({ type: 'text', nullable: true })
  @IsOptional()
  seo_description?: string;

  @Column('text', { array: true, default: '{}' })
  marketing_keywords!: string[];

  // === TIMESTAMPS ===
  @CreateDateColumn()
  created_at!: Date;

  @UpdateDateColumn()
  updated_at!: Date;

  @Column({ type: 'timestamp', nullable: true })
  deleted_at?: Date;

  // === RELATIONSHIPS ===
  @OneToMany(() => Service, (service) => service.expert)
  services?: Service[];

  @OneToMany(() => Booking, (booking) => booking.expert)
  bookings?: Booking[];

  // === COMPUTED PROPERTIES ===
  get display_rate(): string {
    if (this.hourly_rate) {
      return `$${this.hourly_rate}/hour`;
    }
    if (this.minimum_charge) {
      return `From $${this.minimum_charge}`;
    }
    return 'Contact for pricing';
  }

  get verification_badge(): string | null {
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

  get premium_badge(): string | null {
    if (this.is_elite) return 'ELITE';
    if (this.is_top_rated) return 'TOP RATED';
    if (this.is_premium_expert) return 'PREMIUM';
    if (this.is_featured) return 'FEATURED';
    return null;
  }

  get response_time_display(): string {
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

  get completion_rate_display(): string {
    return `${this.completion_rate.toFixed(1)}%`;
  }

  get experience_display(): string {
    if (!this.years_experience) return 'New to platform';
    if (this.years_experience === 1) return '1 year experience';
    return `${this.years_experience} years experience`;
  }

  // === METHODS ===

  /**
   * Update expert metrics from aggregated data
   */
  updateMetrics(stats: {
    average_rating?: number;
    total_reviews?: number;
    total_bookings?: number;
    completed_bookings?: number;
    total_earnings?: number;
    monthly_earnings?: number;
    average_response_time_minutes?: number;
  }): void {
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
  updateResponseTimeLevel(): void {
    if (this.average_response_time_minutes <= 5) {
      this.response_time_level = ResponseTimeLevel.INSTANT;
    } else if (this.average_response_time_minutes <= 30) {
      this.response_time_level = ResponseTimeLevel.FAST;
    } else if (this.average_response_time_minutes <= 120) {
      this.response_time_level = ResponseTimeLevel.MODERATE;
    } else {
      this.response_time_level = ResponseTimeLevel.STANDARD;
    }
  }

  /**
   * Check if expert is within service radius of location
   */
  isWithinServiceArea(latitude: number, longitude: number): boolean {
    // This would typically use PostGIS functions in a real query
    // For now, return true - actual implementation would be in service layer
    return true;
  }

  /**
   * Check if expert is available for booking
   */
  canAcceptBooking(): boolean {
    return (
      this.is_available &&
      this.status === ExpertStatus.VERIFIED &&
      !this.user?.deleted_at &&
      this.user?.is_active
    );
  }

  /**
   * Get frontend-compatible expert card data
   */
  toFrontendCard(): any {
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
  toJSON(): Partial<ExpertProfile> {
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
}