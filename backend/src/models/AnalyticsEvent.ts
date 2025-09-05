/**
 * Expert Near - Premium Analytics Event Model
 * Comprehensive event tracking for business intelligence and user behavior analysis
 */

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Index
} from 'typeorm';
import { IsOptional, IsEnum, Min } from 'class-validator';

export enum EventType {
  // User events
  USER_SIGNUP = 'user_signup',
  USER_LOGIN = 'user_login',
  USER_LOGOUT = 'user_logout',
  USER_PROFILE_UPDATE = 'user_profile_update',
  USER_PREFERENCES_UPDATE = 'user_preferences_update',
  
  // Expert events
  EXPERT_APPLICATION = 'expert_application',
  EXPERT_VERIFICATION = 'expert_verification',
  EXPERT_PROFILE_UPDATE = 'expert_profile_update',
  EXPERT_AVAILABILITY_UPDATE = 'expert_availability_update',
  
  // Service events
  SERVICE_VIEW = 'service_view',
  SERVICE_SEARCH = 'service_search',
  SERVICE_FILTER = 'service_filter',
  SERVICE_SHARE = 'service_share',
  SERVICE_FAVORITE = 'service_favorite',
  
  // Booking events
  BOOKING_INQUIRY = 'booking_inquiry',
  BOOKING_REQUEST = 'booking_request',
  BOOKING_CONFIRMATION = 'booking_confirmation',
  BOOKING_CANCELLATION = 'booking_cancellation',
  BOOKING_COMPLETION = 'booking_completion',
  BOOKING_NO_SHOW = 'booking_no_show',
  
  // Payment events
  PAYMENT_INITIATED = 'payment_initiated',
  PAYMENT_SUCCESS = 'payment_success',
  PAYMENT_FAILED = 'payment_failed',
  PAYMENT_REFUND = 'payment_refund',
  
  // Review events
  REVIEW_SUBMITTED = 'review_submitted',
  REVIEW_READ = 'review_read',
  REVIEW_HELPFUL_VOTE = 'review_helpful_vote',
  REVIEW_REPORT = 'review_report',
  
  // Communication events
  MESSAGE_SENT = 'message_sent',
  MESSAGE_READ = 'message_read',
  NOTIFICATION_SENT = 'notification_sent',
  NOTIFICATION_OPENED = 'notification_opened',
  
  // Navigation events
  PAGE_VIEW = 'page_view',
  FEATURE_USAGE = 'feature_usage',
  BUTTON_CLICK = 'button_click',
  FORM_SUBMISSION = 'form_submission',
  
  // Search and discovery
  SEARCH_QUERY = 'search_query',
  SEARCH_RESULT_CLICK = 'search_result_click',
  FILTER_APPLIED = 'filter_applied',
  CATEGORY_BROWSE = 'category_browse',
  
  // Engagement events
  SESSION_START = 'session_start',
  SESSION_END = 'session_end',
  TIME_SPENT = 'time_spent',
  SCROLL_DEPTH = 'scroll_depth',
  
  // Business events
  CONVERSION = 'conversion',
  REVENUE = 'revenue',
  LEAD_GENERATED = 'lead_generated',
  REFERRAL = 'referral',
  
  // Error events
  ERROR_OCCURRED = 'error_occurred',
  API_ERROR = 'api_error',
  PAYMENT_ERROR = 'payment_error',
  SYSTEM_ERROR = 'system_error'
}

export enum EventCategory {
  USER = 'user',
  EXPERT = 'expert', 
  SERVICE = 'service',
  BOOKING = 'booking',
  PAYMENT = 'payment',
  REVIEW = 'review',
  COMMUNICATION = 'communication',
  NAVIGATION = 'navigation',
  SEARCH = 'search',
  ENGAGEMENT = 'engagement',
  BUSINESS = 'business',
  ERROR = 'error',
  SYSTEM = 'system'
}

