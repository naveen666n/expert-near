"use strict";
/**
 * Expert Near - Premium Authentication Validators
 * Comprehensive validation schemas for authentication endpoints
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.validatePasswordStrength = exports.searchSchema = exports.paginationSchema = exports.impersonateUserSchema = exports.socialAuthSchema = exports.updateProfileSchema = exports.registerDeviceSchema = exports.disableTwoFactorSchema = exports.verifyTwoFactorSchema = exports.enableTwoFactorSchema = exports.changePasswordSchema = exports.resetPasswordSchema = exports.forgotPasswordSchema = exports.resendVerificationSchema = exports.verifyEmailSchema = exports.refreshTokenSchema = exports.loginSchema = exports.registerSchema = void 0;
const joi_1 = __importDefault(require("joi"));
// Password validation with premium security requirements
const passwordSchema = joi_1.default.string()
    .min(8)
    .max(128)
    .pattern(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]'))
    .messages({
    'string.min': 'Password must be at least 8 characters long',
    'string.max': 'Password must not exceed 128 characters',
    'string.pattern.base': 'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character (@$!%*?&)'
})
    .required();
// Email validation
const emailSchema = joi_1.default.string()
    .email({ tlds: { allow: false } })
    .lowercase()
    .trim()
    .max(255)
    .required()
    .messages({
    'string.email': 'Please provide a valid email address',
    'string.max': 'Email address must not exceed 255 characters'
});
// Phone number validation (international format)
const phoneSchema = joi_1.default.string()
    .pattern(/^\+[1-9]\d{1,14}$/)
    .messages({
    'string.pattern.base': 'Please provide a valid international phone number (e.g., +1234567890)'
});
// Name validation
const nameSchema = joi_1.default.string()
    .trim()
    .min(2)
    .max(100)
    .pattern(/^[a-zA-Z\s\-'\.]+$/)
    .messages({
    'string.min': 'Name must be at least 2 characters long',
    'string.max': 'Name must not exceed 100 characters',
    'string.pattern.base': 'Name can only contain letters, spaces, hyphens, apostrophes, and periods'
});
// === REGISTRATION SCHEMA ===
exports.registerSchema = joi_1.default.object({
    email: emailSchema,
    password: passwordSchema,
    first_name: nameSchema.required(),
    last_name: nameSchema.required(),
    phone: phoneSchema.optional(),
    role: joi_1.default.string()
        .valid('customer', 'expert')
        .default('customer')
        .messages({
        'any.only': 'Role must be either customer or expert'
    }),
    date_of_birth: joi_1.default.date()
        .iso()
        .max('now')
        .min('1900-01-01')
        .optional()
        .messages({
        'date.max': 'Date of birth cannot be in the future',
        'date.min': 'Please provide a valid date of birth'
    }),
    marketing_consent: joi_1.default.boolean().default(false),
    terms_accepted: joi_1.default.boolean()
        .valid(true)
        .required()
        .messages({
        'any.only': 'You must accept the terms and conditions to register'
    }),
    referral_code: joi_1.default.string()
        .trim()
        .alphanum()
        .length(8)
        .optional()
        .messages({
        'string.length': 'Referral code must be exactly 8 characters',
        'string.alphanum': 'Referral code can only contain letters and numbers'
    }),
    utm_source: joi_1.default.string().trim().max(100).optional(),
    utm_medium: joi_1.default.string().trim().max(100).optional(),
    utm_campaign: joi_1.default.string().trim().max(100).optional(),
    device_info: joi_1.default.object({
        type: joi_1.default.string().valid('desktop', 'mobile', 'tablet').optional(),
        os: joi_1.default.string().max(50).optional(),
        browser: joi_1.default.string().max(50).optional(),
        user_agent: joi_1.default.string().max(500).optional()
    }).optional()
});
// === LOGIN SCHEMA ===
exports.loginSchema = joi_1.default.object({
    email: emailSchema,
    password: joi_1.default.string().required().messages({
        'any.required': 'Password is required'
    }),
    remember_me: joi_1.default.boolean().default(false),
    device_info: joi_1.default.object({
        type: joi_1.default.string().valid('desktop', 'mobile', 'tablet').optional(),
        os: joi_1.default.string().max(50).optional(),
        browser: joi_1.default.string().max(50).optional(),
        user_agent: joi_1.default.string().max(500).optional(),
        fingerprint: joi_1.default.string().max(100).optional()
    }).optional(),
    two_factor_code: joi_1.default.string()
        .length(6)
        .pattern(/^\d{6}$/)
        .optional()
        .messages({
        'string.length': 'Two-factor code must be exactly 6 digits',
        'string.pattern.base': 'Two-factor code must contain only digits'
    })
});
// === REFRESH TOKEN SCHEMA ===
exports.refreshTokenSchema = joi_1.default.object({
    refresh_token: joi_1.default.string()
        .required()
        .messages({
        'any.required': 'Refresh token is required'
    })
});
// === EMAIL VERIFICATION SCHEMA ===
exports.verifyEmailSchema = joi_1.default.object({
    verification_code: joi_1.default.string()
        .length(6)
        .pattern(/^\d{6}$/)
        .required()
        .messages({
        'any.required': 'Verification code is required',
        'string.length': 'Verification code must be exactly 6 digits',
        'string.pattern.base': 'Verification code must contain only digits'
    })
});
// === RESEND VERIFICATION SCHEMA ===
exports.resendVerificationSchema = joi_1.default.object({
    email: emailSchema.optional(),
    phone: phoneSchema.optional(),
    type: joi_1.default.string()
        .valid('email', 'sms')
        .default('email')
        .messages({
        'any.only': 'Verification type must be either email or sms'
    })
}).or('email', 'phone').messages({
    'object.missing': 'Either email or phone is required'
});
// === FORGOT PASSWORD SCHEMA ===
exports.forgotPasswordSchema = joi_1.default.object({
    email: emailSchema,
    captcha_token: joi_1.default.string().optional() // For bot protection
});
// === RESET PASSWORD SCHEMA ===
exports.resetPasswordSchema = joi_1.default.object({
    token: joi_1.default.string()
        .required()
        .messages({
        'any.required': 'Reset token is required'
    }),
    password: passwordSchema,
    confirm_password: joi_1.default.string()
        .valid(joi_1.default.ref('password'))
        .required()
        .messages({
        'any.only': 'Passwords do not match',
        'any.required': 'Password confirmation is required'
    })
});
// === CHANGE PASSWORD SCHEMA ===
exports.changePasswordSchema = joi_1.default.object({
    current_password: joi_1.default.string()
        .required()
        .messages({
        'any.required': 'Current password is required'
    }),
    new_password: passwordSchema,
    confirm_password: joi_1.default.string()
        .valid(joi_1.default.ref('new_password'))
        .required()
        .messages({
        'any.only': 'Passwords do not match',
        'any.required': 'Password confirmation is required'
    })
});
// === TWO-FACTOR AUTHENTICATION SCHEMAS ===
exports.enableTwoFactorSchema = joi_1.default.object({
    password: joi_1.default.string()
        .required()
        .messages({
        'any.required': 'Password is required to enable 2FA'
    }),
    method: joi_1.default.string()
        .valid('sms', 'email', 'authenticator')
        .default('authenticator')
        .messages({
        'any.only': '2FA method must be sms, email, or authenticator'
    }),
    phone: phoneSchema.when('method', {
        is: 'sms',
        then: joi_1.default.required(),
        otherwise: joi_1.default.optional()
    }).messages({
        'any.required': 'Phone number is required for SMS 2FA'
    })
});
exports.verifyTwoFactorSchema = joi_1.default.object({
    code: joi_1.default.string()
        .length(6)
        .pattern(/^\d{6}$/)
        .required()
        .messages({
        'any.required': '2FA code is required',
        'string.length': '2FA code must be exactly 6 digits',
        'string.pattern.base': '2FA code must contain only digits'
    }),
    backup_code: joi_1.default.string()
        .length(8)
        .alphanum()
        .optional()
        .messages({
        'string.length': 'Backup code must be exactly 8 characters',
        'string.alphanum': 'Backup code can only contain letters and numbers'
    })
}).xor('code', 'backup_code').messages({
    'object.xor': 'Provide either 2FA code or backup code, not both'
});
exports.disableTwoFactorSchema = joi_1.default.object({
    password: joi_1.default.string()
        .required()
        .messages({
        'any.required': 'Password is required to disable 2FA'
    }),
    code: joi_1.default.string()
        .length(6)
        .pattern(/^\d{6}$/)
        .optional()
        .messages({
        'string.length': '2FA code must be exactly 6 digits',
        'string.pattern.base': '2FA code must contain only digits'
    })
});
// === DEVICE MANAGEMENT SCHEMAS ===
exports.registerDeviceSchema = joi_1.default.object({
    device_token: joi_1.default.string()
        .required()
        .messages({
        'any.required': 'Device token is required'
    }),
    device_type: joi_1.default.string()
        .valid('ios', 'android', 'web')
        .required()
        .messages({
        'any.required': 'Device type is required',
        'any.only': 'Device type must be ios, android, or web'
    }),
    device_name: joi_1.default.string()
        .trim()
        .max(100)
        .optional(),
    app_version: joi_1.default.string()
        .max(20)
        .optional(),
    os_version: joi_1.default.string()
        .max(20)
        .optional(),
    device_model: joi_1.default.string()
        .max(50)
        .optional()
});
// === PROFILE UPDATE SCHEMA ===
exports.updateProfileSchema = joi_1.default.object({
    first_name: nameSchema.optional(),
    last_name: nameSchema.optional(),
    phone: phoneSchema.optional(),
    date_of_birth: joi_1.default.date()
        .iso()
        .max('now')
        .min('1900-01-01')
        .optional()
        .messages({
        'date.max': 'Date of birth cannot be in the future',
        'date.min': 'Please provide a valid date of birth'
    }),
    bio: joi_1.default.string()
        .trim()
        .max(500)
        .optional()
        .messages({
        'string.max': 'Bio must not exceed 500 characters'
    }),
    location: joi_1.default.object({
        address: joi_1.default.string().trim().max(500).optional(),
        city: joi_1.default.string().trim().max(100).optional(),
        state: joi_1.default.string().trim().max(100).optional(),
        postal_code: joi_1.default.string().trim().max(20).optional(),
        country: joi_1.default.string().trim().max(100).optional(),
        latitude: joi_1.default.number().min(-90).max(90).optional(),
        longitude: joi_1.default.number().min(-180).max(180).optional()
    }).optional(),
    preferences: joi_1.default.object({
        language: joi_1.default.string().length(2).optional(),
        currency: joi_1.default.string().length(3).optional(),
        timezone: joi_1.default.string().max(50).optional(),
        marketing_consent: joi_1.default.boolean().optional(),
        notifications: joi_1.default.object({
            email: joi_1.default.boolean().optional(),
            sms: joi_1.default.boolean().optional(),
            push: joi_1.default.boolean().optional()
        }).optional()
    }).optional()
});
// === SOCIAL AUTH SCHEMAS ===
exports.socialAuthSchema = joi_1.default.object({
    provider: joi_1.default.string()
        .valid('google', 'facebook', 'apple', 'linkedin')
        .required(),
    access_token: joi_1.default.string().required(),
    id_token: joi_1.default.string().optional(),
    device_info: joi_1.default.object({
        type: joi_1.default.string().valid('desktop', 'mobile', 'tablet').optional(),
        os: joi_1.default.string().max(50).optional(),
        browser: joi_1.default.string().max(50).optional(),
        user_agent: joi_1.default.string().max(500).optional()
    }).optional()
});
// === ADMIN SCHEMAS ===
exports.impersonateUserSchema = joi_1.default.object({
    user_id: joi_1.default.number()
        .integer()
        .positive()
        .required()
        .messages({
        'any.required': 'User ID is required',
        'number.positive': 'User ID must be a positive number'
    }),
    reason: joi_1.default.string()
        .trim()
        .min(10)
        .max(500)
        .required()
        .messages({
        'any.required': 'Reason for impersonation is required',
        'string.min': 'Reason must be at least 10 characters',
        'string.max': 'Reason must not exceed 500 characters'
    })
});
// === COMMON VALIDATION FUNCTIONS ===
/**
 * Validate pagination parameters
 */
