"use strict";
/**
 * Expert Near - Environment Validation Utility
 * Ensures all required environment variables are present
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateEnv = void 0;
const logger_1 = require("./logger");
/**
 * Validate required environment variables
 */
const validateEnv = () => {
    const requiredVars = [
        'NODE_ENV',
        'PORT',
        'DB_HOST',
        'DB_PORT',
        'DB_USERNAME',
        'DB_PASSWORD',
        'DB_DATABASE',
        'JWT_SECRET',
        'JWT_REFRESH_SECRET',
        'REDIS_HOST',
        'REDIS_PORT',
        'CORS_ORIGIN'
    ];
    const missingVars = [];
    // Check required variables
    for (const varName of requiredVars) {
        if (!process.env[varName]) {
            missingVars.push(varName);
        }
    }
    // Validate JWT secrets are secure
    if (process.env.JWT_SECRET && process.env.JWT_SECRET.length < 32) {
        logger_1.logger.warn('JWT_SECRET should be at least 32 characters long for security');
    }
    if (process.env.JWT_REFRESH_SECRET && process.env.JWT_REFRESH_SECRET.length < 32) {
        logger_1.logger.warn('JWT_REFRESH_SECRET should be at least 32 characters long for security');
    }
    // Validate NODE_ENV
    const validEnvs = ['development', 'test', 'production'];
    if (process.env.NODE_ENV && !validEnvs.includes(process.env.NODE_ENV)) {
        logger_1.logger.warn(`NODE_ENV should be one of: ${validEnvs.join(', ')}`);
    }
    // Check if we're in production mode
    if (process.env.NODE_ENV === 'production') {
        const productionRequiredVars = [
            'SMTP_HOST',
            'SMTP_PORT',
            'ELASTICSEARCH_HOST',
            'GOOGLE_MAPS_API_KEY'
        ];
        for (const varName of productionRequiredVars) {
            if (!process.env[varName]) {
                logger_1.logger.warn(`${varName} is recommended for production environment`);
            }
        }
    }
    if (missingVars.length > 0) {
        const errorMessage = `Missing required environment variables: ${missingVars.join(', ')}`;
        throw new Error(errorMessage);
    }
    logger_1.logger.info(`Environment validation completed successfully for ${process.env.NODE_ENV} mode`);
};
exports.validateEnv = validateEnv;
exports.default = exports.validateEnv;
//# sourceMappingURL=validateEnv.js.map