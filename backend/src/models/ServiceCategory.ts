/**
 * Expert Near - Premium Service Category Model
 * Hierarchical service categorization matching the premium frontend design
 */

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
  OneToMany,
  ManyToOne,
  JoinColumn
} from 'typeorm';
import { IsOptional, Length, IsEnum, IsNumber, Min, Max } from 'class-validator';
import { Service } from './Service';

export enum CategoryStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  COMING_SOON = 'coming_soon'
}

export enum CategoryType {
  PREMIUM_HOME = 'premium_home',
  INSTANT_PRO = 'instant_pro', 
  EXPERT_CONSULT = 'expert_consult',
  DIGITAL_ELITE = 'digital_elite'
}

@Entity('service_categories')
@Index(['slug'], { unique: true })
@Index(['status', 'is_premium'])
@Index(['parent_id'])
@Index(['sort_order'])
export class ServiceCategory {
  @PrimaryGeneratedColumn()
  id!: number;

  // === BASIC INFORMATION ===
  @Column({ type: 'varchar', length: 200 })
  @Length(2, 200, { message: 'Category name must be between 2 and 200 characters' })
  name!: string;

  @Column({ type: 'varchar', length: 200, unique: true })
  @Length(2, 200, { message: 'Category slug must be between 2 and 200 characters' })
  slug!: string;

  @Column({ type: 'text', nullable: true })
  @IsOptional()
  description?: string;

  @Column({ type: 'text', nullable: true })
  @IsOptional()
  short_description?: string;

  // === VISUAL DESIGN (matching frontend) ===
  @Column({ type: 'varchar', length: 50, nullable: true })
  @IsOptional()
  icon?: string; // Emoji or icon identifier (🏠, ⚡, 🔧, 📱)

  @Column({ type: 'varchar', length: 50, nullable: true })
  @IsOptional()
  color?: string; // primary, secondary, purple, orange (matching frontend colors)

  @Column({ type: 'varchar', length: 500, nullable: true })
  @IsOptional()
  image_url?: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  @IsOptional()
  banner_url?: string;

  // === CATEGORIZATION ===
  @Column({
    type: 'enum',
    enum: CategoryType,
    nullable: true
  })
  @IsOptional()
  @IsEnum(CategoryType)
  category_type?: CategoryType;

  // Hierarchical structure (parent/child categories)
  @Column({ type: 'integer', nullable: true })
  @IsOptional()
  parent_id?: number;

  @ManyToOne(() => ServiceCategory, (category) => category.children, { nullable: true })
  @JoinColumn({ name: 'parent_id' })
  parent?: ServiceCategory;

  @OneToMany(() => ServiceCategory, (category) => category.parent)
  children?: ServiceCategory[];