export enum DeviceType {
  DESKTOP = 'desktop',
  MOBILE = 'mobile',
  TABLET = 'tablet',
  UNKNOWN = 'unknown'
}

export enum Platform {
  WEB = 'web',
  MOBILE_APP = 'mobile_app',
  API = 'api',
  ADMIN = 'admin'
}

@Entity('analytics_events')
@Index(['event_type'])
@Index(['event_category'])
@Index(['user_id'])
@Index(['session_id'])
@Index(['timestamp'])
@Index(['platform'])
@Index(['device_type'])
@Index(['location_country'])
@Index(['location_city'])
export class AnalyticsEvent {
  @PrimaryGeneratedColumn()
  id!: number;

  // === EVENT IDENTIFICATION ===
  @Column({
    type: 'enum',
    enum: EventType
  })
  @IsEnum(EventType, { message: 'Invalid event type' })
  event_type!: EventType;

  @Column({
    type: 'enum',
    enum: EventCategory
  })
  @IsEnum(EventCategory, { message: 'Invalid event category' })
  event_category!: EventCategory;

  @Column({ type: 'varchar', length: 100 })
  event_name!: string; // Human-readable event name

  @Column({ type: 'varchar', length: 200, nullable: true })
  @IsOptional()
  event_description?: string;

  // === USER & SESSION ===
  @Column({ type: 'integer', nullable: true })
  @IsOptional()
  user_id?: number; // null for anonymous users

  @Column({ type: 'varchar', length: 100, nullable: true })
  @IsOptional()
  session_id?: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  @IsOptional()
  anonymous_id?: string; // For anonymous user tracking

  @Column({ type: 'varchar', length: 50, nullable: true })
  @IsOptional()
  user_role?: string; // 'customer', 'expert', 'admin'

  // === DEVICE & PLATFORM ===
  @Column({
    type: 'enum',
    enum: Platform,
    default: Platform.WEB
  })
  @IsEnum(Platform, { message: 'Invalid platform' })
  platform!: Platform;

  @Column({
    type: 'enum',
    enum: DeviceType,
    default: DeviceType.UNKNOWN
  })
  @IsEnum(DeviceType, { message: 'Invalid device type' })
  device_type!: DeviceType;

  @Column({ type: 'varchar', length: 200, nullable: true })
  @IsOptional()
  user_agent?: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  @IsOptional()
  browser?: string; // Chrome, Safari, Firefox, etc.

  @Column({ type: 'varchar', length: 50, nullable: true })
  @IsOptional()
  browser_version?: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  @IsOptional()
  operating_system?: string; // Windows, macOS, iOS, Android

  @Column({ type: 'varchar', length: 50, nullable: true })
  @IsOptional()
  app_version?: string;

  // === LOCATION ===
  @Column({ type: 'inet', nullable: true })
  ip_address?: string;

  @Column({ type: 'varchar', length: 10, nullable: true })
  @IsOptional()
  location_country?: string; // ISO country code

  @Column({ type: 'varchar', length: 10, nullable: true })
  @IsOptional()
  location_region?: string; // State/province code

  @Column({ type: 'varchar', length: 100, nullable: true })
  @IsOptional()
  location_city?: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  @IsOptional()
  location_postal_code?: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  @IsOptional()
  timezone?: string;

  // === PAGE & REFERRER ===
  @Column({ type: 'varchar', length: 1000, nullable: true })
  @IsOptional()
  page_url?: string;

  @Column({ type: 'varchar', length: 200, nullable: true })
  @IsOptional()
  page_title?: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  @IsOptional()
  page_path?: string;

  @Column({ type: 'varchar', length: 1000, nullable: true })
  @IsOptional()
  referrer_url?: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  @IsOptional()
  referrer_domain?: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  @IsOptional()
  utm_source?: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  @IsOptional()
  utm_medium?: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  @IsOptional()
  utm_campaign?: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  @IsOptional()
  utm_term?: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  @IsOptional()
  utm_content?: string;

