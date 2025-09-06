/**
 * Expert Near - Premium Error Handler Middleware
 * Centralized error handling with detailed logging
 */

import { Request, Response, NextFunction } from 'express';
import { logger } from '@/utils/logger';

export interface AppError extends Error {
  statusCode?: number;
  status?: string;
  isOperational?: boolean;
  code?: string;
  details?: any;
}

/**
 * Create standardized error response
 */
const createErrorResponse = (error: AppError, isProduction: boolean) => {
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
const handleSpecificErrors = (error: any): AppError => {
  let appError: AppError = error;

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
export const errorHandler = (
  error: AppError,
  req: Request,
  res: Response,
  _next: NextFunction
): void => {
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
    userId: (req as any).user?.id,
    timestamp: new Date().toISOString(),
  };

  // Log based on error severity
  if (processedError.statusCode >= 500) {
    logger.error('Internal Server Error:', logDetails);
  } else if (processedError.statusCode >= 400) {
    logger.warn('Client Error:', logDetails);
  } else {
    logger.info('Request Error:', logDetails);
  }

  // Send error response
  const errorResponse = createErrorResponse(processedError, isProduction);
  res.status(processedError.statusCode).json(errorResponse);
};

/**
 * Async error wrapper for route handlers
 */
export const asyncHandler = (fn: Function) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

export default errorHandler;