  // === PRICING (matching frontend premium structure) ===
  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'Invalid price range minimum' })
  @Min(0, { message: 'Price range minimum must be positive' })
  price_range_min?: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'Invalid price range maximum' })
  @Min(0, { message: 'Price range maximum must be positive' })
  price_range_max?: number;

  @Column({ type: 'varchar', length: 50, nullable: true })
  @IsOptional()
  price_display?: string; // "From $200", "Starting at $150"

  // === PREMIUM FEATURES ===
  @Column({ type: 'boolean', default: false })
  is_premium!: boolean;

  @Column({ type: 'boolean', default: true })
  is_featured!: boolean;

  @Column({ type: 'boolean', default: false })
  is_trending!: boolean;

  @Column({ type: 'boolean', default: false })
  is_popular!: boolean;

  // === METRICS (matching frontend stats) ===
  @Column({ type: 'decimal', precision: 3, scale: 2, default: 0 })
  @Min(0, { message: 'Average rating must be positive' })
  @Max(5, { message: 'Average rating cannot exceed 5' })
  average_rating!: number;

  @Column({ type: 'integer', default: 0 })
  @Min(0, { message: 'Total services must be positive' })
  total_services!: number;

  @Column({ type: 'integer', default: 0 })
  @Min(0, { message: 'Total bookings must be positive' })
  total_bookings!: number;

  @Column({ type: 'integer', default: 0 })
  @Min(0, { message: 'Total reviews must be positive' })
  total_reviews!: number;

  // === BUSINESS CONFIGURATION ===
  @Column({ type: 'decimal', precision: 5, scale: 2, default: 5.0 })
  @Min(0, { message: 'Commission rate must be positive' })
  @Max(100, { message: 'Commission rate cannot exceed 100%' })
  commission_rate!: number; // Platform commission percentage

  @Column({ type: 'integer', default: 60 })
  @Min(15, { message: 'Default service duration must be at least 15 minutes' })
  default_duration_minutes!: number;

  @Column({ type: 'boolean', default: true })
  requires_location!: boolean;

  @Column({ type: 'boolean', default: false })
  supports_online_service!: boolean;

  // === SEO & MARKETING ===
  @Column({ type: 'varchar', length: 200, nullable: true })
  @IsOptional()
  meta_title?: string;

  @Column({ type: 'text', nullable: true })
  @IsOptional()
  meta_description?: string;

  @Column('text', { array: true, default: '{}' })
  keywords!: string[];

  // === ORGANIZATION ===
  @Column({ type: 'integer', default: 0 })
  @Min(0, { message: 'Sort order must be positive' })
  sort_order!: number;

  @Column({
    type: 'enum',
    enum: CategoryStatus,
    default: CategoryStatus.ACTIVE
  })
  @IsEnum(CategoryStatus, { message: 'Invalid category status' })
  status!: CategoryStatus;

  // === CONFIGURATION ===
  @Column({ type: 'jsonb', nullable: true })
  configuration?: {
    // Service area restrictions
    service_radius_km?: number;
    max_experts_per_area?: number;
    
    // Booking restrictions
    min_advance_booking_hours?: number;
    max_advance_booking_days?: number;
    
    // Requirements
    required_certifications?: string[];
    required_equipment?: string[];
    
    // Premium features
    priority_booking?: boolean;
    express_service?: boolean;
    white_glove_service?: boolean;
    
    // Analytics tracking
    track_completion_time?: boolean;
    track_customer_satisfaction?: boolean;
    track_repeat_bookings?: boolean;
  };

  // === TIMESTAMPS ===
  @CreateDateColumn()
  created_at!: Date;

  @UpdateDateColumn()
  updated_at!: Date;

  @Column({ type: 'timestamp', nullable: true })
  deleted_at?: Date;

  // === RELATIONSHIPS ===
  @OneToMany(() => Service, (service) => service.category)
  services?: Service[];

  // === COMPUTED PROPERTIES ===
  get display_price(): string {
    if (this.price_display) {
      return this.price_display;
    }
    if (this.price_range_min && this.price_range_max) {
      return `$${this.price_range_min} - $${this.price_range_max}`;
    }
    if (this.price_range_min) {
      return `From $${this.price_range_min}`;
    }
    return 'Contact for pricing';
  }

  get premium_badge(): string | null {
    if (this.is_popular) return 'POPULAR';
    if (this.is_trending) return 'TRENDING';
    if (this.is_premium) return 'PREMIUM';
    if (this.is_featured) return 'FEATURED';
    return null;
  }

  get metrics_display(): string {
    const parts = [];
    if (this.average_rating > 0) {
      parts.push(`${this.average_rating.toFixed(1)}⭐`);
    }
    if (this.total_bookings > 0) {
      parts.push(`${this.total_bookings.toLocaleString()}+ jobs`);
    }
    return parts.join(' • ');
  }

  get is_active(): boolean {
    return this.status === CategoryStatus.ACTIVE;
  }

  get hierarchy_level(): number {
    let level = 0;
    let current = this.parent;
    while (current) {
      level++;
      current = current.parent;
    }
    return level;
  }

  // === METHODS ===

  /**
   * Update metrics from aggregated data
   */
  updateMetrics(stats: {
    average_rating?: number;
    total_services?: number;
    total_bookings?: number;
    total_reviews?: number;
  }): void {
    if (stats.average_rating !== undefined) {
      this.average_rating = Math.round(stats.average_rating * 100) / 100;
    }
    if (stats.total_services !== undefined) {
      this.total_services = stats.total_services;
    }
    if (stats.total_bookings !== undefined) {
      this.total_bookings = stats.total_bookings;
    }
    if (stats.total_reviews !== undefined) {
      this.total_reviews = stats.total_reviews;
    }
  }

  /**
   * Generate category slug from name
   */
  generateSlug(): void {
    if (!this.slug && this.name) {
      this.slug = this.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
    }
  }

  /**
   * Get full hierarchy path
   */
  getFullPath(): string {
    const path = [this.name];
    let current = this.parent;
    while (current) {
      path.unshift(current.name);
      current = current.parent;
    }
    return path.join(' > ');
  }

  /**
   * Check if category can accept new bookings
   */
  canAcceptBookings(): boolean {
    return (
      this.is_active &&
      this.total_services > 0 &&
      (!this.configuration?.max_experts_per_area || this.total_services < this.configuration.max_experts_per_area)
    );
  }

  /**
   * Get frontend-compatible data structure
   */
  toFrontendFormat(): any {
    return {
      id: this.id,
      name: this.name,
      slug: this.slug,
      description: this.short_description || this.description,
      icon: this.icon,
      color: this.color,
      price: this.display_price,
      metrics: this.metrics_display,
      badge: this.premium_badge,
      is_premium: this.is_premium,
      is_popular: this.is_popular,
      is_trending: this.is_trending,
      category_type: this.category_type,
      image_url: this.image_url,
      total_services: this.total_services,
      average_rating: this.average_rating
    };
  }

  /**
   * Convert to JSON (exclude internal fields)
   */
  toJSON(): object {
    return {
      id: this.id,
      name: this.name,
      description: this.description,
      icon: this.icon,
      status: this.status,
      sort_order: this.sort_order,
      createdAt: this.created_at,
      updatedAt: this.updated_at
    };
  }
}