  // === EVENT PROPERTIES ===
  @Column({ type: 'jsonb', nullable: true })
  properties?: {
    // Common properties
    value?: number; // Monetary value or numeric value
    quantity?: number;
    category?: string;
    label?: string;
    
    // Service-specific
    service_id?: number;
    service_title?: string;
    service_category?: string;
    service_price?: number;
    
    // Booking-specific
    booking_id?: number;
    expert_id?: number;
    expert_name?: string;
    booking_date?: string;
    booking_amount?: number;
    
    // Search-specific
    query?: string;
    filters?: Record<string, any>;
    results_count?: number;
    result_position?: number;
    
    // Payment-specific
    payment_id?: string;
    payment_method?: string;
    amount?: number;
    currency?: string;
    
    // Error-specific
    error_message?: string;
    error_code?: string;
    error_stack?: string;
    
    // Custom properties
    [key: string]: any;
  };

  // === TIMING ===
  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  timestamp!: Date;

  @Column({ type: 'integer', nullable: true })
  @IsOptional()
  @Min(0, { message: 'Duration must be positive' })
  duration_ms?: number; // Event duration in milliseconds

  @Column({ type: 'timestamp', nullable: true })
  event_end_timestamp?: Date;

  // === EXPERIMENT & PERSONALIZATION ===
  @Column({ type: 'jsonb', nullable: true })
  experiments?: {
    [experimentId: string]: {
      variant: string;
      version: string;
    };
  };

  @Column({ type: 'varchar', length: 100, nullable: true })
  @IsOptional()
  cohort?: string; // User cohort for analytics

  @Column({ type: 'jsonb', nullable: true })
  user_segments?: string[]; // User segments this user belongs to

  // === BUSINESS METRICS ===
  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  @IsOptional()
  @Min(0, { message: 'Revenue must be positive' })
  revenue?: number; // Revenue associated with this event

  @Column({ type: 'varchar', length: 3, nullable: true })
  @IsOptional()
  revenue_currency?: string;

  @Column({ type: 'boolean', default: false })
  is_conversion!: boolean; // Whether this event represents a conversion

  @Column({ type: 'varchar', length: 100, nullable: true })
  @IsOptional()
  conversion_type?: string; // 'purchase', 'signup', 'booking', etc.

  // === DATA QUALITY ===
  @Column({ type: 'boolean', default: false })
  is_synthetic!: boolean; // Test/synthetic data

  @Column({ type: 'varchar', length: 50, nullable: true })
  @IsOptional()
  data_source?: string; // 'frontend', 'backend', 'mobile', 'import'

  @Column({ type: 'integer', default: 1 })
  @Min(1, { message: 'Event count must be positive' })
  event_count!: number; // For aggregated events

  @Column({ type: 'varchar', length: 100, nullable: true })
  @IsOptional()
  batch_id?: string; // For batch processing

  // === PRIVACY ===
  @Column({ type: 'boolean', default: false })
  is_anonymous!: boolean; // Whether user data is anonymized

  @Column({ type: 'boolean', default: true })
  consent_given!: boolean; // Whether user consented to tracking

  @Column({ type: 'varchar', length: 50, nullable: true })
  @IsOptional()
  consent_type?: string; // Type of consent given

  // === INDEXING (for fast queries) ===
  @Column({ type: 'date' })
  event_date!: Date; // Date partition for time-based queries

  @Column({ type: 'integer' })
  event_hour!: number; // Hour of day (0-23)

  @Column({ type: 'integer' })
  event_day_of_week!: number; // Day of week (1-7, Monday = 1)

  @Column({ type: 'integer' })
  event_week!: number; // Week number of year

  @Column({ type: 'integer' })
  event_month!: number; // Month (1-12)

  @Column({ type: 'integer' })
  event_year!: number; // Year

  // === TIMESTAMPS ===
  @CreateDateColumn()
  created_at!: Date; // When record was inserted

