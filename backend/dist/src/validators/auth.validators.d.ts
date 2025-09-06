/**
 * Expert Near - Premium Authentication Validators
 * Comprehensive validation schemas for authentication endpoints
 */
import Joi from 'joi';
export declare const registerSchema: Joi.ObjectSchema<any>;
export declare const loginSchema: Joi.ObjectSchema<any>;
export declare const refreshTokenSchema: Joi.ObjectSchema<any>;
export declare const verifyEmailSchema: Joi.ObjectSchema<any>;
export declare const resendVerificationSchema: Joi.ObjectSchema<any>;
export declare const forgotPasswordSchema: Joi.ObjectSchema<any>;
export declare const resetPasswordSchema: Joi.ObjectSchema<any>;
export declare const changePasswordSchema: Joi.ObjectSchema<any>;
export declare const enableTwoFactorSchema: Joi.ObjectSchema<any>;
export declare const verifyTwoFactorSchema: Joi.ObjectSchema<any>;
export declare const disableTwoFactorSchema: Joi.ObjectSchema<any>;
export declare const registerDeviceSchema: Joi.ObjectSchema<any>;
export declare const updateProfileSchema: Joi.ObjectSchema<any>;
export declare const socialAuthSchema: Joi.ObjectSchema<any>;
export declare const impersonateUserSchema: Joi.ObjectSchema<any>;
/**
 * Validate pagination parameters
 */
export declare const paginationSchema: Joi.ObjectSchema<any>;
/**
 * Validate search parameters
 */
export declare const searchSchema: Joi.ObjectSchema<any>;
/**
 * Custom validation for strong password
 */
export declare const validatePasswordStrength: (password: string) => {
    isValid: boolean;
    score: number;
    feedback: string[];
};
