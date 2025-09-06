"use strict";
/**
 * Expert Near - 404 Not Found Handler Middleware
 * Handles requests to non-existent routes
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.notFoundHandler = void 0;
const logger_1 = require("@/utils/logger");
/**
 * Handle 404 errors for non-existent routes
 */
const notFoundHandler = (req, res, _next) => {
    const error = {
        success: false,
        message: `Route ${req.originalUrl} not found`,
        code: 'ROUTE_NOT_FOUND',
        method: req.method,
        path: req.originalUrl,
        timestamp: new Date().toISOString(),
        suggestions: [
            'Check the URL for typos',
            'Verify the HTTP method (GET, POST, PUT, DELETE)',
            'Check API documentation for available endpoints',
            'Ensure you are using the correct API version'
        ]
    };
    // Log 404 errors for monitoring
    logger_1.logger.warn('404 Not Found:', {
        url: req.originalUrl,
        method: req.method,
        ip: req.ip,
        userAgent: req.get('User-Agent'),
        userId: req.user?.id,
        timestamp: new Date().toISOString()
    });
    res.status(404).json(error);
};
exports.notFoundHandler = notFoundHandler;
exports.default = exports.notFoundHandler;
//# sourceMappingURL=notFoundHandler.js.map