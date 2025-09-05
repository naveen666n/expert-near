/**
 * Expert Near - Premium Authentication Validators
 * Comprehensive validation schemas for authentication endpoints
 */

import Joi from 'joi';

// Password validation with premium security requirements
const passwordSchema = Joi.string()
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
const emailSchema = Joi.string()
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
const phoneSchema = Joi.string()
  .pattern(/^\+[1-9]\d{1,14}$/)
  .messages({
    'string.pattern.base': 'Please provide a valid international phone number (e.g., +1234567890)'
  });

// Name validation
const nameSchema = Joi.string()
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
export const registerSchema = Joi.object({
  email: emailSchema,
  password: passwordSchema,
  first_name: nameSchema.required(),
  last_name: nameSchema.required(),
  phone: phoneSchema.optional(),
  role: Joi.string()
    .valid('customer', 'expert')
    .default('customer')
    .messages({
      'any.only': 'Role must be either customer or expert'
    }),
  date_of_birth: Joi.date()
    .iso()
    .max('now')
    .min('1900-01-01')
    .optional()
    .messages({
      'date.max': 'Date of birth cannot be in the future',
      'date.min': 'Please provide a valid date of birth'
    }),
  marketing_consent: Joi.boolean().default(false),
  terms_accepted: Joi.boolean()
    .valid(true)
    .required()
    .messages({
      'any.only': 'You must accept the terms and conditions to register'
    }),
  referral_code: Joi.string()
    .trim()
    .alphanum()
    .length(8)
    .optional()
    .messages({
      'string.length': 'Referral code must be exactly 8 characters',
      'string.alphanum': 'Referral code can only contain letters and numbers'
    }),
  utm_source: Joi.string().trim().max(100).optional(),
  utm_medium: Joi.string().trim().max(100).optional(),
  utm_campaign: Joi.string().trim().max(100).optional(),
  device_info: Joi.object({
    type: Joi.string().valid('desktop', 'mobile', 'tablet').optional(),
    os: Joi.string().max(50).optional(),
    browser: Joi.string().max(50).optional(),
    user_agent: Joi.string().max(500).optional()
  }).optional()
});

// === LOGIN SCHEMA ===
export const loginSchema = Joi.object({
  email: emailSchema,
  password: Joi.string().required().messages({
    'any.required': 'Password is required'
  }),
  remember_me: Joi.boolean().default(false),
  device_info: Joi.object({
    type: Joi.string().valid('desktop', 'mobile', 'tablet').optional(),
    os: Joi.string().max(50).optional(),
    browser: Joi.string().max(50).optional(),
    user_agent: Joi.string().max(500).optional(),
    fingerprint: Joi.string().max(100).optional()
  }).optional(),
  two_factor_code: Joi.string()
    .length(6)
    .pattern(/^\d{6}$/)
    .optional()
    .messages({
      'string.length': 'Two-factor code must be exactly 6 digits',
      'string.pattern.base': 'Two-factor code must contain only digits'
    })
});

// === REFRESH TOKEN SCHEMA ===
export const refreshTokenSchema = Joi.object({
  refresh_token: Joi.string()
    .required()
    .messages({
      'any.required': 'Refresh token is required'
    })
});

