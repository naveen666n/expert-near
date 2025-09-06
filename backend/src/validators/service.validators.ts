/**
 * Expert Near - Premium Service Validators
 * Comprehensive validation schemas for service management endpoints
 */

import Joi from 'joi';
import { ServiceStatus, ServiceType, PricingType, DurationUnit } from '../models/Service';

// === COMMON VALIDATION PATTERNS ===

const priceSchema = Joi.number()
  .min(0)
  .max(100000)
  .precision(2)
  .messages({
    'number.min': 'Price must be positive',
    'number.max': 'Price cannot exceed $100,000',
    'number.precision': 'Price can have at most 2 decimal places'
  });

const durationSchema = Joi.number()
  .integer()
  .min(1)
  .max(10080) // Max 1 week in minutes
  .messages({
    'number.min': 'Duration must be at least 1 unit',
    'number.max': 'Duration cannot exceed 1 week'
  });

const coordinateSchema = Joi.number()
  .min(-180)
  .max(180)
  .messages({
    'number.min': 'Invalid coordinate value',
    'number.max': 'Invalid coordinate value'
  });

const slugSchema = Joi.string()
  .pattern(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  .min(3)
  .max(250)
  .messages({
    'string.pattern.base': 'Slug must contain only lowercase letters, numbers, and hyphens',
    'string.min': 'Slug must be at least 3 characters',
    'string.max': 'Slug cannot exceed 250 characters'
  });

// === CREATE SERVICE SCHEMA ===
export const createServiceSchema = Joi.object({
  // Basic information
  title: Joi.string()
    .trim()
    .min(5)
    .max(200)
    .required()
    .messages({
      'string.min': 'Service title must be at least 5 characters',
      'string.max': 'Service title cannot exceed 200 characters',
      'any.required': 'Service title is required'
    }),

  description: Joi.string()
    .trim()
    .min(20)
    .max(2000)
    .required()
    .messages({
      'string.min': 'Description must be at least 20 characters',
      'string.max': 'Description cannot exceed 2000 characters',
      'any.required': 'Service description is required'
    }),

  short_description: Joi.string()
    .trim()
    .min(10)
    .max(500)
    .optional()
    .messages({
      'string.min': 'Short description must be at least 10 characters',
      'string.max': 'Short description cannot exceed 500 characters'
    }),

  category_id: Joi.number()
    .integer()
    .positive()
    .required()
    .messages({
      'number.positive': 'Category ID must be positive',
      'any.required': 'Service category is required'
    }),

  // Service classification
  service_type: Joi.string()
    .valid(...Object.values(ServiceType))
    .default(ServiceType.PREMIUM_HOME)
    .messages({
      'any.only': 'Service type must be on_site, remote, or hybrid'
    }),

  pricing_type: Joi.string()
    .valid(...Object.values(PricingType))
    .default(PricingType.HOURLY)
    .messages({
      'any.only': 'Pricing type must be fixed, hourly, quote_based, or package'
    }),

  // Pricing information
  base_price: priceSchema.optional(),
  hourly_rate: priceSchema.optional(),
  minimum_charge: priceSchema.optional(),
  maximum_price: priceSchema.optional(),
  price_display: Joi.string()
    .trim()
    .max(100)
    .optional()
    .messages({
      'string.max': 'Price display text cannot exceed 100 characters'
    }),

  // Duration and scheduling
  estimated_duration: durationSchema.optional(),
  duration_unit: Joi.string()
    .valid(...Object.values(DurationUnit))
    .default(DurationUnit.HOURS)
    .messages({
      'any.only': 'Duration unit must be minutes, hours, days, or weeks'
    }),

  preparation_time_minutes: Joi.number()
    .integer()
    .min(0)
    .max(480) // Max 8 hours
    .optional()
    .messages({
      'number.min': 'Preparation time must be positive',
      'number.max': 'Preparation time cannot exceed 8 hours'
    }),

  buffer_time_minutes: Joi.number()
    .integer()
    .min(0)
    .max(120) // Max 2 hours
    .optional()
    .messages({
      'number.min': 'Buffer time must be positive',
      'number.max': 'Buffer time cannot exceed 2 hours'
    }),

  // Booking settings
  is_bookable: Joi.boolean().default(true),
  requires_consultation: Joi.boolean().default(false),
  auto_accept_booking: Joi.boolean().default(false),

  advance_booking_hours: Joi.number()
    .integer()
    .min(1)
    .max(8760) // Max 1 year
    .optional()
    .messages({
      'number.min': 'Advance booking hours must be at least 1',
      'number.max': 'Advance booking hours cannot exceed 1 year'
    }),

  max_advance_booking_days: Joi.number()
    .integer()
    .min(1)
    .max(365)
    .optional()
    .messages({
      'number.min': 'Max advance booking days must be at least 1',
      'number.max': 'Max advance booking days cannot exceed 365'
    }),

  // Service features
  included_features: Joi.array()
    .items(Joi.string().trim().min(1).max(100))
    .max(20)
    .default([])
    .messages({
      'array.max': 'Cannot have more than 20 included features',
      'string.min': 'Feature cannot be empty',
      'string.max': 'Feature cannot exceed 100 characters'
    }),

  excluded_features: Joi.array()
    .items(Joi.string().trim().min(1).max(100))
    .max(20)
    .default([])
    .messages({
      'array.max': 'Cannot have more than 20 excluded features'
    }),

  required_materials: Joi.array()
    .items(Joi.string().trim().min(1).max(100))
    .max(20)
    .default([])
    .messages({
      'array.max': 'Cannot have more than 20 required materials'
    }),

  included_materials: Joi.array()
    .items(Joi.string().trim().min(1).max(100))
    .max(20)
    .default([])
    .messages({
      'array.max': 'Cannot have more than 20 included materials'
    }),

  service_tags: Joi.array()
    .items(Joi.string().trim().min(1).max(50).alphanum())
    .max(10)
    .default([])
    .messages({
      'array.max': 'Cannot have more than 10 service tags',
      'string.alphanum': 'Tags can only contain letters and numbers'
    }),

  // Location and travel
  travel_included: Joi.boolean().default(false),
  travel_fee_per_km: priceSchema.optional(),
  max_travel_distance_km: Joi.number()
    .integer()
    .min(1)
    .max(200)
    .optional()
    .messages({
      'number.min': 'Max travel distance must be at least 1 km',
      'number.max': 'Max travel distance cannot exceed 200 km'
    }),

  // Business settings
  business_settings: Joi.object({
    instant_booking: Joi.boolean().optional(),
    require_deposit: Joi.boolean().optional(),
    deposit_percentage: Joi.number().min(0).max(100).optional(),
    cancellation_policy: Joi.string().valid('flexible', 'moderate', 'strict').optional(),
    cancellation_fee_percentage: Joi.number().min(0).max(100).optional(),
    warranty_period_days: Joi.number().integer().min(0).max(1095).optional(), // Max 3 years
    follow_up_included: Joi.boolean().optional(),
    satisfaction_guarantee: Joi.boolean().optional(),
    weekend_rate_multiplier: Joi.number().min(1).max(3).optional(),
    holiday_rate_multiplier: Joi.number().min(1).max(3).optional(),
    emergency_rate_multiplier: Joi.number().min(1).max(5).optional(),
    photo_documentation: Joi.boolean().optional(),
    progress_updates: Joi.boolean().optional(),
    cleanup_included: Joi.boolean().optional()
  }).optional(),

  // SEO
  meta_title: Joi.string()
    .trim()
    .max(200)
    .optional()
    .messages({
      'string.max': 'Meta title cannot exceed 200 characters'
    }),

  meta_description: Joi.string()
    .trim()
    .max(500)
    .optional()
    .messages({
      'string.max': 'Meta description cannot exceed 500 characters'
    }),

  seo_keywords: Joi.array()
    .items(Joi.string().trim().min(1).max(50))
    .max(10)
    .default([])
    .messages({
      'array.max': 'Cannot have more than 10 SEO keywords'
    })
});

// === UPDATE SERVICE SCHEMA ===
export const updateServiceSchema = Joi.object({
  title: Joi.string()
    .trim()
    .min(5)
    .max(200)
    .optional(),

  description: Joi.string()
    .trim()
    .min(20)
    .max(2000)
    .optional(),

  short_description: Joi.string()
    .trim()
    .min(10)
    .max(500)
    .optional()
    .allow(''),

  category_id: Joi.number()
    .integer()
    .positive()
    .optional(),

  service_type: Joi.string()
    .valid(...Object.values(ServiceType))
    .optional(),

  pricing_type: Joi.string()
    .valid(...Object.values(PricingType))
    .optional(),

  base_price: priceSchema.optional().allow(null),
  hourly_rate: priceSchema.optional().allow(null),
  minimum_charge: priceSchema.optional().allow(null),
  maximum_price: priceSchema.optional().allow(null),
  price_display: Joi.string().trim().max(100).optional().allow(''),

  estimated_duration: durationSchema.optional().allow(null),
  duration_unit: Joi.string().valid(...Object.values(DurationUnit)).optional(),

  preparation_time_minutes: Joi.number().integer().min(0).max(480).optional().allow(null),
  buffer_time_minutes: Joi.number().integer().min(0).max(120).optional().allow(null),

  is_bookable: Joi.boolean().optional(),
  requires_consultation: Joi.boolean().optional(),
  auto_accept_booking: Joi.boolean().optional(),

  advance_booking_hours: Joi.number().integer().min(1).max(8760).optional().allow(null),
  max_advance_booking_days: Joi.number().integer().min(1).max(365).optional().allow(null),

  included_features: Joi.array()
    .items(Joi.string().trim().min(1).max(100))
    .max(20)
    .optional(),

  excluded_features: Joi.array()
    .items(Joi.string().trim().min(1).max(100))
    .max(20)
    .optional(),

  required_materials: Joi.array()
    .items(Joi.string().trim().min(1).max(100))
    .max(20)
    .optional(),

  included_materials: Joi.array()
    .items(Joi.string().trim().min(1).max(100))
    .max(20)
    .optional(),

  service_tags: Joi.array()
    .items(Joi.string().trim().min(1).max(50).alphanum())
    .max(10)
    .optional(),

  travel_included: Joi.boolean().optional(),
  travel_fee_per_km: priceSchema.optional().allow(null),
  max_travel_distance_km: Joi.number().integer().min(1).max(200).optional().allow(null),

  business_settings: Joi.object({
    instant_booking: Joi.boolean().optional(),
    require_deposit: Joi.boolean().optional(),
    deposit_percentage: Joi.number().min(0).max(100).optional(),
    cancellation_policy: Joi.string().valid('flexible', 'moderate', 'strict').optional(),
    cancellation_fee_percentage: Joi.number().min(0).max(100).optional(),
    warranty_period_days: Joi.number().integer().min(0).max(1095).optional(),
    follow_up_included: Joi.boolean().optional(),
    satisfaction_guarantee: Joi.boolean().optional(),
    weekend_rate_multiplier: Joi.number().min(1).max(3).optional(),
    holiday_rate_multiplier: Joi.number().min(1).max(3).optional(),
    emergency_rate_multiplier: Joi.number().min(1).max(5).optional(),
    photo_documentation: Joi.boolean().optional(),
    progress_updates: Joi.boolean().optional(),
    cleanup_included: Joi.boolean().optional()
  }).optional(),

  meta_title: Joi.string().trim().max(200).optional().allow(''),
  meta_description: Joi.string().trim().max(500).optional().allow(''),
  seo_keywords: Joi.array()
    .items(Joi.string().trim().min(1).max(50))
    .max(10)
    .optional(),

  sort_order: Joi.number().integer().min(0).optional()
});

// === SERVICE SEARCH SCHEMA ===
export const searchServicesSchema = Joi.object({
  // Search query
  query: Joi.string()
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
  radius: Joi.number()
    .min(1)
    .max(200)
    .default(25)
    .optional()
    .messages({
      'number.min': 'Radius must be at least 1 km',
      'number.max': 'Radius cannot exceed 200 km'
    }),

  address: Joi.string()
    .trim()
    .max(500)
    .optional()
    .messages({
      'string.max': 'Address cannot exceed 500 characters'
    }),

  city: Joi.string()
    .trim()
    .max(100)
    .optional()
    .messages({
      'string.max': 'City cannot exceed 100 characters'
    }),

  // Category and type filters
  category_id: Joi.number().integer().positive().optional(),
  service_type: Joi.string().valid(...Object.values(ServiceType)).optional(),
  pricing_type: Joi.string().valid(...Object.values(PricingType)).optional(),

  // Price filters
  price_min: priceSchema.optional(),
  price_max: priceSchema.optional(),

  // Rating filter
  min_rating: Joi.number()
    .min(0)
    .max(5)
    .optional()
    .messages({
      'number.min': 'Minimum rating must be 0 or higher',
      'number.max': 'Minimum rating cannot exceed 5'
    }),

  // Availability filters
  available_date: Joi.date().iso().min('now').optional(),
  available_time: Joi.string().pattern(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).optional(),
  is_bookable: Joi.boolean().optional(),
  instant_booking: Joi.boolean().optional(),

  // Service features
  has_guarantee: Joi.boolean().optional(),
  includes_materials: Joi.boolean().optional(),
  travel_included: Joi.boolean().optional(),

  // Expert filters
  expert_verified: Joi.boolean().optional(),
  expert_premium: Joi.boolean().optional(),

  // Tags
  tags: Joi.array()
    .items(Joi.string().trim().max(50))
    .max(10)
    .optional(),

  // Sorting
  sort_by: Joi.string()
    .valid(
      'relevance', 'price_asc', 'price_desc', 'rating', 'popularity',
      'newest', 'distance', 'completion_rate', 'response_time'
    )
    .default('relevance')
    .optional(),

  // Pagination
  page: Joi.number().integer().min(1).default(1).optional(),
  limit: Joi.number().integer().min(1).max(50).default(20).optional()
});

// === SERVICE QUERY SCHEMA (for general listing) ===
export const serviceQuerySchema = Joi.object({
  category_id: Joi.number().integer().positive().optional(),
  expert_id: Joi.number().integer().positive().optional(),
  status: Joi.string().valid(...Object.values(ServiceStatus)).optional(),
  is_featured: Joi.boolean().optional(),
  is_popular: Joi.boolean().optional(),
  is_trending: Joi.boolean().optional(),
  sort_by: Joi.string()
    .valid('created_at', 'updated_at', 'price', 'rating', 'popularity', 'title')
    .default('created_at')
    .optional(),
  sort_order: Joi.string().valid('asc', 'desc').default('desc').optional(),
  page: Joi.number().integer().min(1).default(1).optional(),
  limit: Joi.number().integer().min(1).max(50).default(20).optional()
});

// === SERVICE PARAMS SCHEMA ===
export const serviceParamsSchema = Joi.object({
  id: Joi.alternatives().try(
    Joi.number().integer().positive(),
    slugSchema
  ).required().messages({
    'any.required': 'Service ID or slug is required'
  }),
  categoryId: Joi.number().integer().positive().optional(),
  imageId: Joi.number().integer().positive().optional()
});

// === BULK UPDATE SCHEMA ===
export const bulkUpdateSchema = Joi.object({
  service_ids: Joi.array()
    .items(Joi.number().integer().positive())
    .min(1)
    .max(100)
    .required()
    .messages({
      'array.min': 'At least one service ID is required',
      'array.max': 'Cannot update more than 100 services at once',
      'any.required': 'Service IDs are required'
    }),

  action: Joi.string()
    .valid('activate', 'deactivate', 'approve', 'reject', 'feature', 'unfeature')
    .required()
    .messages({
      'any.only': 'Invalid bulk action',
      'any.required': 'Bulk action is required'
    }),

  reason: Joi.string()
    .trim()
    .max(500)
    .optional()
    .messages({
      'string.max': 'Reason cannot exceed 500 characters'
    })
});

// === SERVICE STATUS UPDATE SCHEMA ===
export const updateServiceStatusSchema = Joi.object({
  status: Joi.string()
    .valid(...Object.values(ServiceStatus))
    .required()
    .messages({
      'any.only': 'Invalid service status',
      'any.required': 'Service status is required'
    }),

  reason: Joi.string()
    .trim()
    .max(500)
    .optional()
    .messages({
      'string.max': 'Status change reason cannot exceed 500 characters'
    })
});

// === QUOTE REQUEST SCHEMA ===
export const quoteRequestSchema = Joi.object({
  message: Joi.string()
    .trim()
    .min(20)
    .max(1000)
    .required()
    .messages({
      'string.min': 'Quote request message must be at least 20 characters',
      'string.max': 'Quote request message cannot exceed 1000 characters',
      'any.required': 'Quote request message is required'
    }),

  preferred_date: Joi.date()
    .iso()
    .min('now')
    .optional()
    .messages({
      'date.min': 'Preferred date cannot be in the past'
    }),

  budget_range: Joi.object({
    min: priceSchema.optional(),
    max: priceSchema.optional()
  }).optional(),

  contact_preference: Joi.string()
    .valid('email', 'phone', 'app')
    .default('app')
    .optional(),

  additional_requirements: Joi.string()
    .trim()
    .max(500)
    .optional()
    .messages({
      'string.max': 'Additional requirements cannot exceed 500 characters'
    })
});

// === PRICE ESTIMATE SCHEMA ===
export const priceEstimateSchema = Joi.object({
  duration_hours: Joi.number()
    .min(0.25)
    .max(168) // Max 1 week
    .optional()
    .messages({
      'number.min': 'Duration must be at least 15 minutes',
      'number.max': 'Duration cannot exceed 1 week'
    }),

  service_date: Joi.date().iso().min('now').optional(),
  travel_distance_km: Joi.number().min(0).max(200).optional(),
  is_emergency: Joi.boolean().default(false).optional(),
  is_weekend: Joi.boolean().default(false).optional(),
  additional_requirements: Joi.array()
    .items(Joi.string().trim().max(100))
    .max(10)
    .default([])
    .optional()
});

// === SERVICE REPORT SCHEMA ===
export const serviceReportSchema = Joi.object({
  reason: Joi.string()
    .valid(
      'inappropriate_content',
      'misleading_information',
      'fake_service',
      'spam',
      'copyright_violation',
      'other'
    )
    .required()
    .messages({
      'any.only': 'Invalid report reason',
      'any.required': 'Report reason is required'
    }),

  description: Joi.string()
    .trim()
    .min(10)
    .max(1000)
    .required()
    .messages({
      'string.min': 'Report description must be at least 10 characters',
      'string.max': 'Report description cannot exceed 1000 characters',
      'any.required': 'Report description is required'
    }),

  evidence_urls: Joi.array()
    .items(Joi.string().uri())
    .max(5)
    .default([])
    .optional()
    .messages({
      'array.max': 'Cannot provide more than 5 evidence URLs'
    })
});