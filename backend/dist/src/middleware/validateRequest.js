"use strict";
/**
 * Expert Near - Request Validation Middleware
 * Joi-based request validation with detailed error responses
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.sanitizeInput = exports.customValidate = exports.validateParams = exports.validateQuery = exports.validateBody = exports.validateRequest = void 0;
const logger_1 = require("../utils/logger");
/**
 * Validate request data against Joi schema
 */
const validateRequest = (schema, property = 'body') => {
    return (req, res, next) => {
        try {
            const { error, value } = schema.validate(req[property], {
                abortEarly: false, // Get all validation errors
                allowUnknown: false, // Don't allow unknown fields
                stripUnknown: true // Remove unknown fields
            });
            if (error) {
                const validationErrors = error.details.map((detail) => ({
                    field: detail.path.join('.'),
                    message: detail.message,
                    value: detail.context?.value,
                    type: detail.type
                }));
                logger_1.logger.debug('Validation error:', {
                    endpoint: req.path,
                    method: req.method,
                    errors: validationErrors
                });
                res.status(400).json({
                    success: false,
                    message: 'Validation failed',
                    code: 'VALIDATION_ERROR',
                    errors: validationErrors,
                    details: {
                        total_errors: validationErrors.length,
                        invalid_fields: validationErrors.map(e => e.field)
                    }
                });
                return;
            }
            // Replace the property with validated/sanitized value
            req[property] = value;
            next();
        }
        catch (validationError) {
            logger_1.logger.error('Validation middleware error:', validationError);
            res.status(500).json({
                success: false,
                message: 'Internal validation error',
                code: 'VALIDATION_INTERNAL_ERROR'
            });
        }
    };
};
exports.validateRequest = validateRequest;
/**
 * Validate request body
 */
const validateBody = (schema) => (0, exports.validateRequest)(schema, 'body');
exports.validateBody = validateBody;
/**
 * Validate query parameters
 */
const validateQuery = (schema) => (0, exports.validateRequest)(schema, 'query');
exports.validateQuery = validateQuery;
/**
 * Validate URL parameters
 */
const validateParams = (schema) => (0, exports.validateRequest)(schema, 'params');
exports.validateParams = validateParams;
/**
 * Custom validation function for complex scenarios
 */
const customValidate = (validationFn) => {
    return (req, res, next) => {
        try {
            const result = validationFn(req);
            if (!result.isValid) {
                res.status(400).json({
                    success: false,
                    message: 'Custom validation failed',
                    code: 'CUSTOM_VALIDATION_ERROR',
                    errors: result.errors || []
                });
                return;
            }
            next();
        }
        catch (error) {
            logger_1.logger.error('Custom validation error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal validation error',
                code: 'VALIDATION_INTERNAL_ERROR'
            });
        }
    };
};
exports.customValidate = customValidate;
/**
 * Sanitize input to prevent XSS and injection attacks
 */
const sanitizeInput = (req, _res, next) => {
    try {
        // Recursively sanitize object properties
        const sanitizeObject = (obj) => {
            if (typeof obj === 'string') {
                return obj
                    .trim()
                    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '') // Remove script tags
                    .replace(/javascript:/gi, '') // Remove javascript: URLs
                    .replace(/on\w+\s*=/gi, ''); // Remove event handlers
            }
            if (Array.isArray(obj)) {
                return obj.map(sanitizeObject);
            }
            if (obj && typeof obj === 'object') {
                const sanitized = {};
                for (const [key, value] of Object.entries(obj)) {
                    sanitized[key] = sanitizeObject(value);
                }
                return sanitized;
            }
            return obj;
        };
        // Sanitize request body, query, and params
        if (req.body) {
            req.body = sanitizeObject(req.body);
        }
        if (req.query) {
            req.query = sanitizeObject(req.query);
        }
        if (req.params) {
            req.params = sanitizeObject(req.params);
        }
        next();
    }
    catch (error) {
        logger_1.logger.error('Input sanitization error:', error);
        next(); // Continue even if sanitization fails
    }
};
exports.sanitizeInput = sanitizeInput;
//# sourceMappingURL=validateRequest.js.map