  // === COMPUTED PROPERTIES ===
  get is_recent(): boolean {
    const hourAgo = new Date(Date.now() - 60 * 60 * 1000);
    return this.timestamp > hourAgo;
  }

  get is_mobile(): boolean {
    return this.device_type === DeviceType.MOBILE || this.device_type === DeviceType.TABLET;
  }

  get is_weekend(): boolean {
    return this.event_day_of_week === 6 || this.event_day_of_week === 7; // Saturday or Sunday
  }

  get formatted_timestamp(): string {
    return this.timestamp.toISOString();
  }

  get event_display_name(): string {
    return this.event_name || this.event_type.replace(/_/g, ' ').toLowerCase();
  }

  get location_display(): string {
    const parts = [this.location_city, this.location_region, this.location_country]
      .filter(Boolean);
    return parts.join(', ');
  }

  get has_revenue(): boolean {
    return this.revenue !== null && this.revenue !== undefined && this.revenue > 0;
  }

  // === METHODS ===

  /**
   * Set time-based index fields
   */
  setTimeIndexes(): void {
    const date = new Date(this.timestamp);
    this.event_date = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    this.event_hour = date.getHours();
    this.event_day_of_week = date.getDay() === 0 ? 7 : date.getDay(); // Sunday = 7
    this.event_week = this.getWeekNumber(date);
    this.event_month = date.getMonth() + 1;
    this.event_year = date.getFullYear();
  }

  /**
   * Get ISO week number
   */
  private getWeekNumber(date: Date): number {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    const dayNum = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  }

  /**
   * Add custom property
   */
  addProperty(key: string, value: any): void {
    if (!this.properties) {
      this.properties = {};
    }
    this.properties[key] = value;
  }

  /**
   * Get property value
   */
  getProperty(key: string): any {
    return this.properties?.[key];
  }

  /**
   * Check if event matches filter criteria
   */
  matchesFilter(filters: {
    event_types?: EventType[];
    categories?: EventCategory[];
    user_ids?: number[];
    date_from?: Date;
    date_to?: Date;
    platforms?: Platform[];
    countries?: string[];
  }): boolean {
    if (filters.event_types && !filters.event_types.includes(this.event_type)) {
      return false;
    }
    if (filters.categories && !filters.categories.includes(this.event_category)) {
      return false;
    }
    if (filters.user_ids && this.user_id && !filters.user_ids.includes(this.user_id)) {
      return false;
    }
    if (filters.date_from && this.timestamp < filters.date_from) {
      return false;
    }
    if (filters.date_to && this.timestamp > filters.date_to) {
      return false;
    }
    if (filters.platforms && !filters.platforms.includes(this.platform)) {
      return false;
    }
    if (filters.countries && this.location_country && !filters.countries.includes(this.location_country)) {
      return false;
    }
    return true;
  }

  /**
   * Get event summary for dashboards
   */
  toSummary(): any {
    return {
      id: this.id,
      event_type: this.event_type,
      event_category: this.event_category,
      event_name: this.event_display_name,
      user_id: this.user_id,
      timestamp: this.formatted_timestamp,
      platform: this.platform,
      device_type: this.device_type,
      location: this.location_display,
      revenue: this.revenue,
      is_conversion: this.is_conversion,
      properties: this.properties,
      is_recent: this.is_recent,
      is_mobile: this.is_mobile,
      has_revenue: this.has_revenue
    };
  }

  /**
   * Convert to JSON (exclude sensitive fields)
   */
  toJSON(): Partial<AnalyticsEvent> {
    const { ip_address, user_agent, ...publicData } = this;
    return {
      ...publicData,
      formatted_timestamp: this.formatted_timestamp,
      event_display_name: this.event_display_name,
      location_display: this.location_display,
      is_recent: this.is_recent,
      is_mobile: this.is_mobile,
      has_revenue: this.has_revenue
    };
  }
}