"use strict";
/**
 * Expert Near - Premium Service Validators
 * Comprehensive validation schemas for service management endpoints
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.serviceReportSchema = exports.priceEstimateSchema = exports.quoteRequestSchema = exports.updateServiceStatusSchema = exports.bulkUpdateSchema = exports.serviceParamsSchema = exports.serviceQuerySchema = exports.searchServicesSchema = exports.updateServiceSchema = exports.createServiceSchema = void 0;
const joi_1 = __importDefault(require("joi"));
const Service_1 = require("../models/Service");
// === COMMON VALIDATION PATTERNS ===
const priceSchema = joi_1.default.number()
    .min(0)
    .max(100000)
    .precision(2)
    .messages({
    'number.min': 'Price must be positive',
    'number.max': 'Price cannot exceed $100,000',
    'number.precision': 'Price can have at most 2 decimal places'
});
const durationSchema = joi_1.default.number()
    .integer()
    .min(1)
    .max(10080) // Max 1 week in minutes
    .messages({
    'number.min': 'Duration must be at least 1 unit',
    'number.max': 'Duration cannot exceed 1 week'
});
const coordinateSchema = joi_1.default.number()
    .min(-180)
    .max(180)
    .messages({
    'number.min': 'Invalid coordinate value',
    'number.max': 'Invalid coordinate value'
});
const slugSchema = joi_1.default.string()
    .pattern(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .min(3)
    .max(250)
    .messages({
    'string.pattern.base': 'Slug must contain only lowercase letters, numbers, and hyphens',
    'string.min': 'Slug must be at least 3 characters',
    'string.max': 'Slug cannot exceed 250 characters'
});
// === CREATE SERVICE SCHEMA ===
exports.createServiceSchema = joi_1.default.object({
    // Basic information
    title: joi_1.default.string()
        .trim()
        .min(5)
        .max(200)
        .required()
        .messages({
        'string.min': 'Service title must be at least 5 characters',
        'string.max': 'Service title cannot exceed 200 characters',
        'any.required': 'Service title is required'
    }),
    description: joi_1.default.string()
        .trim()
        .min(20)
        .max(2000)
        .required()
        .messages({
        'string.min': 'Description must be at least 20 characters',
        'string.max': 'Description cannot exceed 2000 characters',
        'any.required': 'Service description is required'
    }),
    short_description: joi_1.default.string()
        .trim()
        .min(10)
        .max(500)
        .optional()
        .messages({
        'string.min': 'Short description must be at least 10 characters',
        'string.max': 'Short description cannot exceed 500 characters'
    }),
    category_id: joi_1.default.number()
        .integer()
        .positive()
        .required()
        .messages({
        'number.positive': 'Category ID must be positive',
        'any.required': 'Service category is required'
    }),
    // Service classification
    service_type: joi_1.default.string()
        .valid(...Object.values(Service_1.ServiceType))
        .default(Service_1.ServiceType.PREMIUM_HOME)
        .messages({
        'any.only': 'Service type must be on_site, remote, or hybrid'
    }),
    pricing_type: joi_1.default.string()
        .valid(...Object.values(Service_1.PricingType))
        .default(Service_1.PricingType.HOURLY)
        .messages({
        'any.only': 'Pricing type must be fixed, hourly, quote_based, or package'
    }),
    // Pricing information
    base_price: priceSchema.optional(),
    hourly_rate: priceSchema.optional(),
    minimum_charge: priceSchema.optional(),
    maximum_price: priceSchema.optional(),
    price_display: joi_1.default.string()
        .trim()
        .max(100)
        .optional()
        .messages({
        'string.max': 'Price display text cannot exceed 100 characters'
    }),
    // Duration and scheduling
    estimated_duration: durationSchema.optional(),
    duration_unit: joi_1.default.string()
        .valid(...Object.values(Service_1.DurationUnit))
        .default(Service_1.DurationUnit.HOURS)
        .messages({
        'any.only': 'Duration unit must be minutes, hours, days, or weeks'
    }),
    preparation_time_minutes: joi_1.default.number()
        .integer()
        .min(0)
        .max(480) // Max 8 hours
        .optional()
        .messages({
        'number.min': 'Preparation time must be positive',
        'number.max': 'Preparation time cannot exceed 8 hours'
    }),
    buffer_time_minutes: joi_1.default.number()
        .integer()
        .min(0)
        .max(120) // Max 2 hours
        .optional()
        .messages({
        'number.min': 'Buffer time must be positive',
        'number.max': 'Buffer time cannot exceed 2 hours'
    }),
    // Booking settings
    is_bookable: joi_1.default.boolean().default(true),
    requires_consultation: joi_1.default.boolean().default(false),
    auto_accept_booking: joi_1.default.boolean().default(false),
    advance_booking_hours: joi_1.default.number()
        .integer()
        .min(1)
        .max(8760) // Max 1 year
        .optional()
        .messages({
        'number.min': 'Advance booking hours must be at least 1',
        'number.max': 'Advance booking hours cannot exceed 1 year'
    }),
    max_advance_booking_days: joi_1.default.number()
        .integer()
        .min(1)
        .max(365)
        .optional()
        .messages({
        'number.min': 'Max advance booking days must be at least 1',
        'number.max': 'Max advance booking days cannot exceed 365'
    }),
    // Service features
    included_features: joi_1.default.array()
        .items(joi_1.default.string().trim().min(1).max(100))
        .max(20)
        .default([])
        .messages({
        'array.max': 'Cannot have more than 20 included features',
        'string.min': 'Feature cannot be empty',
        'string.max': 'Feature cannot exceed 100 characters'
    }),
    excluded_features: joi_1.default.array()
        .items(joi_1.default.string().trim().min(1).max(100))
        .max(20)
        .default([])
        .messages({
        'array.max': 'Cannot have more than 20 excluded features'
    }),
    required_materials: joi_1.default.array()
        .items(joi_1.default.string().trim().min(1).max(100))
        .max(20)
        .default([])
        .messages({
        'array.max': 'Cannot have more than 20 required materials'
    }),
    included_materials: joi_1.default.array()
        .items(joi_1.default.string().trim().min(1).max(100))
        .max(20)
        .default([])
        .messages({
        'array.max': 'Cannot have more than 20 included materials'
    }),
    service_tags: joi_1.default.array()
        .items(joi_1.default.string().trim().min(1).max(50).alphanum())
        .max(10)
        .default([])
        .messages({
        'array.max': 'Cannot have more than 10 service tags',
        'string.alphanum': 'Tags can only contain letters and numbers'
    }),
    // Location and travel
    travel_included: joi_1.default.boolean().default(false),
    travel_fee_per_km: priceSchema.optional(),
    max_travel_distance_km: joi_1.default.number()
        .integer()
        .min(1)
        .max(200)
        .optional()
        .messages({
        'number.min': 'Max travel distance must be at least 1 km',
        'number.max': 'Max travel distance cannot exceed 200 km'
    }),
    // Business settings
    business_settings: joi_1.default.object({
        instant_booking: joi_1.default.boolean().optional(),
        require_deposit: joi_1.default.boolean().optional(),
        deposit_percentage: joi_1.default.number().min(0).max(100).optional(),
        cancellation_policy: joi_1.default.string().valid('flexible', 'moderate', 'strict').optional(),
        cancellation_fee_percentage: joi_1.default.number().min(0).max(100).optional(),
        warranty_period_days: joi_1.default.number().integer().min(0).max(1095).optional(), // Max 3 years
        follow_up_included: joi_1.default.boolean().optional(),
        satisfaction_guarantee: joi_1.default.boolean().optional(),
        weekend_rate_multiplier: joi_1.default.number().min(1).max(3).optional(),
        holiday_rate_multiplier: joi_1.default.number().min(1).max(3).optional(),
        emergency_rate_multiplier: joi_1.default.number().min(1).max(5).optional(),
        photo_documentation: joi_1.default.boolean().optional(),
        progress_updates: joi_1.default.boolean().optional(),
        cleanup_included: joi_1.default.boolean().optional()
    }).optional(),
    // SEO
    meta_title: joi_1.default.string()
        .trim()
        .max(200)
        .optional()
        .messages({
        'string.max': 'Meta title cannot exceed 200 characters'
    }),
    meta_description: joi_1.default.string()
        .trim()
        .max(500)
        .optional()
        .messages({
        'string.max': 'Meta description cannot exceed 500 characters'
    }),
    seo_keywords: joi_1.default.array()
        .items(joi_1.default.string().trim().min(1).max(50))
        .max(10)
        .default([])
        .messages({
        'array.max': 'Cannot have more than 10 SEO keywords'
    })
});
// === UPDATE SERVICE SCHEMA ===
exports.updateServiceSchema = joi_1.default.object({
    title: joi_1.default.string()
        .trim()
        .min(5)
        .max(200)
        .optional(),
    description: joi_1.default.string()
        .trim()
        .min(20)
        .max(2000)
        .optional(),
    short_description: joi_1.default.string()
        .trim()
        .min(10)
        .max(500)
        .optional()
        .allow(''),
    category_id: joi_1.default.number()
        .integer()
        .positive()
        .optional(),
    service_type: joi_1.default.string()
        .valid(...Object.values(Service_1.ServiceType))
        .optional(),
    pricing_type: joi_1.default.string()
        .valid(...Object.values(Service_1.PricingType))
        .optional(),
    base_price: priceSchema.optional().allow(null),
    hourly_rate: priceSchema.optional().allow(null),
    minimum_charge: priceSchema.optional().allow(null),
    maximum_price: priceSchema.optional().allow(null),
    price_display: joi_1.default.string().trim().max(100).optional().allow(''),
    estimated_duration: durationSchema.optional().allow(null),
    duration_unit: joi_1.default.string().valid(...Object.values(Service_1.DurationUnit)).optional(),
    preparation_time_minutes: joi_1.default.number().integer().min(0).max(480).optional().allow(null),
    buffer_time_minutes: joi_1.default.number().integer().min(0).max(120).optional().allow(null),
    is_bookable: joi_1.default.boolean().optional(),
    requires_consultation: joi_1.default.boolean().optional(),
    auto_accept_booking: joi_1.default.boolean().optional(),
    advance_booking_hours: joi_1.default.number().integer().min(1).max(8760).optional().allow(null),
    max_advance_booking_days: joi_1.default.number().integer().min(1).max(365).optional().allow(null),
    included_features: joi_1.default.array()
        .items(joi_1.default.string().trim().min(1).max(100))
        .max(20)
        .optional(),
    excluded_features: joi_1.default.array()
        .items(joi_1.default.string().trim().min(1).max(100))
        .max(20)
        .optional(),
    required_materials: joi_1.default.array()
        .items(joi_1.default.string().trim().min(1).max(100))
        .max(20)
        .optional(),
    included_materials: joi_1.default.array()
        .items(joi_1.default.string().trim().min(1).max(100))
        .max(20)
        .optional(),
    service_tags: joi_1.default.array()
        .items(joi_1.default.string().trim().min(1).max(50).alphanum())
        .max(10)
        .optional(),
    travel_included: joi_1.default.boolean().optional(),
    travel_fee_per_km: priceSchema.optional().allow(null),
    max_travel_distance_km: joi_1.default.number().integer().min(1).max(200).optional().allow(null),
    business_settings: joi_1.default.object({
        instant_booking: joi_1.default.boolean().optional(),
        require_deposit: joi_1.default.boolean().optional(),
        deposit_percentage: joi_1.default.number().min(0).max(100).optional(),
        cancellation_policy: joi_1.default.string().valid('flexible', 'moderate', 'strict').optional(),
        cancellation_fee_percentage: joi_1.default.number().min(0).max(100).optional(),
        warranty_period_days: joi_1.default.number().integer().min(0).max(1095).optional(),
        follow_up_included: joi_1.default.boolean().optional(),
        satisfaction_guarantee: joi_1.default.boolean().optional(),
        weekend_rate_multiplier: joi_1.default.number().min(1).max(3).optional(),
        holiday_rate_multiplier: joi_1.default.number().min(1).max(3).optional(),
        emergency_rate_multiplier: joi_1.default.number().min(1).max(5).optional(),
        photo_documentation: joi_1.default.boolean().optional(),
        progress_updates: joi_1.default.boolean().optional(),
        cleanup_included: joi_1.default.boolean().optional()
    }).optional(),
    meta_title: joi_1.default.string().trim().max(200).optional().allow(''),
    meta_description: joi_1.default.string().trim().max(500).optional().allow(''),
    seo_keywords: joi_1.default.array()
        .items(joi_1.default.string().trim().min(1).max(50))
        .max(10)
        .optional(),
    sort_order: joi_1.default.number().integer().min(0).optional()
});
// === SERVICE SEARCH SCHEMA ===
exports.searchServicesSchema = joi_1.default.object({
    // Search query
    query: joi_1.default.string()
        .trim()
        .min(1)
        .max(200)
        .optional()
        .messages({
        'string.min': 'Search query cannot be empty',
        'string.max': 'Search query cannot exceed 200 characters'
    }),
    // Location filters
    latitude: coordinateSchema.optional(),
    longitude: coordinateSchema.optional(),
    radius: joi_1.default.number()
        .min(1)
        .max(200)
        .default(25)
        .optional()
        .messages({
        'number.min': 'Radius must be at least 1 km',
        'number.max': 'Radius cannot exceed 200 km'
    }),
    address: joi_1.default.string()
        .trim()
        .max(500)
        .optional()
        .messages({
        'string.max': 'Address cannot exceed 500 characters'
    }),
    city: joi_1.default.string()
        .trim()
        .max(100)
        .optional()
        .messages({
        'string.max': 'City cannot exceed 100 characters'
    }),
    // Category and type filters
    category_id: joi_1.default.number().integer().positive().optional(),
    service_type: joi_1.default.string().valid(...Object.values(Service_1.ServiceType)).optional(),
    pricing_type: joi_1.default.string().valid(...Object.values(Service_1.PricingType)).optional(),
    // Price filters
    price_min: priceSchema.optional(),
    price_max: priceSchema.optional(),
    // Rating filter
    min_rating: joi_1.default.number()
        .min(0)
        .max(5)
        .optional()
        .messages({
        'number.min': 'Minimum rating must be 0 or higher',
        'number.max': 'Minimum rating cannot exceed 5'
    }),
    // Availability filters
    available_date: joi_1.default.date().iso().min('now').optional(),
    available_time: joi_1.default.string().pattern(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).optional(),
    is_bookable: joi_1.default.boolean().optional(),
    instant_booking: joi_1.default.boolean().optional(),
    // Service features
    has_guarantee: joi_1.default.boolean().optional(),
    includes_materials: joi_1.default.boolean().optional(),
    travel_included: joi_1.default.boolean().optional(),
    // Expert filters
    expert_verified: joi_1.default.boolean().optional(),
    expert_premium: joi_1.default.boolean().optional(),
    // Tags
    tags: joi_1.default.array()
        .items(joi_1.default.string().trim().max(50))
        .max(10)
        .optional(),
    // Sorting
    sort_by: joi_1.default.string()
        .valid('relevance', 'price_asc', 'price_desc', 'rating', 'popularity', 'newest', 'distance', 'completion_rate', 'response_time')
        .default('relevance')
        .optional(),
    // Pagination
    page: joi_1.default.number().integer().min(1).default(1).optional(),
    limit: joi_1.default.number().integer().min(1).max(50).default(20).optional()
});
// === SERVICE QUERY SCHEMA (for general listing) ===
exports.serviceQuerySchema = joi_1.default.object({
    category_id: joi_1.default.number().integer().positive().optional(),
    expert_id: joi_1.default.number().integer().positive().optional(),
    status: joi_1.default.string().valid(...Object.values(Service_1.ServiceStatus)).optional(),
    is_featured: joi_1.default.boolean().optional(),
    is_popular: joi_1.default.boolean().optional(),
    is_trending: joi_1.default.boolean().optional(),
    sort_by: joi_1.default.string()
        .valid('created_at', 'updated_at', 'price', 'rating', 'popularity', 'title')
        .default('created_at')
        .optional(),
    sort_order: joi_1.default.string().valid('asc', 'desc').default('desc').optional(),
    page: joi_1.default.number().integer().min(1).default(1).optional(),
    limit: joi_1.default.number().integer().min(1).max(50).default(20).optional()
});
// === SERVICE PARAMS SCHEMA ===
exports.serviceParamsSchema = joi_1.default.object({
    id: joi_1.default.alternatives().try(joi_1.default.number().integer().positive(), slugSchema).required().messages({
        'any.required': 'Service ID or slug is required'
    }),
    categoryId: joi_1.default.number().integer().positive().optional(),
    imageId: joi_1.default.number().integer().positive().optional()
});
// === BULK UPDATE SCHEMA ===
exports.bulkUpdateSchema = joi_1.default.object({
    service_ids: joi_1.default.array()
        .items(joi_1.default.number().integer().positive())
        .min(1)
        .max(100)
        .required()
        .messages({
        'array.min': 'At least one service ID is required',
        'array.max': 'Cannot update more than 100 services at once',
        'any.required': 'Service IDs are required'
    }),
    action: joi_1.default.string()
        .valid('activate', 'deactivate', 'approve', 'reject', 'feature', 'unfeature')
        .required()
        .messages({
        'any.only': 'Invalid bulk action',
        'any.required': 'Bulk action is required'
    }),
    reason: joi_1.default.string()
        .trim()
        .max(500)
        .optional()
        .messages({
        'string.max': 'Reason cannot exceed 500 characters'
    })
});
// === SERVICE STATUS UPDATE SCHEMA ===
exports.updateServiceStatusSchema = joi_1.default.object({
    status: joi_1.default.string()
        .valid(...Object.values(Service_1.ServiceStatus))
        .required()
        .messages({
        'any.only': 'Invalid service status',
        'any.required': 'Service status is required'
    }),
    reason: joi_1.default.string()
        .trim()
        .max(500)
        .optional()
        .messages({
        'string.max': 'Status change reason cannot exceed 500 characters'
    })
});
// === QUOTE REQUEST SCHEMA ===
exports.quoteRequestSchema = joi_1.default.object({
    message: joi_1.default.string()
        .trim()
        .min(20)
        .max(1000)
        .required()
        .messages({
        'string.min': 'Quote request message must be at least 20 characters',
        'string.max': 'Quote request message cannot exceed 1000 characters',
        'any.required': 'Quote request message is required'
    }),
    preferred_date: joi_1.default.date()
        .iso()
        .min('now')
        .optional()
        .messages({
        'date.min': 'Preferred date cannot be in the past'
    }),
    budget_range: joi_1.default.object({
        min: priceSchema.optional(),
        max: priceSchema.optional()
    }).optional(),
    contact_preference: joi_1.default.string()
        .valid('email', 'phone', 'app')
        .default('app')
        .optional(),
    additional_requirements: joi_1.default.string()
        .trim()
        .max(500)
        .optional()
        .messages({
        'string.max': 'Additional requirements cannot exceed 500 characters'
    })
});
// === PRICE ESTIMATE SCHEMA ===
exports.priceEstimateSchema = joi_1.default.object({
    duration_hours: joi_1.default.number()
        .min(0.25)
        .max(168) // Max 1 week
        .optional()
        .messages({
        'number.min': 'Duration must be at least 15 minutes',
        'number.max': 'Duration cannot exceed 1 week'
    }),
    service_date: joi_1.default.date().iso().min('now').optional(),
    travel_distance_km: joi_1.default.number().min(0).max(200).optional(),
    is_emergency: joi_1.default.boolean().default(false).optional(),
    is_weekend: joi_1.default.boolean().default(false).optional(),
    additional_requirements: joi_1.default.array()
        .items(joi_1.default.string().trim().max(100))
        .max(10)
        .default([])
        .optional()
});
// === SERVICE REPORT SCHEMA ===
exports.serviceReportSchema = joi_1.default.object({
    reason: joi_1.default.string()
        .valid('inappropriate_content', 'misleading_information', 'fake_service', 'spam', 'copyright_violation', 'other')
        .required()
        .messages({
        'any.only': 'Invalid report reason',
        'any.required': 'Report reason is required'
    }),
    description: joi_1.default.string()
        .trim()
        .min(10)
        .max(1000)
        .required()
        .messages({
        'string.min': 'Report description must be at least 10 characters',
        'string.max': 'Report description cannot exceed 1000 characters',
        'any.required': 'Report description is required'
    }),
    evidence_urls: joi_1.default.array()
        .items(joi_1.default.string().uri())
        .max(5)
        .default([])
        .optional()
        .messages({
        'array.max': 'Cannot provide more than 5 evidence URLs'
    })
});
//# sourceMappingURL=service.validators.js.map