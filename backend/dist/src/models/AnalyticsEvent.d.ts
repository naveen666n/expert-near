/**
 * Expert Near - Premium Analytics Event Model
 * Comprehensive event tracking for business intelligence and user behavior analysis
 */
export declare enum EventType {
    USER_SIGNUP = "user_signup",
    USER_LOGIN = "user_login",
    USER_LOGOUT = "user_logout",
    USER_PROFILE_UPDATE = "user_profile_update",
    USER_PREFERENCES_UPDATE = "user_preferences_update",
    EXPERT_APPLICATION = "expert_application",
    EXPERT_VERIFICATION = "expert_verification",
    EXPERT_PROFILE_UPDATE = "expert_profile_update",
    EXPERT_AVAILABILITY_UPDATE = "expert_availability_update",
    SERVICE_VIEW = "service_view",
    SERVICE_SEARCH = "service_search",
    SERVICE_FILTER = "service_filter",
    SERVICE_SHARE = "service_share",
    SERVICE_FAVORITE = "service_favorite",
    BOOKING_INQUIRY = "booking_inquiry",
    BOOKING_REQUEST = "booking_request",
    BOOKING_CONFIRMATION = "booking_confirmation",
    BOOKING_CANCELLATION = "booking_cancellation",
    BOOKING_COMPLETION = "booking_completion",
    BOOKING_NO_SHOW = "booking_no_show",
    PAYMENT_INITIATED = "payment_initiated",
    PAYMENT_SUCCESS = "payment_success",
    PAYMENT_FAILED = "payment_failed",
    PAYMENT_REFUND = "payment_refund",
    REVIEW_SUBMITTED = "review_submitted",
    REVIEW_READ = "review_read",
    REVIEW_HELPFUL_VOTE = "review_helpful_vote",
    REVIEW_REPORT = "review_report",
    MESSAGE_SENT = "message_sent",
    MESSAGE_READ = "message_read",
    NOTIFICATION_SENT = "notification_sent",
    NOTIFICATION_OPENED = "notification_opened",
    PAGE_VIEW = "page_view",
    FEATURE_USAGE = "feature_usage",
    BUTTON_CLICK = "button_click",
    FORM_SUBMISSION = "form_submission",
    SEARCH_QUERY = "search_query",
    SEARCH_RESULT_CLICK = "search_result_click",
    FILTER_APPLIED = "filter_applied",
    CATEGORY_BROWSE = "category_browse",
    SESSION_START = "session_start",
    SESSION_END = "session_end",
    TIME_SPENT = "time_spent",
    SCROLL_DEPTH = "scroll_depth",
    CONVERSION = "conversion",
    REVENUE = "revenue",
    LEAD_GENERATED = "lead_generated",
    REFERRAL = "referral",
    ERROR_OCCURRED = "error_occurred",
    API_ERROR = "api_error",
    PAYMENT_ERROR = "payment_error",
    SYSTEM_ERROR = "system_error"
}
export declare enum EventCategory {
    USER = "user",
    EXPERT = "expert",
    SERVICE = "service",
    BOOKING = "booking",
    PAYMENT = "payment",
    REVIEW = "review",
    COMMUNICATION = "communication",
    NAVIGATION = "navigation",
    SEARCH = "search",
    ENGAGEMENT = "engagement",
    BUSINESS = "business",
    ERROR = "error",
    SYSTEM = "system"
}
export declare enum DeviceType {
    DESKTOP = "desktop",
    MOBILE = "mobile",
    TABLET = "tablet",
    UNKNOWN = "unknown"
}
export declare enum Platform {
    WEB = "web",
    MOBILE_APP = "mobile_app",
    API = "api",
    ADMIN = "admin"
}
export declare class AnalyticsEvent {
    id: number;
    event_type: EventType;
    event_category: EventCategory;
    event_name: string;
    event_description?: string;
    user_id?: number;
    session_id?: string;
    anonymous_id?: string;
    user_role?: string;
    platform: Platform;
    device_type: DeviceType;
    user_agent?: string;
    browser?: string;
    browser_version?: string;
    operating_system?: string;
    app_version?: string;
    ip_address?: string;
    location_country?: string;
    location_region?: string;
    location_city?: string;
    location_postal_code?: string;
    timezone?: string;
    page_url?: string;
    page_title?: string;
    page_path?: string;
    referrer_url?: string;
    referrer_domain?: string;
    utm_source?: string;
    utm_medium?: string;
    utm_campaign?: string;
    utm_term?: string;
    utm_content?: string;
    properties?: {
        value?: number;
        quantity?: number;
        category?: string;
        label?: string;
        service_id?: number;
        service_title?: string;
        service_category?: string;
        service_price?: number;
        booking_id?: number;
        expert_id?: number;
        expert_name?: string;
        booking_date?: string;
        booking_amount?: number;
        query?: string;
        filters?: Record<string, any>;
        results_count?: number;
        result_position?: number;
        payment_id?: string;
        payment_method?: string;
        amount?: number;
        currency?: string;
        error_message?: string;
        error_code?: string;
        error_stack?: string;
        [key: string]: any;
    };
    timestamp: Date;
    duration_ms?: number;
    event_end_timestamp?: Date;
    experiments?: {
        [experimentId: string]: {
            variant: string;
            version: string;
        };
    };
    cohort?: string;
    user_segments?: string[];
    revenue?: number;
    revenue_currency?: string;
    is_conversion: boolean;
    conversion_type?: string;
    is_synthetic: boolean;
    data_source?: string;
    event_count: number;
    batch_id?: string;
    is_anonymous: boolean;
    consent_given: boolean;
    consent_type?: string;
    event_date: Date;
    event_hour: number;
    event_day_of_week: number;
    event_week: number;
    event_month: number;
    event_year: number;
    created_at: Date;
    get is_recent(): boolean;
    get is_mobile(): boolean;
    get is_weekend(): boolean;
    get formatted_timestamp(): string;
    get event_display_name(): string;
    get location_display(): string;
    get has_revenue(): boolean;
    /**
     * Set time-based index fields
     */
    setTimeIndexes(): void;
    /**
     * Get ISO week number
     */
    private getWeekNumber;
    /**
     * Add custom property
     */
    addProperty(key: string, value: any): void;
    /**
     * Get property value
     */
    getProperty(key: string): any;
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
    }): boolean;
    /**
     * Get event summary for dashboards
     */
    toSummary(): any;
    /**
     * Convert to JSON (exclude sensitive fields)
     */
    toJSON(): Partial<AnalyticsEvent>;
}
