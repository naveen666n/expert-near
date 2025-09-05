/**
 * Expert Near - Premium Notification Model
 * Comprehensive notification system for real-time user engagement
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
import { IsOptional, IsEnum, IsUrl } from 'class-validator';
import { User } from './User';

export enum NotificationType {
  BOOKING_CONFIRMATION = 'booking_confirmation',
  BOOKING_REMINDER = 'booking_reminder',
  BOOKING_CANCELLED = 'booking_cancelled',
  BOOKING_COMPLETED = 'booking_completed',
  PAYMENT_RECEIVED = 'payment_received',
  PAYMENT_FAILED = 'payment_failed',
  PAYMENT_REFUND = 'payment_refund',
  REVIEW_RECEIVED = 'review_received',
  REVIEW_REMINDER = 'review_reminder',
  EXPERT_APPLICATION = 'expert_application',
  EXPERT_APPROVED = 'expert_approved',
  EXPERT_REJECTED = 'expert_rejected',
  NEW_MESSAGE = 'new_message',
  SYSTEM_UPDATE = 'system_update',
  PROMOTIONAL = 'promotional',
  SECURITY_ALERT = 'security_alert',
  ACCOUNT_UPDATE = 'account_update'
}

export enum NotificationStatus {
  PENDING = 'pending',
  SENT = 'sent',
  DELIVERED = 'delivered',
  READ = 'read',
  FAILED = 'failed',
  CANCELLED = 'cancelled'
}

export enum NotificationChannel {
  IN_APP = 'in_app',
  EMAIL = 'email',
  SMS = 'sms',
  PUSH = 'push',
  WEBHOOK = 'webhook'
}

export enum NotificationPriority {
  LOW = 'low',
  NORMAL = 'normal',
  HIGH = 'high',
  URGENT = 'urgent'
}

@Entity('notifications')
@Index(['user_id'])
@Index(['notification_type'])
@Index(['status'])
@Index(['channel'])
@Index(['priority'])
@Index(['scheduled_at'])
@Index(['created_at'])
@Index(['is_read'])
export class Notification {
  @PrimaryGeneratedColumn()
  id!: number;

  // === RELATIONSHIPS ===
  @Column({ type: 'integer' })
  user_id!: number;

  @ManyToOne(() => User, (user) => user.notifications)
  @JoinColumn({ name: 'user_id' })
  user!: User;

  // === NOTIFICATION DETAILS ===
  @Column({
    type: 'enum',
    enum: NotificationType
  })
  @IsEnum(NotificationType, { message: 'Invalid notification type' })
  notification_type!: NotificationType;

  @Column({
    type: 'enum',
    enum: NotificationStatus,
    default: NotificationStatus.PENDING
  })
  @IsEnum(NotificationStatus, { message: 'Invalid notification status' })
  status!: NotificationStatus;

  @Column({
    type: 'enum',
    enum: NotificationChannel,
    default: NotificationChannel.IN_APP
  })
  @IsEnum(NotificationChannel, { message: 'Invalid notification channel' })
  channel!: NotificationChannel;

  @Column({
    type: 'enum',
    enum: NotificationPriority,
    default: NotificationPriority.NORMAL
  })
  @IsEnum(NotificationPriority, { message: 'Invalid notification priority' })
  priority!: NotificationPriority;

  // === CONTENT ===
  @Column({ type: 'varchar', length: 200 })
  title!: string;

  @Column({ type: 'text' })
  message!: string;

  @Column({ type: 'text', nullable: true })
  @IsOptional()
  rich_content?: string; // HTML content for rich notifications

  @Column({ type: 'varchar', length: 500, nullable: true })
  @IsOptional()
  @IsUrl({}, { message: 'Invalid icon URL' })
  icon_url?: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  @IsOptional()
  @IsUrl({}, { message: 'Invalid image URL' })
  image_url?: string;

  // === INTERACTION ===
  @Column({ type: 'varchar', length: 500, nullable: true })
  @IsOptional()
  action_url?: string; // URL to navigate when clicked

  @Column({ type: 'varchar', length: 100, nullable: true })
  @IsOptional()
  action_text?: string; // "View Booking", "Rate Service"

  @Column({ type: 'jsonb', nullable: true })
  action_data?: Record<string, any>; // Additional data for action

  @Column({ type: 'boolean', default: false })
  is_read!: boolean;

  @Column({ type: 'timestamp', nullable: true })
  read_at?: Date;

  @Column({ type: 'boolean', default: false })
  is_clicked!: boolean;

  @Column({ type: 'timestamp', nullable: true })
  clicked_at?: Date;

  // === SCHEDULING ===
  @Column({ type: 'timestamp', nullable: true })
  scheduled_at?: Date; // When to send the notification

  @Column({ type: 'timestamp', nullable: true })
  sent_at?: Date;

  @Column({ type: 'timestamp', nullable: true })
  delivered_at?: Date;

  @Column({ type: 'timestamp', nullable: true })
  expires_at?: Date; // When notification becomes invalid

  // === TARGETING & PERSONALIZATION ===
  @Column({ type: 'jsonb', nullable: true })
  targeting_criteria?: {
    user_roles?: string[]; // ['customer', 'expert']
    user_segments?: string[]; // ['premium', 'new_users']
    locations?: string[]; // ['US', 'CA']
    languages?: string[]; // ['en', 'es']
    device_types?: string[]; // ['mobile', 'desktop']
  };

  @Column({ type: 'jsonb', nullable: true })
  personalization_data?: {
    user_name?: string;
    expert_name?: string;
    service_name?: string;
    booking_date?: string;
    amount?: number;
    location?: string;
    custom_fields?: Record<string, any>;
  };

  // === TEMPLATE & RENDERING ===
  @Column({ type: 'varchar', length: 100, nullable: true })
  @IsOptional()
  template_id?: string; // Reference to notification template

  @Column({ type: 'varchar', length: 50, nullable: true })
  @IsOptional()
  template_version?: string;

  @Column({ type: 'jsonb', nullable: true })
  template_data?: Record<string, any>; // Data for template rendering

  @Column({ type: 'varchar', length: 50, nullable: true })
  @IsOptional()
  language?: string; // Language for localization

  // === DELIVERY TRACKING ===
  @Column({ type: 'text', nullable: true })
  @IsOptional()
  delivery_error?: string; // Error message if delivery failed

  @Column({ type: 'integer', default: 0 })
  retry_count!: number;

  @Column({ type: 'timestamp', nullable: true })
  last_retry_at?: Date;

  @Column({ type: 'timestamp', nullable: true })
  next_retry_at?: Date;

  // === CHANNEL-SPECIFIC DATA ===
  @Column({ type: 'jsonb', nullable: true })
  channel_data?: {
    // Email specific
    email_subject?: string;
    email_template?: string;
    email_from?: string;
    email_reply_to?: string;
    
    // SMS specific
    sms_from?: string;
    sms_template?: string;
    
    // Push specific
    push_badge?: number;
    push_sound?: string;
    push_category?: string;
    push_thread_id?: string;
    
    // In-app specific
    in_app_category?: string;
    in_app_group?: string;
    
    // Webhook specific
    webhook_url?: string;
    webhook_headers?: Record<string, string>;
  };

  // === TRACKING & ANALYTICS ===
  @Column({ type: 'varchar', length: 100, nullable: true })
  @IsOptional()
  campaign_id?: string; // Marketing campaign ID

  @Column({ type: 'varchar', length: 100, nullable: true })
  @IsOptional()
  batch_id?: string; // Batch processing ID

  @Column({ type: 'jsonb', nullable: true })
  tracking_data?: {
    source?: string; // 'system', 'manual', 'automated'
    trigger_event?: string; // What triggered this notification
    related_entity_type?: string; // 'booking', 'payment', 'review'
    related_entity_id?: number;
    
    // Analytics
    open_rate?: number;
    click_rate?: number;
    conversion_rate?: number;
    engagement_score?: number;
  };

  // === GROUPING & BATCHING ===
  @Column({ type: 'varchar', length: 100, nullable: true })
  @IsOptional()
  group_key?: string; // For grouping similar notifications

  @Column({ type: 'boolean', default: true })
  can_be_batched!: boolean; // Whether this notification can be batched with others

  @Column({ type: 'integer', nullable: true })
  batch_size?: number; // Max size if batching

  @Column({ type: 'integer', nullable: true })
  batch_window_minutes?: number; // Time window for batching

  // === SETTINGS & PREFERENCES ===
  @Column({ type: 'boolean', default: true })
  respects_user_preferences!: boolean; // Whether to check user notification settings

  @Column({ type: 'boolean', default: false })
  is_system_critical!: boolean; // System critical notifications ignore user preferences

  @Column({ type: 'boolean', default: false })
  requires_acknowledgment!: boolean; // User must acknowledge receipt

  @Column({ type: 'timestamp', nullable: true })
  acknowledged_at?: Date;

  // === TIMESTAMPS ===
  @CreateDateColumn()
  created_at!: Date;

  @UpdateDateColumn()
  updated_at!: Date;

  @Column({ type: 'timestamp', nullable: true })
  deleted_at?: Date;

  // === COMPUTED PROPERTIES ===
  get is_pending(): boolean {
    return this.status === NotificationStatus.PENDING;
  }

  get is_sent(): boolean {
    return [
      NotificationStatus.SENT, 
      NotificationStatus.DELIVERED, 
      NotificationStatus.READ
    ].includes(this.status);
  }

  get is_delivered(): boolean {
    return [
      NotificationStatus.DELIVERED, 
      NotificationStatus.READ
    ].includes(this.status);
  }

  get is_failed(): boolean {
    return this.status === NotificationStatus.FAILED;
  }

  get is_expired(): boolean {
    return this.expires_at ? new Date() > this.expires_at : false;
  }

  get should_retry(): boolean {
    return (
      this.is_failed &&
      this.retry_count < 3 &&
      this.next_retry_at &&
      new Date() >= this.next_retry_at
    );
  }

  get time_since_created(): string {
    const now = new Date();
    const diffMs = now.getTime() - this.created_at.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    
    return this.created_at.toLocaleDateString();
  }

  get priority_icon(): string {
    switch (this.priority) {
      case NotificationPriority.URGENT:
        return '🚨';
      case NotificationPriority.HIGH:
        return '⚠️';
      case NotificationPriority.NORMAL:
        return '🔔';
      case NotificationPriority.LOW:
        return '🔕';
      default:
        return '🔔';
    }
  }

  get channel_icon(): string {
    switch (this.channel) {
      case NotificationChannel.EMAIL:
        return '📧';
      case NotificationChannel.SMS:
        return '📱';
      case NotificationChannel.PUSH:
        return '📲';
      case NotificationChannel.IN_APP:
        return '🔔';
      case NotificationChannel.WEBHOOK:
        return '🔗';
      default:
        return '🔔';
    }
  }

  // === METHODS ===

  /**
   * Mark notification as read
   */
  markAsRead(): void {
    if (!this.is_read) {
      this.is_read = true;
      this.read_at = new Date();
      
      if (this.status === NotificationStatus.DELIVERED) {
        this.status = NotificationStatus.READ;
      }
    }
  }

  /**
   * Mark notification as clicked
   */
  markAsClicked(): void {
    if (!this.is_clicked) {
      this.is_clicked = true;
      this.clicked_at = new Date();
    }
    
    // Also mark as read when clicked
    this.markAsRead();
  }

  /**
   * Update delivery status
   */
  updateDeliveryStatus(status: NotificationStatus, error?: string): void {
    this.status = status;
    
    switch (status) {
      case NotificationStatus.SENT:
        this.sent_at = new Date();
        break;
      case NotificationStatus.DELIVERED:
        this.delivered_at = new Date();
        break;
      case NotificationStatus.FAILED:
        this.delivery_error = error;
        this.scheduleRetry();
        break;
    }
  }

  /**
   * Schedule retry for failed delivery
   */
  scheduleRetry(): void {
    if (this.retry_count < 3) {
      this.retry_count += 1;
      this.last_retry_at = new Date();
      
      // Exponential backoff: 5min, 20min, 1hour
      const delayMinutes = Math.pow(4, this.retry_count) * 5;
      this.next_retry_at = new Date(Date.now() + delayMinutes * 60 * 1000);
    }
  }

  /**
   * Check if notification should be sent based on user preferences
   */
  shouldBeSent(userPreferences: any): boolean {
    // System critical notifications always sent
    if (this.is_system_critical) return true;
    
    // Expired notifications not sent
    if (this.is_expired) return false;
    
    // Check user preferences if required
    if (this.respects_user_preferences && userPreferences) {
      const channelEnabled = userPreferences.notifications?.[this.channel];
      const typeEnabled = userPreferences.notification_types?.[this.notification_type];
      
      return channelEnabled !== false && typeEnabled !== false;
    }
    
    return true;
  }

  /**
   * Acknowledge notification receipt
   */
  acknowledge(): void {
    if (this.requires_acknowledgment) {
      this.acknowledged_at = new Date();
    }
  }

  /**
   * Get frontend-compatible notification data
   */
  toFrontendCard(): any {
    return {
      id: this.id,
      type: this.notification_type,
      title: this.title,
      message: this.message,
      icon_url: this.icon_url || this.getDefaultIcon(),
      image_url: this.image_url,
      priority: this.priority,
      priority_icon: this.priority_icon,
      channel: this.channel,
      channel_icon: this.channel_icon,
      action_url: this.action_url,
      action_text: this.action_text,
      is_read: this.is_read,
      is_clicked: this.is_clicked,
      read_at: this.read_at,
      clicked_at: this.clicked_at,
      time_since_created: this.time_since_created,
      created_at: this.created_at,
      requires_acknowledgment: this.requires_acknowledgment,
      acknowledged_at: this.acknowledged_at,
      expires_at: this.expires_at,
      is_expired: this.is_expired
    };
  }

  /**
   * Get default icon based on notification type
   */
  private getDefaultIcon(): string {
    switch (this.notification_type) {
      case NotificationType.BOOKING_CONFIRMATION:
        return '✅';
      case NotificationType.BOOKING_REMINDER:
        return '⏰';
      case NotificationType.BOOKING_CANCELLED:
        return '❌';
      case NotificationType.BOOKING_COMPLETED:
        return '🎉';
      case NotificationType.PAYMENT_RECEIVED:
        return '💳';
      case NotificationType.PAYMENT_FAILED:
        return '⚠️';
      case NotificationType.PAYMENT_REFUND:
        return '💰';
      case NotificationType.REVIEW_RECEIVED:
        return '⭐';
      case NotificationType.REVIEW_REMINDER:
        return '📝';
      case NotificationType.NEW_MESSAGE:
        return '💬';
      case NotificationType.SYSTEM_UPDATE:
        return '🔄';
      case NotificationType.PROMOTIONAL:
        return '🎁';
      case NotificationType.SECURITY_ALERT:
        return '🔒';
      default:
        return '🔔';
    }
  }

  /**
   * Convert to JSON (exclude sensitive fields)
   */
  toJSON(): Partial<Notification> {
    const { deleted_at, delivery_error, tracking_data, ...publicData } = this;
    return {
      ...publicData,
      time_since_created: this.time_since_created,
      priority_icon: this.priority_icon,
      channel_icon: this.channel_icon,
      is_expired: this.is_expired
    };
  }
}