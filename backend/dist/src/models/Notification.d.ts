/**
 * Expert Near - Premium Notification Model
 * Comprehensive notification system for real-time user engagement
 */
import { User } from './User';
export declare enum NotificationType {
    BOOKING_CONFIRMATION = "booking_confirmation",
    BOOKING_REMINDER = "booking_reminder",
    BOOKING_CANCELLED = "booking_cancelled",
    BOOKING_COMPLETED = "booking_completed",
    PAYMENT_RECEIVED = "payment_received",
    PAYMENT_FAILED = "payment_failed",
    PAYMENT_REFUND = "payment_refund",
    REVIEW_RECEIVED = "review_received",
    REVIEW_REMINDER = "review_reminder",
    EXPERT_APPLICATION = "expert_application",
    EXPERT_APPROVED = "expert_approved",
    EXPERT_REJECTED = "expert_rejected",
    NEW_MESSAGE = "new_message",
    SYSTEM_UPDATE = "system_update",
    PROMOTIONAL = "promotional",
    SECURITY_ALERT = "security_alert",
    ACCOUNT_UPDATE = "account_update"
}
export declare enum NotificationStatus {
    PENDING = "pending",
    SENT = "sent",
    DELIVERED = "delivered",
    READ = "read",
    FAILED = "failed",
    CANCELLED = "cancelled"
}
export declare enum NotificationChannel {
    IN_APP = "in_app",
    EMAIL = "email",
    SMS = "sms",
    PUSH = "push",
    WEBHOOK = "webhook"
}
export declare enum NotificationPriority {
    LOW = "low",
    NORMAL = "normal",
    HIGH = "high",
    URGENT = "urgent"
}
export declare class Notification {
    id: number;
    user_id: number;
    user: User;
    notification_type: NotificationType;
    status: NotificationStatus;
    channel: NotificationChannel;
    priority: NotificationPriority;
    title: string;
    message: string;
    rich_content?: string;
    icon_url?: string;
    image_url?: string;
    action_url?: string;
    action_text?: string;
    action_data?: Record<string, any>;
    is_read: boolean;
    read_at?: Date;
    is_clicked: boolean;
    clicked_at?: Date;
    scheduled_at?: Date;
    sent_at?: Date;
    delivered_at?: Date;
    expires_at?: Date;
    targeting_criteria?: {
        user_roles?: string[];
        user_segments?: string[];
        locations?: string[];
        languages?: string[];
        device_types?: string[];
    };
    personalization_data?: {
        user_name?: string;
        expert_name?: string;
        service_name?: string;
        booking_date?: string;
        amount?: number;
        location?: string;
        custom_fields?: Record<string, any>;
    };
    template_id?: string;
    template_version?: string;
    template_data?: Record<string, any>;
    language?: string;
    delivery_error?: string;
    retry_count: number;
    last_retry_at?: Date;
    next_retry_at?: Date;
    channel_data?: {
        email_subject?: string;
        email_template?: string;
        email_from?: string;
        email_reply_to?: string;
        sms_from?: string;
        sms_template?: string;
        push_badge?: number;
        push_sound?: string;
        push_category?: string;
        push_thread_id?: string;
        in_app_category?: string;
        in_app_group?: string;
        webhook_url?: string;
        webhook_headers?: Record<string, string>;
    };
    campaign_id?: string;
    batch_id?: string;
    tracking_data?: {
        source?: string;
        trigger_event?: string;
        related_entity_type?: string;
        related_entity_id?: number;
        open_rate?: number;
        click_rate?: number;
        conversion_rate?: number;
        engagement_score?: number;
    };
    group_key?: string;
    can_be_batched: boolean;
    batch_size?: number;
    batch_window_minutes?: number;
    respects_user_preferences: boolean;
    is_system_critical: boolean;
    requires_acknowledgment: boolean;
    acknowledged_at?: Date;
    created_at: Date;
    updated_at: Date;
    deleted_at?: Date;
    get is_pending(): boolean;
    get is_sent(): boolean;
    get is_delivered(): boolean;
    get is_failed(): boolean;
    get is_expired(): boolean;
    get should_retry(): boolean;
    get time_since_created(): string;
    get priority_icon(): string;
    get channel_icon(): string;
    /**
     * Mark notification as read
     */
    markAsRead(): void;
    /**
     * Mark notification as clicked
     */
    markAsClicked(): void;
    /**
     * Update delivery status
     */
    updateDeliveryStatus(status: NotificationStatus, error?: string): void;
    /**
     * Schedule retry for failed delivery
     */
    scheduleRetry(): void;
    /**
     * Check if notification should be sent based on user preferences
     */
    shouldBeSent(userPreferences: any): boolean;
    /**
     * Acknowledge notification receipt
     */
    acknowledge(): void;
    /**
     * Get frontend-compatible notification data
     */
    toFrontendCard(): any;
    /**
     * Get default icon based on notification type
     */
    private getDefaultIcon;
    /**
     * Convert to JSON (exclude sensitive fields)
     */
    toJSON(): Partial<Notification>;
}
