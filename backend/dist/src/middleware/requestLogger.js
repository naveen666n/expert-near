"use strict";
/**
 * Expert Near - Request Logger Middleware
 * Detailed request logging for debugging and monitoring
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.requestLogger = void 0;
const logger_1 = require("@/utils/logger");
/**
 * Enhanced request logging middleware
 */
const requestLogger = (req, res, next) => {
    const startTime = Date.now();
    const requestId = Math.random().toString(36).substring(2, 15);
    // Add request ID to request object for tracking
    req.requestId = requestId;
    // Log request details
    const requestInfo = {
        requestId,
        method: req.method,
        url: req.originalUrl,
        ip: req.ip,
        userAgent: req.get('User-Agent'),
        contentType: req.get('Content-Type'),
        contentLength: req.get('Content-Length'),
        userId: req.user?.id,
        timestamp: new Date().toISOString(),
    };
    logger_1.logger.info('Incoming Request:', requestInfo);
    // Override res.end to log response
    const originalEnd = res.end;
    res.end = function (chunk, encoding) {
        const endTime = Date.now();
        const duration = endTime - startTime;
        const responseInfo = {
            requestId,
            method: req.method,
            url: req.originalUrl,
            statusCode: res.statusCode,
            duration: `${duration}ms`,
            contentLength: res.get('Content-Length'),
            userId: req.user?.id,
            timestamp: new Date().toISOString(),
        };
        // Log based on status code
        if (res.statusCode >= 500) {
            logger_1.logger.error('Response (Server Error):', responseInfo);
        }
        else if (res.statusCode >= 400) {
            logger_1.logger.warn('Response (Client Error):', responseInfo);
        }
        else {
            logger_1.logger.info('Response (Success):', responseInfo);
        }
        // Call original end method
        return originalEnd.call(this, chunk, encoding);
    };
    next();
};
exports.requestLogger = requestLogger;
exports.default = exports.requestLogger;
//# sourceMappingURL=requestLogger.js.map