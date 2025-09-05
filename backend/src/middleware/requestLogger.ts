/**
 * Expert Near - Request Logger Middleware
 * Detailed request logging for debugging and monitoring
 */

import { Request, Response, NextFunction } from 'express';
import { logger } from '@/utils/logger';

/**
 * Enhanced request logging middleware
 */
export const requestLogger = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const startTime = Date.now();
  const requestId = Math.random().toString(36).substring(2, 15);

  // Add request ID to request object for tracking
  (req as any).requestId = requestId;

  // Log request details
  const requestInfo = {
    requestId,
    method: req.method,
    url: req.originalUrl,
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    contentType: req.get('Content-Type'),
    contentLength: req.get('Content-Length'),
    userId: (req as any).user?.id,
    timestamp: new Date().toISOString(),
  };

  logger.info('Incoming Request:', requestInfo);

  // Override res.end to log response
  const originalEnd = res.end;
  res.end = function(chunk?: any, encoding?: any): Response {
    const endTime = Date.now();
    const duration = endTime - startTime;

    const responseInfo = {
      requestId,
      method: req.method,
      url: req.originalUrl,
      statusCode: res.statusCode,
      duration: `${duration}ms`,
      contentLength: res.get('Content-Length'),
      userId: (req as any).user?.id,
      timestamp: new Date().toISOString(),
    };

    // Log based on status code
    if (res.statusCode >= 500) {
      logger.error('Response (Server Error):', responseInfo);
    } else if (res.statusCode >= 400) {
      logger.warn('Response (Client Error):', responseInfo);
    } else {
      logger.info('Response (Success):', responseInfo);
    }

    // Call original end method
    return originalEnd.call(this, chunk, encoding);
  };

  next();
};

export default requestLogger;