/**
 * Expert Near - Premium Review Model
 * Comprehensive review and rating system for quality assurance
 */

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
  ManyToOne,
  OneToOne,
  JoinColumn
} from 'typeorm';
import { IsOptional, IsEnum, IsNumber, Min, Max, Length } from 'class-validator';
import { User } from './User';
import { Service } from './Service';
import { Booking } from './Booking';

export enum ReviewType {
  SERVICE_REVIEW = 'service_review',
  EXPERT_REVIEW = 'expert_review',
  PLATFORM_REVIEW = 'platform_review'
}

export enum ReviewStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  FLAGGED = 'flagged'
}

@Entity('reviews')
@Index(['reviewer_id'])
@Index(['expert_id'])
@Index(['service_id'])
@Index(['booking_id'], { unique: true })
@Index(['overall_rating'])
@Index(['status'])
@Index(['review_type'])
@Index(['created_at'])
export class Review {
  @PrimaryGeneratedColumn()
  id!: number;

  // === RELATIONSHIPS ===
  @Column({ type: 'integer' })
  reviewer_id!: number; // Customer who wrote the review

  @ManyToOne(() => User, (user) => user.reviews_given)
  @JoinColumn({ name: 'reviewer_id' })
  reviewer!: User;

  @Column({ type: 'integer' })
  expert_id!: number; // Expert being reviewed

  @ManyToOne(() => User, (user) => user.reviews_received)
  @JoinColumn({ name: 'expert_id' })
  expert!: User;

  @Column({ type: 'integer' })
  service_id!: number;

  @ManyToOne(() => Service, (service) => service.reviews)
  @JoinColumn({ name: 'service_id' })
  service!: Service;

  @Column({ type: 'integer', unique: true })
  booking_id!: number;

  @OneToOne(() => Booking, (booking) => booking.review)
  @JoinColumn({ name: 'booking_id' })
  booking!: Booking;

  // === REVIEW DETAILS ===
  @Column({
    type: 'enum',
    enum: ReviewType,
    default: ReviewType.SERVICE_REVIEW
  })
  @IsEnum(ReviewType, { message: 'Invalid review type' })
  review_type!: ReviewType;

  @Column({
    type: 'enum',
    enum: ReviewStatus,
    default: ReviewStatus.PENDING
  })
  @IsEnum(ReviewStatus, { message: 'Invalid review status' })
  status!: ReviewStatus;

