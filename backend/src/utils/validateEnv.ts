/**
 * Expert Near - Environment Validation Utility
 * Ensures all required environment variables are present
 */

import { logger } from './logger';

interface RequiredEnvVars {
  NODE_ENV: string;
  PORT: string;
  DB_HOST: string;
  DB_PORT: string;
  DB_USERNAME: string;
  DB_PASSWORD: string;
  DB_DATABASE: string;
  JWT_SECRET: string;
  JWT_REFRESH_SECRET: string;
  REDIS_HOST: string;
  REDIS_PORT: string;
  CORS_ORIGIN: string;
}

interface OptionalEnvVars {
  ELASTICSEARCH_HOST?: string;
  ELASTICSEARCH_PORT?: string;
  SMTP_HOST?: string;
  SMTP_PORT?: string;
  GOOGLE_MAPS_API_KEY?: string;
  STRIPE_SECRET_KEY?: string;
}

/**
 * Validate required environment variables
 */
export const validateEnv = (): void => {
  const requiredVars: (keyof RequiredEnvVars)[] = [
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

  const missingVars: string[] = [];

  // Check required variables
  for (const varName of requiredVars) {
    if (!process.env[varName]) {
      missingVars.push(varName);
    }
  }

  // Validate JWT secrets are secure
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.length < 32) {
    logger.warn('JWT_SECRET should be at least 32 characters long for security');
  }

  if (process.env.JWT_REFRESH_SECRET && process.env.JWT_REFRESH_SECRET.length < 32) {
    logger.warn('JWT_REFRESH_SECRET should be at least 32 characters long for security');
  }

  // Validate NODE_ENV
  const validEnvs = ['development', 'test', 'production'];
  if (process.env.NODE_ENV && !validEnvs.includes(process.env.NODE_ENV)) {
    logger.warn(`NODE_ENV should be one of: ${validEnvs.join(', ')}`);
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
        logger.warn(`${varName} is recommended for production environment`);
      }
    }
  }

  if (missingVars.length > 0) {
    const errorMessage = `Missing required environment variables: ${missingVars.join(', ')}`;
    throw new Error(errorMessage);
  }

  logger.info(`Environment validation completed successfully for ${process.env.NODE_ENV} mode`);
};

export default validateEnv;