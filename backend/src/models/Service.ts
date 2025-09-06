/**
 * Expert Near - Service Model (Simplified)
 * Individual service offerings by experts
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
import { IsOptional, Length, IsEnum, IsNumber, Min, Max } from 'class-validator';
import { User } from './User';
import { ServiceCategory } from './ServiceCategory';

export enum ServiceStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  PENDING_APPROVAL = 'pending_approval',
  SUSPENDED = 'suspended'
}

export enum ServiceType {
  PREMIUM_HOME = 'premium_home',
  INSTANT_PRO = 'instant_pro',
  EXPERT_CONSULT = 'expert_consult',
  DIGITAL_ELITE = 'digital_elite',
  ON_SITE = 'on_site',
  REMOTE = 'remote',
  HYBRID = 'hybrid'
}

export enum PricingType {
  FIXED = 'fixed',
  HOURLY = 'hourly',
  CONSULTATION = 'consultation',
  QUOTE_REQUIRED = 'quote_required',
  PACKAGE = 'package'
}

export enum DurationUnit {
  MINUTES = 'minutes',
  HOURS = 'hours',
  DAYS = 'days'
}

@Entity('services')
@Index(['status', 'featured'])
@Index(['categoryId', 'status'])
@Index(['providerId', 'status'])
export class Service {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ length: 200 })
  @Length(3, 200, { message: 'Title must be between 3 and 200 characters' })
  title!: string;

  @Column('text')
  @Length(10, 2000, { message: 'Description must be between 10 and 2000 characters' })
  description!: string;

  @Column({ name: 'short_description', length: 300, nullable: true })
  @IsOptional()
  @Length(10, 300, { message: 'Short description must be between 10 and 300 characters' })
  shortDescription?: string;

  // Provider relationship
  @Column({ name: 'provider_id' })
  providerId!: string;

  @ManyToOne(() => User, { eager: false })
  @JoinColumn({ name: 'provider_id' })
  provider!: User;

  // Category relationship
  @Column({ name: 'category_id' })
  categoryId!: string;

  @ManyToOne(() => ServiceCategory, category => category.services, { eager: false })
  @JoinColumn({ name: 'category_id' })
  category!: ServiceCategory;

  // Service details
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
    default: ServiceType.PREMIUM_HOME
  })
  @IsEnum(ServiceType, { message: 'Invalid service type' })
  serviceType!: ServiceType;

  @Column({
    type: 'enum',
    enum: PricingType,
    default: PricingType.FIXED
  })
  @IsEnum(PricingType, { message: 'Invalid pricing type' })
  pricingType!: PricingType;

  @Column('decimal', { precision: 10, scale: 2, name: 'base_price' })
  @IsNumber({}, { message: 'Base price must be a valid number' })
  @Min(0, { message: 'Base price cannot be negative' })
  basePrice!: number;

  @Column('int', { nullable: true, name: 'duration_minutes' })
  @IsOptional()
  @IsNumber({}, { message: 'Duration must be a valid number' })
  @Min(15, { message: 'Minimum service duration is 15 minutes' })
  @Max(8640, { message: 'Maximum service duration is 6 days' })
  durationMinutes?: number;

  @Column({ length: 500, nullable: true })
  @IsOptional()
  @Length(5, 500, { message: 'Location must be between 5 and 500 characters' })
  location?: string;

  @Column('boolean', { default: false })
  featured!: boolean;

  @Column('boolean', { default: true, name: 'is_available' })
  isAvailable!: boolean;

  @Column('int', { default: 0, name: 'views_count' })
  viewsCount!: number;

  @Column('int', { default: 0, name: 'bookings_count' })
  bookingsCount!: number;

  @Column('decimal', { precision: 3, scale: 2, default: 0, name: 'average_rating' })
  averageRating!: number;

  @Column('int', { default: 0, name: 'reviews_count' })
  reviewsCount!: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;
}