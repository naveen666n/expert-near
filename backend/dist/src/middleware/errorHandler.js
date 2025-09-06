"use strict";
/**
 * Expert Near - Premium Error Handler Middleware
 * Centralized error handling with detailed logging
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.asyncHandler = exports.errorHandler = void 0;
const logger_1 = require("@/utils/logger");
/**
 * Create standardized error response
 */
const createErrorResponse = (error, isProduction) => {
    const baseResponse = {
        success: false,
        message: error.message || 'Internal Server Error',
        code: error.code || 'INTERNAL_ERROR',
        timestamp: new Date().toISOString(),
    };
    // In development, include more details
    if (!isProduction) {
        return {
            ...baseResponse,
            stack: error.stack,
            details: error.details,
        };
    }
    return baseResponse;
};
/**
 * Handle different types of errors
 */
const handleSpecificErrors = (error) => {
    let appError = error;
    // Database errors
    if (error.name === 'ValidationError') {
        appError.statusCode = 400;
        appError.code = 'VALIDATION_ERROR';
        appError.message = 'Validation failed';
        appError.details = error.details;
    }
    // JWT errors
    if (error.name === 'JsonWebTokenError') {
        appError.statusCode = 401;
        appError.code = 'INVALID_TOKEN';
        appError.message = 'Invalid authentication token';
    }
    if (error.name === 'TokenExpiredError') {
        appError.statusCode = 401;
        appError.code = 'TOKEN_EXPIRED';
        appError.message = 'Authentication token has expired';
    }
    // Database connection errors
    if (error.code === 'ECONNREFUSED') {
        appError.statusCode = 503;
        appError.code = 'DATABASE_CONNECTION_ERROR';
        appError.message = 'Database connection failed';
    }
    // Duplicate key errors (PostgreSQL)
    if (error.code === '23505') {
        appError.statusCode = 409;
        appError.code = 'DUPLICATE_ENTRY';
        appError.message = 'Resource already exists';
    }
    // Foreign key errors (PostgreSQL)
    if (error.code === '23503') {
        appError.statusCode = 400;
        appError.code = 'INVALID_REFERENCE';
        appError.message = 'Referenced resource does not exist';
    }
    // Syntax errors (PostgreSQL)
    if (error.code === '42601') {
        appError.statusCode = 500;
        appError.code = 'DATABASE_QUERY_ERROR';
        appError.message = 'Database query error';
    }
    return appError;
};
/**
 * Global error handling middleware
 */
const errorHandler = (error, req, res, _next) => {
    const isProduction = process.env.NODE_ENV === 'production';
    // Handle specific error types
    const processedError = handleSpecificErrors(error);
    // Set default values
    processedError.statusCode = processedError.statusCode || 500;
    processedError.status = processedError.status || 'error';
    // Log error details
    const logDetails = {
        message: processedError.message,
        statusCode: processedError.statusCode,
        stack: processedError.stack,
        url: req.url,
        method: req.method,
        ip: req.ip,
        userAgent: req.get('User-Agent'),
        userId: req.user?.id,
        timestamp: new Date().toISOString(),
    };
    // Log based on error severity
    if (processedError.statusCode >= 500) {
        logger_1.logger.error('Internal Server Error:', logDetails);
    }
    else if (processedError.statusCode >= 400) {
        logger_1.logger.warn('Client Error:', logDetails);
    }
    else {
        logger_1.logger.info('Request Error:', logDetails);
    }
    // Send error response
    const errorResponse = createErrorResponse(processedError, isProduction);
    res.status(processedError.statusCode).json(errorResponse);
};
exports.errorHandler = errorHandler;
/**
 * Async error wrapper for route handlers
 */
const asyncHandler = (fn) => {
    return (req, res, next) => {
        Promise.resolve(fn(req, res, next)).catch(next);
    };
};
exports.asyncHandler = asyncHandler;
exports.default = exports.errorHandler;
//# sourceMappingURL=errorHandler.js.map