  // === RATINGS (1-5 scale) ===
  @Column({ type: 'decimal', precision: 3, scale: 2 })
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'Invalid overall rating' })
  @Min(1, { message: 'Overall rating must be at least 1' })
  @Max(5, { message: 'Overall rating cannot exceed 5' })
  overall_rating!: number;

  @Column({ type: 'decimal', precision: 3, scale: 2, nullable: true })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'Invalid quality rating' })
  @Min(1, { message: 'Quality rating must be at least 1' })
  @Max(5, { message: 'Quality rating cannot exceed 5' })
  quality_rating?: number; // Quality of work

  @Column({ type: 'decimal', precision: 3, scale: 2, nullable: true })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'Invalid communication rating' })
  @Min(1, { message: 'Communication rating must be at least 1' })
  @Max(5, { message: 'Communication rating cannot exceed 5' })
  communication_rating?: number; // Communication skills

  @Column({ type: 'decimal', precision: 3, scale: 2, nullable: true })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'Invalid punctuality rating' })
  @Min(1, { message: 'Punctuality rating must be at least 1' })
  @Max(5, { message: 'Punctuality rating cannot exceed 5' })
  punctuality_rating?: number; // On-time arrival

  @Column({ type: 'decimal', precision: 3, scale: 2, nullable: true })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'Invalid professionalism rating' })
  @Min(1, { message: 'Professionalism rating must be at least 1' })
  @Max(5, { message: 'Professionalism rating cannot exceed 5' })
  professionalism_rating?: number; // Professional behavior

  @Column({ type: 'decimal', precision: 3, scale: 2, nullable: true })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'Invalid value rating' })
  @Min(1, { message: 'Value rating must be at least 1' })
  @Max(5, { message: 'Value rating cannot exceed 5' })
  value_rating?: number; // Value for money

  // === REVIEW CONTENT ===
  @Column({ type: 'varchar', length: 200, nullable: true })
  @IsOptional()
  @Length(5, 200, { message: 'Review title must be between 5 and 200 characters' })
  title?: string;

  @Column({ type: 'text' })
  @Length(10, 2000, { message: 'Review comment must be between 10 and 2000 characters' })
  comment!: string;

  @Column('text', { array: true, default: '{}' })
  pros!: string[]; // What the customer liked

  @Column('text', { array: true, default: '{}' })
  cons!: string[]; // What could be improved

  @Column('text', { array: true, default: '{}' })
  tags!: string[]; // Review tags for categorization

  // === MEDIA ===
  @Column('text', { array: true, default: '{}' })
  photos!: string[]; // Review photos (before/after)

  @Column({ type: 'varchar', length: 500, nullable: true })
  @IsOptional()
  video_url?: string;

  // === RECOMMENDATIONS ===
  @Column({ type: 'boolean', default: true })
  would_recommend!: boolean;

  @Column({ type: 'boolean', default: false })
  would_book_again!: boolean;

  @Column({ type: 'varchar', length: 500, nullable: true })
  @IsOptional()
  recommendation_reason?: string;

  // === VERIFICATION ===
  @Column({ type: 'boolean', default: true })
  is_verified_booking!: boolean; // Review from actual booking

  @Column({ type: 'boolean', default: false })
  is_verified_customer!: boolean; // Verified customer identity

  @Column({ type: 'timestamp', nullable: true })
  verified_at?: Date;

  // === RESPONSES ===
  @Column({ type: 'text', nullable: true })
  @IsOptional()
  expert_response?: string; // Expert's response to the review

  @Column({ type: 'timestamp', nullable: true })
  expert_response_at?: Date;

  @Column({ type: 'text', nullable: true })
  @IsOptional()
  platform_response?: string; // Platform's response if needed

  @Column({ type: 'timestamp', nullable: true })
  platform_response_at?: Date;

  // === HELPFULNESS ===
  @Column({ type: 'integer', default: 0 })
  @Min(0, { message: 'Helpful count must be positive' })
  helpful_count!: number; // How many found this review helpful

  @Column({ type: 'integer', default: 0 })
  @Min(0, { message: 'Not helpful count must be positive' })
  not_helpful_count!: number;

  @Column({ type: 'integer', default: 0 })
  @Min(0, { message: 'Report count must be positive' })
  report_count!: number; // How many times this review was reported

  // === MODERATION ===
  @Column({ type: 'boolean', default: false })
  is_featured!: boolean; // Featured review

  @Column({ type: 'boolean', default: false })
  is_flagged!: boolean; // Flagged for review

  @Column({ type: 'text', nullable: true })
  @IsOptional()
  moderation_notes?: string;

  @Column({ type: 'integer', nullable: true })
  moderated_by_user_id?: number;

  @Column({ type: 'timestamp', nullable: true })
  moderated_at?: Date;

  // === ANALYTICS ===
  @Column({ type: 'jsonb', nullable: true })
  review_analytics?: {
    time_to_submit_hours?: number; // How long after booking completion
    word_count?: number;
    sentiment_score?: number; // AI sentiment analysis (-1 to 1)
    topics?: string[]; // AI-extracted topics
    language?: string;
    device_type?: string;
    
    // Engagement metrics
    views?: number;
    clicks?: number;
    shares?: number;
  };

  // === TIMESTAMPS ===
  @CreateDateColumn()
  created_at!: Date;

  @UpdateDateColumn()
  updated_at!: Date;

  @Column({ type: 'timestamp', nullable: true })
  published_at?: Date;

  @Column({ type: 'timestamp', nullable: true })
  deleted_at?: Date;

  // === COMPUTED PROPERTIES ===
  get rating_breakdown(): Record<string, number> {
    return {
      overall: this.overall_rating,
      quality: this.quality_rating || 0,
      communication: this.communication_rating || 0,
      punctuality: this.punctuality_rating || 0,
      professionalism: this.professionalism_rating || 0,
      value: this.value_rating || 0
    };
  }

  get average_category_rating(): number {
    const ratings = [
      this.quality_rating,
      this.communication_rating,
      this.punctuality_rating,
      this.professionalism_rating,
      this.value_rating
    ].filter(rating => rating !== null && rating !== undefined) as number[];

    if (ratings.length === 0) return this.overall_rating;
    
    const sum = ratings.reduce((acc, rating) => acc + rating, 0);
    return Math.round((sum / ratings.length) * 100) / 100;
  }

  get helpfulness_ratio(): number {
    const total = this.helpful_count + this.not_helpful_count;
    return total > 0 ? this.helpful_count / total : 0;
  }

  get is_positive(): boolean {
    return this.overall_rating >= 4;
  }

  get is_negative(): boolean {
    return this.overall_rating <= 2;
  }

  get rating_stars(): string {
    const fullStars = Math.floor(this.overall_rating);
    const hasHalfStar = this.overall_rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
    
    return '★'.repeat(fullStars) + 
           (hasHalfStar ? '☆' : '') + 
           '☆'.repeat(emptyStars);
  }

  get time_since_booking(): string {
    if (!this.booking?.completed_at) return 'Unknown';
    
    const hours = Math.round((this.created_at.getTime() - this.booking.completed_at.getTime()) / (1000 * 60 * 60));
    
    if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} after completion`;
    
    const days = Math.floor(hours / 24);
    return `${days} day${days === 1 ? '' : 's'} after completion`;
  }

  get is_recent(): boolean {
    const monthsAgo = (Date.now() - this.created_at.getTime()) / (1000 * 60 * 60 * 24 * 30);
    return monthsAgo <= 6; // Recent if within 6 months
  }

  // === METHODS ===

  /**
   * Calculate overall rating from category ratings
   */
  calculateOverallRating(): void {
    const categoryRatings = [
      this.quality_rating,
      this.communication_rating,
      this.punctuality_rating,
      this.professionalism_rating,
      this.value_rating
    ].filter(rating => rating !== null && rating !== undefined) as number[];

    if (categoryRatings.length > 0) {
      const sum = categoryRatings.reduce((acc, rating) => acc + rating, 0);
      this.overall_rating = Math.round((sum / categoryRatings.length) * 100) / 100;
    }
  }

  /**
   * Mark review as helpful
   */
  markHelpful(): void {
    this.helpful_count += 1;
  }

  /**
   * Mark review as not helpful
   */
  markNotHelpful(): void {
    this.not_helpful_count += 1;
  }

  /**
   * Report review for moderation
   */
  reportReview(): void {
    this.report_count += 1;
    if (this.report_count >= 3) {
      this.is_flagged = true;
      this.status = ReviewStatus.FLAGGED;
    }
  }

  /**
   * Add expert response
   */
  addExpertResponse(response: string): void {
    this.expert_response = response;
    this.expert_response_at = new Date();
  }

  /**
   * Approve review for publication
   */
  approve(): void {
    this.status = ReviewStatus.APPROVED;
    this.published_at = new Date();
    this.is_flagged = false;
  }

  /**
   * Reject review
   */
  reject(reason?: string): void {
    this.status = ReviewStatus.REJECTED;
    if (reason) {
      this.moderation_notes = reason;
    }
  }

  /**
   * Get sentiment label
   */
  getSentimentLabel(): string {
    if (!this.review_analytics?.sentiment_score) return 'Neutral';
    
    const score = this.review_analytics.sentiment_score;
    if (score > 0.3) return 'Positive';
    if (score < -0.3) return 'Negative';
    return 'Neutral';
  }

  /**
   * Get frontend-compatible review card data
   */
  toFrontendCard(): any {
    return {
      id: this.id,
      title: this.title,
      comment: this.comment,
      overall_rating: this.overall_rating,
      rating_breakdown: this.rating_breakdown,
      rating_stars: this.rating_stars,
      reviewer: {
        name: this.reviewer?.first_name || 'Anonymous',
        avatar: this.reviewer?.avatar_url,
        location: this.reviewer?.city && this.reviewer?.state 
          ? `${this.reviewer.city}, ${this.reviewer.state}`
          : 'Location not specified'
      },
      service: {
        id: this.service?.id,
        title: this.service?.title
      },
      photos: this.photos.slice(0, 3),
      pros: this.pros,
      cons: this.cons,
      would_recommend: this.would_recommend,
      would_book_again: this.would_book_again,
      helpful_count: this.helpful_count,
      helpfulness_ratio: this.helpfulness_ratio,
      is_verified: this.is_verified_booking,
      is_recent: this.is_recent,
      time_since_booking: this.time_since_booking,
      expert_response: this.expert_response,
      expert_response_at: this.expert_response_at,
      created_at: this.created_at,
      sentiment: this.getSentimentLabel()
    };
  }

  /**
   * Convert to JSON (exclude sensitive fields)
   */
  toJSON(): Partial<Review> {
    const { deleted_at, moderation_notes, review_analytics, ...publicData } = this;
    return {
      ...publicData,
      rating_breakdown: this.rating_breakdown,
      average_category_rating: this.average_category_rating,
      helpfulness_ratio: this.helpfulness_ratio,
      rating_stars: this.rating_stars,
      time_since_booking: this.time_since_booking,
      is_recent: this.is_recent,
      sentiment: this.getSentimentLabel()
    };
  }
}