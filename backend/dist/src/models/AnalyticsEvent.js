"use strict";
/**
 * Expert Near - Premium Analytics Event Model
 * Comprehensive event tracking for business intelligence and user behavior analysis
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
exports.AnalyticsEvent = exports.Platform = exports.DeviceType = exports.EventCategory = exports.EventType = void 0;
const typeorm_1 = require("typeorm");
const class_validator_1 = require("class-validator");
var EventType;
(function (EventType) {
    // User events
    EventType["USER_SIGNUP"] = "user_signup";
    EventType["USER_LOGIN"] = "user_login";
    EventType["USER_LOGOUT"] = "user_logout";
    EventType["USER_PROFILE_UPDATE"] = "user_profile_update";
    EventType["USER_PREFERENCES_UPDATE"] = "user_preferences_update";
    // Expert events
    EventType["EXPERT_APPLICATION"] = "expert_application";
    EventType["EXPERT_VERIFICATION"] = "expert_verification";
    EventType["EXPERT_PROFILE_UPDATE"] = "expert_profile_update";
    EventType["EXPERT_AVAILABILITY_UPDATE"] = "expert_availability_update";
    // Service events
    EventType["SERVICE_VIEW"] = "service_view";
    EventType["SERVICE_SEARCH"] = "service_search";
    EventType["SERVICE_FILTER"] = "service_filter";
    EventType["SERVICE_SHARE"] = "service_share";
    EventType["SERVICE_FAVORITE"] = "service_favorite";
    // Booking events
    EventType["BOOKING_INQUIRY"] = "booking_inquiry";
    EventType["BOOKING_REQUEST"] = "booking_request";
    EventType["BOOKING_CONFIRMATION"] = "booking_confirmation";
    EventType["BOOKING_CANCELLATION"] = "booking_cancellation";
    EventType["BOOKING_COMPLETION"] = "booking_completion";
    EventType["BOOKING_NO_SHOW"] = "booking_no_show";
    // Payment events
    EventType["PAYMENT_INITIATED"] = "payment_initiated";
    EventType["PAYMENT_SUCCESS"] = "payment_success";
    EventType["PAYMENT_FAILED"] = "payment_failed";
    EventType["PAYMENT_REFUND"] = "payment_refund";
    // Review events
    EventType["REVIEW_SUBMITTED"] = "review_submitted";
    EventType["REVIEW_READ"] = "review_read";
    EventType["REVIEW_HELPFUL_VOTE"] = "review_helpful_vote";
    EventType["REVIEW_REPORT"] = "review_report";
    // Communication events
    EventType["MESSAGE_SENT"] = "message_sent";
    EventType["MESSAGE_READ"] = "message_read";
    EventType["NOTIFICATION_SENT"] = "notification_sent";
    EventType["NOTIFICATION_OPENED"] = "notification_opened";
    // Navigation events
    EventType["PAGE_VIEW"] = "page_view";
    EventType["FEATURE_USAGE"] = "feature_usage";
    EventType["BUTTON_CLICK"] = "button_click";
    EventType["FORM_SUBMISSION"] = "form_submission";
    // Search and discovery
    EventType["SEARCH_QUERY"] = "search_query";
    EventType["SEARCH_RESULT_CLICK"] = "search_result_click";
    EventType["FILTER_APPLIED"] = "filter_applied";
    EventType["CATEGORY_BROWSE"] = "category_browse";
    // Engagement events
    EventType["SESSION_START"] = "session_start";
    EventType["SESSION_END"] = "session_end";
    EventType["TIME_SPENT"] = "time_spent";
    EventType["SCROLL_DEPTH"] = "scroll_depth";
    // Business events
    EventType["CONVERSION"] = "conversion";
    EventType["REVENUE"] = "revenue";
    EventType["LEAD_GENERATED"] = "lead_generated";
    EventType["REFERRAL"] = "referral";
    // Error events
    EventType["ERROR_OCCURRED"] = "error_occurred";
    EventType["API_ERROR"] = "api_error";
    EventType["PAYMENT_ERROR"] = "payment_error";
    EventType["SYSTEM_ERROR"] = "system_error";
})(EventType || (exports.EventType = EventType = {}));
var EventCategory;
(function (EventCategory) {
    EventCategory["USER"] = "user";
    EventCategory["EXPERT"] = "expert";
    EventCategory["SERVICE"] = "service";
    EventCategory["BOOKING"] = "booking";
    EventCategory["PAYMENT"] = "payment";
    EventCategory["REVIEW"] = "review";
    EventCategory["COMMUNICATION"] = "communication";
    EventCategory["NAVIGATION"] = "navigation";
    EventCategory["SEARCH"] = "search";
    EventCategory["ENGAGEMENT"] = "engagement";
    EventCategory["BUSINESS"] = "business";
    EventCategory["ERROR"] = "error";
    EventCategory["SYSTEM"] = "system";
})(EventCategory || (exports.EventCategory = EventCategory = {}));
var DeviceType;
(function (DeviceType) {
    DeviceType["DESKTOP"] = "desktop";
    DeviceType["MOBILE"] = "mobile";
    DeviceType["TABLET"] = "tablet";
    DeviceType["UNKNOWN"] = "unknown";
})(DeviceType || (exports.DeviceType = DeviceType = {}));
var Platform;
(function (Platform) {
    Platform["WEB"] = "web";
    Platform["MOBILE_APP"] = "mobile_app";
    Platform["API"] = "api";
    Platform["ADMIN"] = "admin";
})(Platform || (exports.Platform = Platform = {}));
let AnalyticsEvent = class AnalyticsEvent {
    id;
    // === EVENT IDENTIFICATION ===
    event_type;
    event_category;
    event_name; // Human-readable event name
    event_description;
    // === USER & SESSION ===
    user_id; // null for anonymous users
    session_id;
    anonymous_id; // For anonymous user tracking
    user_role; // 'customer', 'expert', 'admin'
    // === DEVICE & PLATFORM ===
    platform;
    device_type;
    user_agent;
    browser; // Chrome, Safari, Firefox, etc.
    browser_version;
    operating_system; // Windows, macOS, iOS, Android
    app_version;
    // === LOCATION ===
    ip_address;
    location_country; // ISO country code
    location_region; // State/province code
    location_city;
    location_postal_code;
    timezone;
    // === PAGE & REFERRER ===
    page_url;
    page_title;
    page_path;
    referrer_url;
    referrer_domain;
    utm_source;
    utm_medium;
    utm_campaign;
    utm_term;
    utm_content;
    // === EVENT PROPERTIES ===
    properties;
    // === TIMING ===
    timestamp;
    duration_ms; // Event duration in milliseconds
    event_end_timestamp;
    // === EXPERIMENT & PERSONALIZATION ===
    experiments;
    cohort; // User cohort for analytics
    user_segments; // User segments this user belongs to
    // === BUSINESS METRICS ===
    revenue; // Revenue associated with this event
    revenue_currency;
    is_conversion; // Whether this event represents a conversion
    conversion_type; // 'purchase', 'signup', 'booking', etc.
    // === DATA QUALITY ===
    is_synthetic; // Test/synthetic data
    data_source; // 'frontend', 'backend', 'mobile', 'import'
    event_count; // For aggregated events
    batch_id; // For batch processing
    // === PRIVACY ===
    is_anonymous; // Whether user data is anonymized
    consent_given; // Whether user consented to tracking
    consent_type; // Type of consent given
    // === INDEXING (for fast queries) ===
    event_date; // Date partition for time-based queries
    event_hour; // Hour of day (0-23)
    event_day_of_week; // Day of week (1-7, Monday = 1)
    event_week; // Week number of year
    event_month; // Month (1-12)
    event_year; // Year
    // === TIMESTAMPS ===
    created_at; // When record was inserted
    // === COMPUTED PROPERTIES ===
    get is_recent() {
        const hourAgo = new Date(Date.now() - 60 * 60 * 1000);
        return this.timestamp > hourAgo;
    }
    get is_mobile() {
        return this.device_type === DeviceType.MOBILE || this.device_type === DeviceType.TABLET;
    }
    get is_weekend() {
        return this.event_day_of_week === 6 || this.event_day_of_week === 7; // Saturday or Sunday
    }
    get formatted_timestamp() {
        return this.timestamp.toISOString();
    }
    get event_display_name() {
        return this.event_name || this.event_type.replace(/_/g, ' ').toLowerCase();
    }
    get location_display() {
        const parts = [this.location_city, this.location_region, this.location_country]
            .filter(Boolean);
        return parts.join(', ');
    }
    get has_revenue() {
        return this.revenue !== null && this.revenue !== undefined && this.revenue > 0;
    }
    // === METHODS ===
    /**
     * Set time-based index fields
     */
    setTimeIndexes() {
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
    getWeekNumber(date) {
        const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
        const dayNum = d.getUTCDay() || 7;
        d.setUTCDate(d.getUTCDate() + 4 - dayNum);
        const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
        return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
    }
    /**
     * Add custom property
     */
    addProperty(key, value) {
        if (!this.properties) {
            this.properties = {};
        }
        this.properties[key] = value;
    }
    /**
     * Get property value
     */
    getProperty(key) {
        return this.properties?.[key];
    }
    /**
     * Check if event matches filter criteria
     */
    matchesFilter(filters) {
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
    toSummary() {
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
    toJSON() {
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
};
exports.AnalyticsEvent = AnalyticsEvent;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], AnalyticsEvent.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: EventType
    }),
    (0, class_validator_1.IsEnum)(EventType, { message: 'Invalid event type' }),
    __metadata("design:type", String)
], AnalyticsEvent.prototype, "event_type", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: EventCategory
    }),
    (0, class_validator_1.IsEnum)(EventCategory, { message: 'Invalid event category' }),
    __metadata("design:type", String)
], AnalyticsEvent.prototype, "event_category", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 100 }),
    __metadata("design:type", String)
], AnalyticsEvent.prototype, "event_name", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 200, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], AnalyticsEvent.prototype, "event_description", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'integer', nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], AnalyticsEvent.prototype, "user_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 100, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], AnalyticsEvent.prototype, "session_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 100, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], AnalyticsEvent.prototype, "anonymous_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 50, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], AnalyticsEvent.prototype, "user_role", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: Platform,
        default: Platform.WEB
    }),
    (0, class_validator_1.IsEnum)(Platform, { message: 'Invalid platform' }),
    __metadata("design:type", String)
], AnalyticsEvent.prototype, "platform", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: DeviceType,
        default: DeviceType.UNKNOWN
    }),
    (0, class_validator_1.IsEnum)(DeviceType, { message: 'Invalid device type' }),
    __metadata("design:type", String)
], AnalyticsEvent.prototype, "device_type", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 200, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], AnalyticsEvent.prototype, "user_agent", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 50, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], AnalyticsEvent.prototype, "browser", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 50, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], AnalyticsEvent.prototype, "browser_version", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 50, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], AnalyticsEvent.prototype, "operating_system", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 50, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], AnalyticsEvent.prototype, "app_version", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'inet', nullable: true }),
    __metadata("design:type", String)
], AnalyticsEvent.prototype, "ip_address", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 10, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], AnalyticsEvent.prototype, "location_country", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 10, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], AnalyticsEvent.prototype, "location_region", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 100, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], AnalyticsEvent.prototype, "location_city", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 20, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], AnalyticsEvent.prototype, "location_postal_code", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 50, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], AnalyticsEvent.prototype, "timezone", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 1000, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], AnalyticsEvent.prototype, "page_url", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 200, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], AnalyticsEvent.prototype, "page_title", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 500, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], AnalyticsEvent.prototype, "page_path", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 1000, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], AnalyticsEvent.prototype, "referrer_url", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 100, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], AnalyticsEvent.prototype, "referrer_domain", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 100, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], AnalyticsEvent.prototype, "utm_source", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 100, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], AnalyticsEvent.prototype, "utm_medium", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 100, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], AnalyticsEvent.prototype, "utm_campaign", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 100, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], AnalyticsEvent.prototype, "utm_term", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 100, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], AnalyticsEvent.prototype, "utm_content", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Object)
], AnalyticsEvent.prototype, "properties", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' }),
    __metadata("design:type", Date)
], AnalyticsEvent.prototype, "timestamp", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'integer', nullable: true }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.Min)(0, { message: 'Duration must be positive' }),
    __metadata("design:type", Number)
], AnalyticsEvent.prototype, "duration_ms", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], AnalyticsEvent.prototype, "event_end_timestamp", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Object)
], AnalyticsEvent.prototype, "experiments", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 100, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], AnalyticsEvent.prototype, "cohort", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Array)
], AnalyticsEvent.prototype, "user_segments", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 10, scale: 2, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.Min)(0, { message: 'Revenue must be positive' }),
    __metadata("design:type", Number)
], AnalyticsEvent.prototype, "revenue", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 3, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], AnalyticsEvent.prototype, "revenue_currency", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], AnalyticsEvent.prototype, "is_conversion", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 100, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], AnalyticsEvent.prototype, "conversion_type", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], AnalyticsEvent.prototype, "is_synthetic", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 50, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], AnalyticsEvent.prototype, "data_source", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'integer', default: 1 }),
    (0, class_validator_1.Min)(1, { message: 'Event count must be positive' }),
    __metadata("design:type", Number)
], AnalyticsEvent.prototype, "event_count", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 100, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], AnalyticsEvent.prototype, "batch_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], AnalyticsEvent.prototype, "is_anonymous", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: true }),
    __metadata("design:type", Boolean)
], AnalyticsEvent.prototype, "consent_given", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 50, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], AnalyticsEvent.prototype, "consent_type", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'date' }),
    __metadata("design:type", Date)
], AnalyticsEvent.prototype, "event_date", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'integer' }),
    __metadata("design:type", Number)
], AnalyticsEvent.prototype, "event_hour", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'integer' }),
    __metadata("design:type", Number)
], AnalyticsEvent.prototype, "event_day_of_week", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'integer' }),
    __metadata("design:type", Number)
], AnalyticsEvent.prototype, "event_week", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'integer' }),
    __metadata("design:type", Number)
], AnalyticsEvent.prototype, "event_month", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'integer' }),
    __metadata("design:type", Number)
], AnalyticsEvent.prototype, "event_year", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], AnalyticsEvent.prototype, "created_at", void 0);
exports.AnalyticsEvent = AnalyticsEvent = __decorate([
    (0, typeorm_1.Entity)('analytics_events'),
    (0, typeorm_1.Index)(['event_type']),
    (0, typeorm_1.Index)(['event_category']),
    (0, typeorm_1.Index)(['user_id']),
    (0, typeorm_1.Index)(['session_id']),
    (0, typeorm_1.Index)(['timestamp']),
    (0, typeorm_1.Index)(['platform']),
    (0, typeorm_1.Index)(['device_type']),
    (0, typeorm_1.Index)(['location_country']),
    (0, typeorm_1.Index)(['location_city'])
], AnalyticsEvent);
//# sourceMappingURL=AnalyticsEvent.js.map