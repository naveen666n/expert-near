"use strict";
/**
 * Expert Near - Premium Notification Model
 * Comprehensive notification system for real-time user engagement
 */
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Notification = exports.NotificationPriority = exports.NotificationChannel = exports.NotificationStatus = exports.NotificationType = void 0;
const typeorm_1 = require("typeorm");
const class_validator_1 = require("class-validator");
const User_1 = require("./User");
var NotificationType;
(function (NotificationType) {
    NotificationType["BOOKING_CONFIRMATION"] = "booking_confirmation";
    NotificationType["BOOKING_REMINDER"] = "booking_reminder";
    NotificationType["BOOKING_CANCELLED"] = "booking_cancelled";
    NotificationType["BOOKING_COMPLETED"] = "booking_completed";
    NotificationType["PAYMENT_RECEIVED"] = "payment_received";
    NotificationType["PAYMENT_FAILED"] = "payment_failed";
    NotificationType["PAYMENT_REFUND"] = "payment_refund";
    NotificationType["REVIEW_RECEIVED"] = "review_received";
    NotificationType["REVIEW_REMINDER"] = "review_reminder";
    NotificationType["EXPERT_APPLICATION"] = "expert_application";
    NotificationType["EXPERT_APPROVED"] = "expert_approved";
    NotificationType["EXPERT_REJECTED"] = "expert_rejected";
    NotificationType["NEW_MESSAGE"] = "new_message";
    NotificationType["SYSTEM_UPDATE"] = "system_update";
    NotificationType["PROMOTIONAL"] = "promotional";
    NotificationType["SECURITY_ALERT"] = "security_alert";
    NotificationType["ACCOUNT_UPDATE"] = "account_update";
})(NotificationType || (exports.NotificationType = NotificationType = {}));
var NotificationStatus;
(function (NotificationStatus) {
    NotificationStatus["PENDING"] = "pending";
    NotificationStatus["SENT"] = "sent";
    NotificationStatus["DELIVERED"] = "delivered";
    NotificationStatus["READ"] = "read";
    NotificationStatus["FAILED"] = "failed";
    NotificationStatus["CANCELLED"] = "cancelled";
})(NotificationStatus || (exports.NotificationStatus = NotificationStatus = {}));
var NotificationChannel;
(function (NotificationChannel) {
    NotificationChannel["IN_APP"] = "in_app";
    NotificationChannel["EMAIL"] = "email";
    NotificationChannel["SMS"] = "sms";
    NotificationChannel["PUSH"] = "push";
    NotificationChannel["WEBHOOK"] = "webhook";
})(NotificationChannel || (exports.NotificationChannel = NotificationChannel = {}));
var NotificationPriority;
(function (NotificationPriority) {
    NotificationPriority["LOW"] = "low";
    NotificationPriority["NORMAL"] = "normal";
    NotificationPriority["HIGH"] = "high";
    NotificationPriority["URGENT"] = "urgent";
})(NotificationPriority || (exports.NotificationPriority = NotificationPriority = {}));
let Notification = class Notification {
    id;
    // === RELATIONSHIPS ===
    user_id;
    user;
    // === NOTIFICATION DETAILS ===
    notification_type;
    status;
    channel;
    priority;
    // === CONTENT ===
    title;
    message;
    rich_content; // HTML content for rich notifications
    icon_url;
    image_url;
    // === INTERACTION ===
    action_url; // URL to navigate when clicked
    action_text; // "View Booking", "Rate Service"
    action_data; // Additional data for action
    is_read;
    read_at;
    is_clicked;
    clicked_at;
    // === SCHEDULING ===
    scheduled_at; // When to send the notification
    sent_at;
    delivered_at;
    expires_at; // When notification becomes invalid
    // === TARGETING & PERSONALIZATION ===
    targeting_criteria;
    personalization_data;
    // === TEMPLATE & RENDERING ===
    template_id; // Reference to notification template
    template_version;
    template_data; // Data for template rendering
    language; // Language for localization
    // === DELIVERY TRACKING ===
    delivery_error; // Error message if delivery failed
    retry_count;
    last_retry_at;
    next_retry_at;
    // === CHANNEL-SPECIFIC DATA ===
    channel_data;
    // === TRACKING & ANALYTICS ===
    campaign_id; // Marketing campaign ID
    batch_id; // Batch processing ID
    tracking_data;
    // === GROUPING & BATCHING ===
    group_key; // For grouping similar notifications
    can_be_batched; // Whether this notification can be batched with others
    batch_size; // Max size if batching
    batch_window_minutes; // Time window for batching
    // === SETTINGS & PREFERENCES ===
    respects_user_preferences; // Whether to check user notification settings
    is_system_critical; // System critical notifications ignore user preferences
    requires_acknowledgment; // User must acknowledge receipt
    acknowledged_at;
    // === TIMESTAMPS ===
    created_at;
    updated_at;
    deleted_at;
    // === COMPUTED PROPERTIES ===
    get is_pending() {
        return this.status === NotificationStatus.PENDING;
    }
    get is_sent() {
        return [
            NotificationStatus.SENT,
            NotificationStatus.DELIVERED,
            NotificationStatus.READ
        ].includes(this.status);
    }
    get is_delivered() {
        return [
            NotificationStatus.DELIVERED,
            NotificationStatus.READ
        ].includes(this.status);
    }
    get is_failed() {
        return this.status === NotificationStatus.FAILED;
    }
    get is_expired() {
        return this.expires_at ? new Date() > this.expires_at : false;
    }
    get should_retry() {
        return (this.is_failed &&
            this.retry_count < 3 &&
            this.next_retry_at &&
            new Date() >= this.next_retry_at);
    }
    get time_since_created() {
        const now = new Date();
        const diffMs = now.getTime() - this.created_at.getTime();
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);
        if (diffMins < 1)
            return 'Just now';
        if (diffMins < 60)
            return `${diffMins}m ago`;
        if (diffHours < 24)
            return `${diffHours}h ago`;
        if (diffDays < 7)
            return `${diffDays}d ago`;
        return this.created_at.toLocaleDateString();
    }
    get priority_icon() {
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
    get channel_icon() {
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
    markAsRead() {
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
    markAsClicked() {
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
    updateDeliveryStatus(status, error) {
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
    scheduleRetry() {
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
    shouldBeSent(userPreferences) {
        // System critical notifications always sent
        if (this.is_system_critical)
            return true;
        // Expired notifications not sent
        if (this.is_expired)
            return false;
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
    acknowledge() {
        if (this.requires_acknowledgment) {
            this.acknowledged_at = new Date();
        }
    }
    /**
     * Get frontend-compatible notification data
     */
    toFrontendCard() {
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
    getDefaultIcon() {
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
    toJSON() {
        const { deleted_at, delivery_error, tracking_data, ...publicData } = this;
        return {
            ...publicData,
            time_since_created: this.time_since_created,
            priority_icon: this.priority_icon,
            channel_icon: this.channel_icon,
            is_expired: this.is_expired
        };
    }
};
exports.Notification = Notification;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], Notification.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'integer' }),
    __metadata("design:type", Number)
], Notification.prototype, "user_id", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => User_1.User, (user) => user.notifications),
    (0, typeorm_1.JoinColumn)({ name: 'user_id' }),
    __metadata("design:type", User_1.User)
], Notification.prototype, "user", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: NotificationType
    }),
    (0, class_validator_1.IsEnum)(NotificationType, { message: 'Invalid notification type' }),
    __metadata("design:type", String)
], Notification.prototype, "notification_type", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: NotificationStatus,
        default: NotificationStatus.PENDING
    }),
    (0, class_validator_1.IsEnum)(NotificationStatus, { message: 'Invalid notification status' }),
    __metadata("design:type", String)
], Notification.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: NotificationChannel,
        default: NotificationChannel.IN_APP
    }),
    (0, class_validator_1.IsEnum)(NotificationChannel, { message: 'Invalid notification channel' }),
    __metadata("design:type", String)
], Notification.prototype, "channel", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: NotificationPriority,
        default: NotificationPriority.NORMAL
    }),
    (0, class_validator_1.IsEnum)(NotificationPriority, { message: 'Invalid notification priority' }),
    __metadata("design:type", String)
], Notification.prototype, "priority", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 200 }),
    __metadata("design:type", String)
], Notification.prototype, "title", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text' }),
    __metadata("design:type", String)
], Notification.prototype, "message", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], Notification.prototype, "rich_content", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 500, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUrl)({}, { message: 'Invalid icon URL' }),
    __metadata("design:type", String)
], Notification.prototype, "icon_url", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 500, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUrl)({}, { message: 'Invalid image URL' }),
    __metadata("design:type", String)
], Notification.prototype, "image_url", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 500, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], Notification.prototype, "action_url", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 100, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], Notification.prototype, "action_text", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Object)
], Notification.prototype, "action_data", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], Notification.prototype, "is_read", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], Notification.prototype, "read_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], Notification.prototype, "is_clicked", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], Notification.prototype, "clicked_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], Notification.prototype, "scheduled_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], Notification.prototype, "sent_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], Notification.prototype, "delivered_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], Notification.prototype, "expires_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Object)
], Notification.prototype, "targeting_criteria", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Object)
], Notification.prototype, "personalization_data", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 100, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], Notification.prototype, "template_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 50, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], Notification.prototype, "template_version", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Object)
], Notification.prototype, "template_data", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 50, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], Notification.prototype, "language", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], Notification.prototype, "delivery_error", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'integer', default: 0 }),
    __metadata("design:type", Number)
], Notification.prototype, "retry_count", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], Notification.prototype, "last_retry_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], Notification.prototype, "next_retry_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Object)
], Notification.prototype, "channel_data", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 100, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], Notification.prototype, "campaign_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 100, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], Notification.prototype, "batch_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Object)
], Notification.prototype, "tracking_data", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 100, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], Notification.prototype, "group_key", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: true }),
    __metadata("design:type", Boolean)
], Notification.prototype, "can_be_batched", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'integer', nullable: true }),
    __metadata("design:type", Number)
], Notification.prototype, "batch_size", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'integer', nullable: true }),
    __metadata("design:type", Number)
], Notification.prototype, "batch_window_minutes", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: true }),
    __metadata("design:type", Boolean)
], Notification.prototype, "respects_user_preferences", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], Notification.prototype, "is_system_critical", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], Notification.prototype, "requires_acknowledgment", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], Notification.prototype, "acknowledged_at", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], Notification.prototype, "created_at", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)(),
    __metadata("design:type", Date)
], Notification.prototype, "updated_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], Notification.prototype, "deleted_at", void 0);
exports.Notification = Notification = __decorate([
    (0, typeorm_1.Entity)('notifications'),
    (0, typeorm_1.Index)(['user_id']),
    (0, typeorm_1.Index)(['notification_type']),
    (0, typeorm_1.Index)(['status']),
    (0, typeorm_1.Index)(['channel']),
    (0, typeorm_1.Index)(['priority']),
    (0, typeorm_1.Index)(['scheduled_at']),
    (0, typeorm_1.Index)(['created_at']),
    (0, typeorm_1.Index)(['is_read'])
], Notification);
//# sourceMappingURL=Notification.js.map