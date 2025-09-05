/**
 * Expert Near - Premium Service Model
 * Individual service offerings by experts matching frontend design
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
  JoinColumn
} from 'typeorm';
import { IsOptional, Length, IsEnum, IsNumber, Min, Max } from 'class-validator';
import { User } from './User';
import { ExpertProfile } from './ExpertProfile';
import { ServiceCategory } from './ServiceCategory';
import { Booking } from './Booking';
import { Review } from './Review';

export enum ServiceStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  PENDING_APPROVAL = 'pending_approval',
  SUSPENDED = 'suspended'
}

export enum ServiceType {
  ON_SITE = 'on_site',
  REMOTE = 'remote',
  HYBRID = 'hybrid'
}

export enum PricingType {
  FIXED = 'fixed',
  HOURLY = 'hourly',
  QUOTE_BASED = 'quote_based',
  PACKAGE = 'package'
}

export enum DurationUnit {
  MINUTES = 'minutes',
  HOURS = 'hours',
  DAYS = 'days',
  WEEKS = 'weeks'
}

@Entity('services')
@Index(['expert_id'])
@Index(['category_id'])
@Index(['status'])
@Index(['service_type'])
@Index(['pricing_type'])
@Index(['average_rating'])
@Index(['is_featured'])
export class Service {
  @PrimaryGeneratedColumn()
  id!: number;

  // === RELATIONSHIPS ===
  @Column({ type: 'integer' })
  expert_id!: number;

  @ManyToOne(() => ExpertProfile, (expert) => expert.services)
  @JoinColumn({ name: 'expert_id' })
  expert!: ExpertProfile;

  @Column({ type: 'integer' })
  category_id!: number;

  @ManyToOne(() => ServiceCategory, (category) => category.services)
  @JoinColumn({ name: 'category_id' })
  category!: ServiceCategory;

  // === BASIC INFORMATION ===
  @Column({ type: 'varchar', length: 200 })
  @Length(5, 200, { message: 'Service title must be between 5 and 200 characters' })
  title!: string;

  @Column({ type: 'varchar', length: 250, unique: true })
  @Length(5, 250, { message: 'Service slug must be between 5 and 250 characters' })
  slug!: string;

  @Column({ type: 'text' })
  @Length(20, 2000, { message: 'Service description must be between 20 and 2000 characters' })
  description!: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  @IsOptional()
  @Length(10, 500, { message: 'Short description must be between 10 and 500 characters' })
  short_description?: string;

  // === SERVICE CLASSIFICATION ===
  @Column({
    type: 'enum',
    enum: ServiceStatus,
    default: ServiceStatus.PENDING_APPROVAL
  })
  @IsEnum(ServiceStatus, { message: 'Invalid service status' })
  status!: ServiceStatus;

  @Column({
    type: 'enum',
    enum: ServiceType,
    default: ServiceType.ON_SITE
  })
  @IsEnum(ServiceType, { message: 'Invalid service type' })
  service_type!: ServiceType;

  @Column({
    type: 'enum',
    enum: PricingType,
    default: PricingType.HOURLY
  })
  @IsEnum(PricingType, { message: 'Invalid pricing type' })
  pricing_type!: PricingType;

  // === PRICING INFORMATION ===
  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'Invalid base price' })
  @Min(0, { message: 'Base price must be positive' })
  base_price?: number;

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
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'Invalid maximum price' })
  @Min(0, { message: 'Maximum price must be positive' })
  maximum_price?: number;

  @Column({ type: 'varchar', length: 100, nullable: true })
  @IsOptional()
  price_display?: string; // "From $150", "Starting at $200/hour"

  // === DURATION & SCHEDULING ===
  @Column({ type: 'integer', nullable: true })
  @IsOptional()
  @Min(1, { message: 'Estimated duration must be positive' })
  estimated_duration?: number;

  @Column({
    type: 'enum',
    enum: DurationUnit,
    default: DurationUnit.HOURS
  })
  @IsEnum(DurationUnit, { message: 'Invalid duration unit' })
  duration_unit!: DurationUnit;

  @Column({ type: 'integer', nullable: true })
  @IsOptional()
  @Min(0, { message: 'Preparation time must be positive' })
  preparation_time_minutes?: number;

  @Column({ type: 'integer', nullable: true })
  @IsOptional()
  @Min(0, { message: 'Buffer time must be positive' })
  buffer_time_minutes?: number;

  // === AVAILABILITY & BOOKING ===
  @Column({ type: 'boolean', default: true })
  is_bookable!: boolean;

  @Column({ type: 'boolean', default: false })
  requires_consultation!: boolean;

  @Column({ type: 'boolean', default: false })
  auto_accept_booking!: boolean;

  @Column({ type: 'integer', nullable: true })
  @IsOptional()
  @Min(1, { message: 'Advance booking hours must be positive' })
  advance_booking_hours?: number; // Minimum hours in advance

  @Column({ type: 'integer', nullable: true })
  @IsOptional()
  @Min(1, { message: 'Max advance booking days must be positive' })
  max_advance_booking_days?: number; // Maximum days in advance

  // === SERVICE FEATURES ===
  @Column('text', { array: true, default: '{}' })
  included_features!: string[]; // What's included in the service

  @Column('text', { array: true, default: '{}' })
  excluded_features!: string[]; // What's not included

  @Column('text', { array: true, default: '{}' })
  required_materials!: string[]; // Materials customer needs to provide

  @Column('text', { array: true, default: '{}' })
  included_materials!: string[]; // Materials expert provides

  @Column('text', { array: true, default: '{}' })
  service_tags!: string[]; // Searchable tags

  // === MEDIA & PORTFOLIO ===
  @Column('text', { array: true, default: '{}' })
  service_images!: string[]; // Service-specific images

  @Column({ type: 'varchar', length: 500, nullable: true })
  @IsOptional()
  featured_image?: string;

  @Column('text', { array: true, default: '{}' })
  portfolio_examples!: string[]; // Before/after, completed work examples

  @Column({ type: 'varchar', length: 500, nullable: true })
  @IsOptional()
  video_url?: string;

  // === LOCATION & TRAVEL ===
  @Column({ type: 'boolean', default: false })
  travel_included!: boolean;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'Invalid travel fee' })
  @Min(0, { message: 'Travel fee must be positive' })
  travel_fee_per_km?: number;

  @Column({ type: 'integer', nullable: true })
  @IsOptional()
  @Min(1, { message: 'Max travel distance must be positive' })
  max_travel_distance_km?: number;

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

  @Column({ type: 'integer', default: 0 })
  @Min(0, { message: 'View count must be positive' })
  view_count!: number;

  @Column({ type: 'integer', default: 0 })
  @Min(0, { message: 'Inquiry count must be positive' })
  inquiry_count!: number;

  // === PREMIUM FEATURES ===
  @Column({ type: 'boolean', default: false })
  is_featured!: boolean;

  @Column({ type: 'boolean', default: false })
  is_premium!: boolean;

  @Column({ type: 'boolean', default: false })
  is_popular!: boolean;

  @Column({ type: 'boolean', default: false })
  is_trending!: boolean;

  @Column({ type: 'integer', default: 0 })
  @Min(0, { message: 'Featured priority must be positive' })
  featured_priority!: number; // Higher number = higher priority

  // === BUSINESS CONFIGURATION ===
  @Column({ type: 'jsonb', nullable: true })
  business_settings?: {
    // Booking settings
    instant_booking?: boolean;
    require_deposit?: boolean;
    deposit_percentage?: number;
    cancellation_policy?: 'flexible' | 'moderate' | 'strict';
    cancellation_fee_percentage?: number;
    
    // Service delivery
    warranty_period_days?: number;
    follow_up_included?: boolean;
    satisfaction_guarantee?: boolean;
    
    // Pricing modifiers
    weekend_rate_multiplier?: number;
    holiday_rate_multiplier?: number;
    emergency_rate_multiplier?: number;
    
    // Additional options
    photo_documentation?: boolean;
    progress_updates?: boolean;
    cleanup_included?: boolean;
  };

  // === SEO & DISCOVERABILITY ===
  @Column({ type: 'varchar', length: 200, nullable: true })
  @IsOptional()
  meta_title?: string;

  @Column({ type: 'text', nullable: true })
  @IsOptional()
  meta_description?: string;

  @Column('text', { array: true, default: '{}' })
  seo_keywords!: string[];

  @Column({ type: 'integer', default: 0 })
  @Min(0, { message: 'Sort order must be positive' })
  sort_order!: number;

  // === TIMESTAMPS ===
  @CreateDateColumn()
  created_at!: Date;

  @UpdateDateColumn()
  updated_at!: Date;

  @Column({ type: 'timestamp', nullable: true })
  approved_at?: Date;

  @Column({ type: 'timestamp', nullable: true })
  deleted_at?: Date;

  @Column({ type: 'text', nullable: true })
  status_change_reason?: string;

  @Column({ type: 'timestamp', nullable: true })
  status_changed_at?: Date;

  @Column({ type: 'integer', nullable: true })
  status_changed_by?: number;

  // === RELATIONSHIPS ===
  @OneToMany(() => Booking, (booking) => booking.service)
  bookings?: Booking[];

  @OneToMany(() => Review, (review) => review.service)
  reviews?: Review[];

  // === COMPUTED PROPERTIES ===
  get display_price(): string {
    if (this.price_display) {
      return this.price_display;
    }
    
    switch (this.pricing_type) {
      case PricingType.FIXED:
        return this.base_price ? `$${this.base_price}` : 'Contact for pricing';
      case PricingType.HOURLY:
        return this.hourly_rate ? `$${this.hourly_rate}/hour` : 'Contact for pricing';
      case PricingType.QUOTE_BASED:
        return 'Custom quote';
      case PricingType.PACKAGE:
        return this.base_price ? `From $${this.base_price}` : 'Package pricing';
      default:
        return 'Contact for pricing';
    }
  }

  get duration_display(): string {
    if (!this.estimated_duration) return 'Duration varies';
    
    const duration = this.estimated_duration;
    const unit = this.duration_unit;
    
    if (duration === 1) {
      return `${duration} ${unit.slice(0, -1)}`; // Remove 's' for singular
    }
    return `${duration} ${unit}`;
  }

  get completion_rate(): number {
    return this.total_bookings > 0 
      ? (this.completed_bookings / this.total_bookings) * 100 
      : 0;
  }

  get is_active(): boolean {
    return this.status === ServiceStatus.ACTIVE && this.is_bookable;
  }

  get premium_badge(): string | null {
    if (this.is_trending) return 'TRENDING';
    if (this.is_popular) return 'POPULAR';
    if (this.is_premium) return 'PREMIUM';
    if (this.is_featured) return 'FEATURED';
    return null;
  }

  get rating_display(): string {
    if (this.total_reviews === 0) return 'No reviews yet';
    return `${this.average_rating.toFixed(1)} ⭐ (${this.total_reviews} review${this.total_reviews === 1 ? '' : 's'})`;
  }

  // === METHODS ===

  /**
   * Generate service slug from title
   */
  generateSlug(): void {
    if (!this.slug && this.title) {
      const expertName = this.expert?.user?.first_name || 'expert';
      this.slug = `${this.title}-${expertName}-${Date.now()}`
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
    }
  }

  /**
   * Update service metrics from aggregated data
   */
  updateMetrics(stats: {
    average_rating?: number;
    total_reviews?: number;
    total_bookings?: number;
    completed_bookings?: number;
    view_count?: number;
    inquiry_count?: number;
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
    }
    if (stats.view_count !== undefined) {
      this.view_count = stats.view_count;
    }
    if (stats.inquiry_count !== undefined) {
      this.inquiry_count = stats.inquiry_count;
    }
  }

  /**
   * Calculate total price including extras
   */
  calculatePrice(options: {
    hours?: number;
    includeTravel?: boolean;
    travelDistance?: number;
    isWeekend?: boolean;
    isEmergency?: boolean;
  } = {}): number {
    let basePrice = 0;

    // Calculate base price based on pricing type
    switch (this.pricing_type) {
      case PricingType.FIXED:
        basePrice = this.base_price || 0;
        break;
      case PricingType.HOURLY:
        basePrice = (this.hourly_rate || 0) * (options.hours || 1);
        break;
      case PricingType.PACKAGE:
        basePrice = this.base_price || 0;
        break;
      default:
        return 0; // Quote-based pricing
    }

    // Apply minimum charge if applicable
    if (this.minimum_charge && basePrice < this.minimum_charge) {
      basePrice = this.minimum_charge;
    }

    // Add travel fees
    if (options.includeTravel && this.travel_fee_per_km && options.travelDistance) {
      basePrice += this.travel_fee_per_km * options.travelDistance;
    }

    // Apply rate multipliers
    if (options.isWeekend && this.business_settings?.weekend_rate_multiplier) {
      basePrice *= this.business_settings.weekend_rate_multiplier;
    }

    if (options.isEmergency && this.business_settings?.emergency_rate_multiplier) {
      basePrice *= this.business_settings.emergency_rate_multiplier;
    }

    return Math.round(basePrice * 100) / 100; // Round to 2 decimal places
  }

  /**
   * Check if service can be booked
   */
  canBeBooked(): boolean {
    return (
      this.is_active &&
      this.expert?.canAcceptBooking() &&
      !this.deleted_at
    );
  }

  /**
   * Get frontend-compatible service card data
   */
  toFrontendCard(): any {
    return {
      id: this.id,
      title: this.title,
      slug: this.slug,
      description: this.short_description || this.description.substring(0, 150) + '...',
      price: this.display_price,
      duration: this.duration_display,
      rating: this.average_rating,
      total_reviews: this.total_reviews,
      rating_display: this.rating_display,
      completion_rate: this.completion_rate,
      premium_badge: this.premium_badge,
      featured_image: this.featured_image,
      service_images: this.service_images.slice(0, 3),
      service_type: this.service_type,
      pricing_type: this.pricing_type,
      category: this.category?.name,
      expert: {
        id: this.expert?.id,
        name: this.expert?.user?.full_name,
        avatar: this.expert?.user?.avatar_url,
        rating: this.expert?.average_rating,
        location: this.expert?.service_city
      },
      features: this.included_features.slice(0, 5),
      is_bookable: this.is_bookable,
      is_featured: this.is_featured,
      is_premium: this.is_premium,
      is_popular: this.is_popular,
      requires_consultation: this.requires_consultation,
      auto_accept: this.auto_accept_booking,
      view_count: this.view_count
    };
  }

  /**
   * Get frontend-compatible service detail data
   */
  toFrontendDetail(): any {
    return {
      id: this.id,
      title: this.title,
      slug: this.slug,
      description: this.description,
      short_description: this.short_description,
      
      // Pricing
      pricing_type: this.pricing_type,
      base_price: this.base_price,
      hourly_rate: this.hourly_rate,
      minimum_charge: this.minimum_charge,
      maximum_price: this.maximum_price,
      display_price: this.display_price,
      
      // Service details
      service_type: this.service_type,
      duration_value: this.duration_value,
      duration_unit: this.duration_unit,
      duration_display: this.duration_display,
      estimated_duration: this.estimated_duration,
      
      // Location
      location: {
        address: this.location_address,
        city: this.location_city,
        state: this.location_state,
        country: this.location_country,
        postal_code: this.location_postal_code,
        coordinates: {
          latitude: this.location_latitude,
          longitude: this.location_longitude
        }
      },
      service_radius: this.service_radius,
      
      // Features
      features: {
        is_bookable: this.is_bookable,
        instant_booking: this.instant_booking,
        has_guarantee: this.has_guarantee,
        includes_materials: this.includes_materials,
        travel_included: this.travel_included,
        requires_consultation: this.requires_consultation,
        auto_accept: this.auto_accept_booking
      },
      
      // Materials and requirements
      required_materials: this.required_materials,
      included_materials: this.included_materials,
      service_tags: this.service_tags,
      
      // Media
      featured_image: this.featured_image,
      service_images: this.service_images,
      portfolio_examples: this.portfolio_examples,
      video_url: this.video_url,
      
      // Performance metrics
      average_rating: this.average_rating,
      total_reviews: this.total_reviews,
      total_bookings: this.total_bookings,
      completed_bookings: this.completed_bookings,
      completion_rate: this.completion_rate,
      rating_display: this.rating_display,
      
      // Status and badges
      status: this.status,
      is_featured: this.is_featured,
      is_popular: this.is_popular,
      is_trending: this.is_trending,
      is_premium: this.is_premium,
      premium_badge: this.premium_badge,
      
      // Expert information
      expert: {
        id: this.expert?.id,
        name: this.expert?.user?.full_name,
        avatar: this.expert?.user?.avatar_url,
        rating: this.expert?.average_rating,
        total_reviews: this.expert?.total_reviews,
        location: this.expert?.service_city,
        verified: this.expert?.is_verified,
        premium: this.expert?.is_premium,
        years_experience: this.expert?.years_experience
      },
      
      // Category
      category: {
        id: this.category?.id,
        name: this.category?.name,
        slug: this.category?.slug,
        icon: this.category?.icon_url
      },
      
      // Booking settings
      advance_booking_days: this.advance_booking_days,
      terms_conditions: this.terms_conditions,
      cancellation_policy: this.cancellation_policy,
      
      // Travel details
      travel_fee_per_km: this.travel_fee_per_km,
      max_travel_distance_km: this.max_travel_distance_km,
      
      // Analytics
      view_count: this.view_count,
      inquiry_count: this.inquiry_count,
      popularity_score: this.popularity_score,
      
      // Timestamps
      created_at: this.created_at,
      updated_at: this.updated_at,
      approved_at: this.approved_at
    };
  }

  /**
   * Convert to JSON (exclude sensitive fields)
   */
  toJSON(): Partial<Service> {
    const { deleted_at, business_settings, ...publicData } = this;
    return {
      ...publicData,
      display_price: this.display_price,
      duration_display: this.duration_display,
      completion_rate: this.completion_rate,
      premium_badge: this.premium_badge,
      rating_display: this.rating_display
    };
  }
}