exports.paginationSchema = joi_1.default.object({
    page: joi_1.default.number()
        .integer()
        .min(1)
        .default(1)
        .messages({
        'number.min': 'Page must be at least 1'
    }),
    limit: joi_1.default.number()
        .integer()
        .min(1)
        .max(100)
        .default(20)
        .messages({
        'number.min': 'Limit must be at least 1',
        'number.max': 'Limit must not exceed 100'
    }),
    sort: joi_1.default.string()
        .valid('created_at', '-created_at', 'updated_at', '-updated_at', 'name', '-name')
        .default('-created_at')
        .optional()
});
/**
 * Validate search parameters
 */
exports.searchSchema = joi_1.default.object({
    query: joi_1.default.string()
        .trim()
        .min(1)
        .max(200)
        .optional()
        .messages({
        'string.min': 'Search query must not be empty',
        'string.max': 'Search query must not exceed 200 characters'
    }),
    filters: joi_1.default.object().optional()
});
/**
 * Custom validation for strong password
 */
const validatePasswordStrength = (password) => {
    const feedback = [];
    let score = 0;
    // Length check
    if (password.length >= 8)
        score += 1;
    else
        feedback.push('Use at least 8 characters');
    if (password.length >= 12)
        score += 1;
    else
        feedback.push('Consider using 12 or more characters for better security');
    // Character variety checks
    if (/[a-z]/.test(password))
        score += 1;
    else
        feedback.push('Include lowercase letters');
    if (/[A-Z]/.test(password))
        score += 1;
    else
        feedback.push('Include uppercase letters');
    if (/\d/.test(password))
        score += 1;
    else
        feedback.push('Include numbers');
    if (/[@$!%*?&]/.test(password))
        score += 1;
    else
        feedback.push('Include special characters (@$!%*?&)');
    // Common patterns check
    if (!/(.)\1{2,}/.test(password))
        score += 1;
    else
        feedback.push('Avoid repeated characters');
    if (!/(?:123|abc|password|qwerty)/i.test(password))
        score += 1;
    else
        feedback.push('Avoid common patterns');
    return {
        isValid: score >= 6,
        score: Math.min(score, 8),
        feedback
    };
};
exports.validatePasswordStrength = validatePasswordStrength;
//# sourceMappingURL=auth.validators.js.map