// === EMAIL VERIFICATION SCHEMA ===
export const verifyEmailSchema = Joi.object({
  verification_code: Joi.string()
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
export const resendVerificationSchema = Joi.object({
  email: emailSchema.optional(),
  phone: phoneSchema.optional(),
  type: Joi.string()
    .valid('email', 'sms')
    .default('email')
    .messages({
      'any.only': 'Verification type must be either email or sms'
    })
}).or('email', 'phone').messages({
  'object.missing': 'Either email or phone is required'
});

// === FORGOT PASSWORD SCHEMA ===
export const forgotPasswordSchema = Joi.object({
  email: emailSchema,
  captcha_token: Joi.string().optional() // For bot protection
});

// === RESET PASSWORD SCHEMA ===
export const resetPasswordSchema = Joi.object({
  token: Joi.string()
    .required()
    .messages({
      'any.required': 'Reset token is required'
    }),
  password: passwordSchema,
  confirm_password: Joi.string()
    .valid(Joi.ref('password'))
    .required()
    .messages({
      'any.only': 'Passwords do not match',
      'any.required': 'Password confirmation is required'
    })
});

// === CHANGE PASSWORD SCHEMA ===
export const changePasswordSchema = Joi.object({
  current_password: Joi.string()
    .required()
    .messages({
      'any.required': 'Current password is required'
    }),
  new_password: passwordSchema,
  confirm_password: Joi.string()
    .valid(Joi.ref('new_password'))
    .required()
    .messages({
      'any.only': 'Passwords do not match',
      'any.required': 'Password confirmation is required'
    })
});

// === TWO-FACTOR AUTHENTICATION SCHEMAS ===
export const enableTwoFactorSchema = Joi.object({
  password: Joi.string()
    .required()
    .messages({
      'any.required': 'Password is required to enable 2FA'
    }),
  method: Joi.string()
    .valid('sms', 'email', 'authenticator')
    .default('authenticator')
    .messages({
      'any.only': '2FA method must be sms, email, or authenticator'
    }),
  phone: phoneSchema.when('method', {
    is: 'sms',
    then: Joi.required(),
    otherwise: Joi.optional()
  }).messages({
    'any.required': 'Phone number is required for SMS 2FA'
  })
});

export const verifyTwoFactorSchema = Joi.object({
  code: Joi.string()
    .length(6)
    .pattern(/^\d{6}$/)
    .required()
    .messages({
      'any.required': '2FA code is required',
      'string.length': '2FA code must be exactly 6 digits',
      'string.pattern.base': '2FA code must contain only digits'
    }),
  backup_code: Joi.string()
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

export const disableTwoFactorSchema = Joi.object({
  password: Joi.string()
    .required()
    .messages({
      'any.required': 'Password is required to disable 2FA'
    }),
  code: Joi.string()
    .length(6)
    .pattern(/^\d{6}$/)
    .optional()
    .messages({
      'string.length': '2FA code must be exactly 6 digits',
      'string.pattern.base': '2FA code must contain only digits'
    })
});

// === DEVICE MANAGEMENT SCHEMAS ===
export const registerDeviceSchema = Joi.object({
  device_token: Joi.string()
    .required()
    .messages({
      'any.required': 'Device token is required'
    }),
  device_type: Joi.string()
    .valid('ios', 'android', 'web')
    .required()
    .messages({
      'any.required': 'Device type is required',
      'any.only': 'Device type must be ios, android, or web'
    }),
  device_name: Joi.string()
    .trim()
    .max(100)
    .optional(),
  app_version: Joi.string()
    .max(20)
    .optional(),
  os_version: Joi.string()
    .max(20)
    .optional(),
  device_model: Joi.string()
    .max(50)
    .optional()
});

// === PROFILE UPDATE SCHEMA ===
export const updateProfileSchema = Joi.object({
  first_name: nameSchema.optional(),
  last_name: nameSchema.optional(),
  phone: phoneSchema.optional(),
  date_of_birth: Joi.date()
    .iso()
    .max('now')
    .min('1900-01-01')
    .optional()
    .messages({
      'date.max': 'Date of birth cannot be in the future',
      'date.min': 'Please provide a valid date of birth'
    }),
  bio: Joi.string()
    .trim()
    .max(500)
    .optional()
    .messages({
      'string.max': 'Bio must not exceed 500 characters'
    }),
  location: Joi.object({
    address: Joi.string().trim().max(500).optional(),
    city: Joi.string().trim().max(100).optional(),
    state: Joi.string().trim().max(100).optional(),
    postal_code: Joi.string().trim().max(20).optional(),
    country: Joi.string().trim().max(100).optional(),
    latitude: Joi.number().min(-90).max(90).optional(),
    longitude: Joi.number().min(-180).max(180).optional()
  }).optional(),
  preferences: Joi.object({
    language: Joi.string().length(2).optional(),
    currency: Joi.string().length(3).optional(),
    timezone: Joi.string().max(50).optional(),
    marketing_consent: Joi.boolean().optional(),
    notifications: Joi.object({
      email: Joi.boolean().optional(),
      sms: Joi.boolean().optional(),
      push: Joi.boolean().optional()
    }).optional()
  }).optional()
});

// === SOCIAL AUTH SCHEMAS ===
export const socialAuthSchema = Joi.object({
  provider: Joi.string()
    .valid('google', 'facebook', 'apple', 'linkedin')
    .required(),
  access_token: Joi.string().required(),
  id_token: Joi.string().optional(),
  device_info: Joi.object({
    type: Joi.string().valid('desktop', 'mobile', 'tablet').optional(),
    os: Joi.string().max(50).optional(),
    browser: Joi.string().max(50).optional(),
    user_agent: Joi.string().max(500).optional()
  }).optional()
});

// === ADMIN SCHEMAS ===
export const impersonateUserSchema = Joi.object({
  user_id: Joi.number()
    .integer()
    .positive()
    .required()
    .messages({
      'any.required': 'User ID is required',
      'number.positive': 'User ID must be a positive number'
    }),
  reason: Joi.string()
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
export const paginationSchema = Joi.object({
  page: Joi.number()
    .integer()
    .min(1)
    .default(1)
    .messages({
      'number.min': 'Page must be at least 1'
    }),
  limit: Joi.number()
    .integer()
    .min(1)
    .max(100)
    .default(20)
    .messages({
      'number.min': 'Limit must be at least 1',
      'number.max': 'Limit must not exceed 100'
    }),
  sort: Joi.string()
    .valid('created_at', '-created_at', 'updated_at', '-updated_at', 'name', '-name')
    .default('-created_at')
    .optional()
});

/**
 * Validate search parameters
 */
export const searchSchema = Joi.object({
  query: Joi.string()
    .trim()
    .min(1)
    .max(200)
    .optional()
    .messages({
      'string.min': 'Search query must not be empty',
      'string.max': 'Search query must not exceed 200 characters'
    }),
  filters: Joi.object().optional()
});

/**
 * Custom validation for strong password
 */
export const validatePasswordStrength = (password: string): { isValid: boolean; score: number; feedback: string[] } => {
  const feedback: string[] = [];
  let score = 0;

  // Length check
  if (password.length >= 8) score += 1;
  else feedback.push('Use at least 8 characters');

  if (password.length >= 12) score += 1;
  else feedback.push('Consider using 12 or more characters for better security');

  // Character variety checks
  if (/[a-z]/.test(password)) score += 1;
  else feedback.push('Include lowercase letters');

  if (/[A-Z]/.test(password)) score += 1;
  else feedback.push('Include uppercase letters');

  if (/\d/.test(password)) score += 1;
  else feedback.push('Include numbers');

  if (/[@$!%*?&]/.test(password)) score += 1;
  else feedback.push('Include special characters (@$!%*?&)');

  // Common patterns check
  if (!/(.)\1{2,}/.test(password)) score += 1;
  else feedback.push('Avoid repeated characters');

  if (!/(?:123|abc|password|qwerty)/i.test(password)) score += 1;
  else feedback.push('Avoid common patterns');

  return {
    isValid: score >= 6,
    score: Math.min(score, 8),
    feedback
  };
};