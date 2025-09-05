/**
 * Expert Near - Request Validation Middleware
 * Joi-based request validation with detailed error responses
 */

import { Request, Response, NextFunction } from 'express';
import { Schema, ValidationError } from 'joi';
import { logger } from '@/utils/logger';

/**
 * Validate request data against Joi schema
 */
export const validateRequest = (schema: Schema, property: 'body' | 'query' | 'params' = 'body') => {
  return (req: Request, res: Response, next: NextFunction): void => {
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

        logger.debug('Validation error:', {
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

    } catch (validationError) {
      logger.error('Validation middleware error:', validationError);
      res.status(500).json({
        success: false,
        message: 'Internal validation error',
        code: 'VALIDATION_INTERNAL_ERROR'
      });
    }
  };
};

/**
 * Validate request body
 */
export const validateBody = (schema: Schema) => validateRequest(schema, 'body');

/**
 * Validate query parameters
 */
export const validateQuery = (schema: Schema) => validateRequest(schema, 'query');

/**
 * Validate URL parameters
 */
export const validateParams = (schema: Schema) => validateRequest(schema, 'params');

/**
 * Custom validation function for complex scenarios
 */
export const customValidate = (validationFn: (req: Request) => { isValid: boolean; errors?: any[] }) => {
  return (req: Request, res: Response, next: NextFunction): void => {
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

    } catch (error) {
      logger.error('Custom validation error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal validation error',
        code: 'VALIDATION_INTERNAL_ERROR'
      });
    }
  };
};

/**
 * Sanitize input to prevent XSS and injection attacks
 */
export const sanitizeInput = (req: Request, res: Response, next: NextFunction): void => {
  try {
    // Recursively sanitize object properties
    const sanitizeObject = (obj: any): any => {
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
        const sanitized: any = {};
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

  } catch (error) {
    logger.error('Input sanitization error:', error);
    next(); // Continue even if sanitization fails
  }
};