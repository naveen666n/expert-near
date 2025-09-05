/**
 * Expert Near - Premium Authentication Controller
 * Comprehensive authentication system with advanced security features
 */

import { Request, Response, NextFunction } from 'express';
import { AppDataSource } from '@/database/connection';
import { User, UserRole, UserStatus } from '@/models/User';
import { sessionService, cacheService } from '@/config/redis';
import { addEmailJob, addAnalyticsJob } from '@/queues';
import { logger } from '@/utils/logger';
import { generateTokens, verifyRefreshToken, blacklistToken } from '@/utils/jwt';
import { hashPassword, comparePassword } from '@/utils/encryption';
import { generateRandomCode, generateSecureToken } from '@/utils/crypto';
import { validatePasswordStrength } from '@/validators/auth.validators';
import { AuthenticatedRequest } from '@/types/express';

export class AuthController {
  private userRepository = AppDataSource.getRepository(User);

  /**
   * Register new user account
   */
  register = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const {
        email,
        password,
        first_name,
        last_name,
        phone,
        role = UserRole.CUSTOMER,
        date_of_birth,
        marketing_consent = false,
        referral_code,
        utm_source,
        utm_medium,
        utm_campaign,
        device_info
      } = req.body;

      // Check if user already exists
      const existingUser = await this.userRepository.findOne({
        where: [
          { email: email.toLowerCase() },
          ...(phone ? [{ phone }] : [])
        ]
      });

      if (existingUser) {
        res.status(409).json({
          success: false,
          message: 'User with this email or phone already exists',
          code: 'USER_EXISTS'
        });
        return;
      }

      // Validate password strength
      const passwordValidation = validatePasswordStrength(password);
      if (!passwordValidation.isValid) {
        res.status(400).json({
          success: false,
          message: 'Password does not meet security requirements',
          code: 'WEAK_PASSWORD',
          feedback: passwordValidation.feedback
        });
        return;
      }

      // Create new user
      const user = new User();
      user.email = email.toLowerCase();
      user.password_hash = password; // Will be hashed by the model's @BeforeInsert hook
      user.first_name = first_name;
      user.last_name = last_name;
      user.phone = phone;
      user.role = role;
      user.date_of_birth = date_of_birth;
      user.status = UserStatus.PENDING_VERIFICATION;

      // Set analytics metadata
      user.analytics_metadata = {
        signup_source: 'direct',
        referrer: req.get('Referer'),
        utm_campaign,
        utm_medium,
        utm_source,
        device_info,
        browser_info: {
          user_agent: req.get('User-Agent'),
          ip_address: req.ip
        }
      };

      // Set preferences
      user.preferences = {
        marketing: marketing_consent,
        notifications: {
          email: true,
          sms: phone ? true : false,
          push: true
        }
      };

      // Generate email verification code
      user.email_verification_code = user.generateVerificationCode();

      // Save user
      await this.userRepository.save(user);

      // Generate tokens
      const { accessToken, refreshToken } = generateTokens(user.id, user.role);

      // Create session
      const sessionId = await sessionService.createSession(user.id, {
        ip_address: req.ip,
        user_agent: req.get('User-Agent'),
        device_info,
        role: user.role
      });

      // Send verification email
      await addEmailJob('welcome_email', {
        to: user.email,
        template: 'welcome',
        data: {
          first_name: user.first_name,
          verification_code: user.email_verification_code,
          login_url: `${process.env.FRONTEND_URL}/login`
        }
      });

      // Track registration event
      await addAnalyticsJob({
        event: 'user_signup',
        userId: user.id,
        sessionId,
        properties: {
          role,
          signup_method: 'email',
          has_referral: !!referral_code,
          marketing_consent,
          utm_source,
          utm_medium,
          utm_campaign
        },
        timestamp: new Date()
      });

      logger.info(`New user registered: ${user.email} (ID: ${user.id})`);

      res.status(201).json({
        success: true,
        message: 'Account created successfully. Please check your email to verify your account.',
        data: {
          user: user.getPublicProfile(),
          tokens: {
            access_token: accessToken,
            refresh_token: refreshToken,
            expires_in: 3600 // 1 hour
          },
          session_id: sessionId,
          requires_verification: true
        }
      });

    } catch (error) {
      logger.error('Registration error:', error);
      next(error);
    }
  };

  /**
   * Login user with email and password
   */
  login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const {
        email,
        password,
        remember_me = false,
        device_info,
        two_factor_code
      } = req.body;

      // Find user by email
      const user = await this.userRepository.findOne({
        where: { email: email.toLowerCase() },
        select: [
          'id', 'email', 'password_hash', 'first_name', 'last_name', 'role', 
          'status', 'failed_login_attempts', 'locked_until', 'email_verified',
          'phone_verified'
        ]
      });

      if (!user) {
        res.status(401).json({
          success: false,
          message: 'Invalid email or password',
          code: 'INVALID_CREDENTIALS'
        });
        return;
      }

      // Check if account is locked
      if (user.is_locked) {
        res.status(423).json({
          success: false,
          message: 'Account is temporarily locked due to too many failed login attempts',
          code: 'ACCOUNT_LOCKED',
          locked_until: user.locked_until
        });
        return;
      }

      // Verify password
      const isPasswordValid = await user.verifyPassword(password);
      if (!isPasswordValid) {
        // Record failed attempt
        user.recordLoginAttempt(false, req.ip);
        await this.userRepository.save(user);

        res.status(401).json({
          success: false,
          message: 'Invalid email or password',
          code: 'INVALID_CREDENTIALS',
          attempts_remaining: Math.max(0, 5 - user.failed_login_attempts)
        });
        return;
      }

      // Check account status
      if (user.status === UserStatus.SUSPENDED) {
        res.status(403).json({
          success: false,
          message: 'Your account has been suspended. Please contact support.',
          code: 'ACCOUNT_SUSPENDED'
        });
        return;
      }

      if (user.status === UserStatus.INACTIVE) {
        res.status(403).json({
          success: false,
          message: 'Your account is inactive. Please contact support to reactivate.',
          code: 'ACCOUNT_INACTIVE'
        });
        return;
      }

      // TODO: Handle 2FA verification if enabled
      // if (user.has_2fa_enabled && !two_factor_code) {
      //   res.status(200).json({
      //     success: true,
      //     requires_2fa: true,
      //     message: 'Please provide your 2FA code'
      //   });
      //   return;
      // }

      // Successful login
      user.recordLoginAttempt(true, req.ip);
      await this.userRepository.save(user);

      // Generate tokens
      const tokenExpiry = remember_me ? 30 * 24 * 60 * 60 : 24 * 60 * 60; // 30 days or 1 day
      const { accessToken, refreshToken } = generateTokens(user.id, user.role);

      // Create session
      const sessionId = await sessionService.createSession(user.id, {
        ip_address: req.ip,
        user_agent: req.get('User-Agent'),
        device_info,
        role: user.role,
        remember_me
      }, tokenExpiry);

      // Track login event
      await addAnalyticsJob({
        event: 'user_login',
        userId: user.id,
        sessionId,
        properties: {
          login_method: 'email',
          remember_me,
          device_type: device_info?.type,
          user_role: user.role,
          is_verified: user.is_verified
        },
        timestamp: new Date()
      });

      logger.info(`User logged in: ${user.email} (ID: ${user.id})`);

      res.status(200).json({
        success: true,
        message: 'Login successful',
        data: {
          user: user.getPublicProfile(),
          tokens: {
            access_token: accessToken,
            refresh_token: refreshToken,
            expires_in: 3600 // 1 hour for access token
          },
          session_id: sessionId,
          requires_verification: !user.is_verified
        }
      });

    } catch (error) {
      logger.error('Login error:', error);
      next(error);
    }
  };

  /**
   * Logout user and invalidate tokens
   */
  logout = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.user?.id;
      const sessionId = req.sessionId;
      const refreshToken = req.body.refresh_token || req.headers.authorization?.replace('Bearer ', '');

      if (userId && sessionId) {
        // Destroy session
        await sessionService.destroySession(userId, sessionId);

        // Blacklist refresh token if provided
        if (refreshToken) {
          await blacklistToken(refreshToken);
        }

        // Track logout event
        await addAnalyticsJob({
          event: 'user_logout',
          userId,
          sessionId,
          properties: {
            logout_method: 'explicit'
          },
          timestamp: new Date()
        });

        logger.info(`User logged out: ${req.user?.email} (ID: ${userId})`);
      }

      res.status(200).json({
        success: true,
        message: 'Logout successful'
      });

    } catch (error) {
      logger.error('Logout error:', error);
      next(error);
    }
  };

  /**
   * Refresh access token using refresh token
   */
  refreshToken = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { refresh_token } = req.body;

      // Verify refresh token
      const decoded = await verifyRefreshToken(refresh_token);
      if (!decoded) {
        res.status(401).json({
          success: false,
          message: 'Invalid or expired refresh token',
          code: 'INVALID_REFRESH_TOKEN'
        });
        return;
      }

      // Get user
      const user = await this.userRepository.findOne({
        where: { id: decoded.userId },
        select: ['id', 'email', 'role', 'status']
      });

      if (!user || user.status !== UserStatus.ACTIVE) {
        res.status(401).json({
          success: false,
          message: 'User not found or inactive',
          code: 'USER_NOT_FOUND'
        });
        return;
      }

      // Generate new tokens
      const { accessToken, refreshToken: newRefreshToken } = generateTokens(user.id, user.role);

      // Blacklist old refresh token
      await blacklistToken(refresh_token);

      res.status(200).json({
        success: true,
        message: 'Tokens refreshed successfully',
        data: {
          tokens: {
            access_token: accessToken,
            refresh_token: newRefreshToken,
            expires_in: 3600
          }
        }
      });

    } catch (error) {
      logger.error('Token refresh error:', error);
      next(error);
    }
  };

  /**
   * Verify email address with code
   */
  verifyEmail = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { verification_code } = req.body;
      const userId = req.user?.id;

      if (!userId) {
        res.status(401).json({
          success: false,
          message: 'Authentication required',
          code: 'AUTHENTICATION_REQUIRED'
        });
        return;
      }

      const user = await this.userRepository.findOne({
        where: { id: userId },
        select: ['id', 'email', 'email_verification_code', 'verification_code_expires_at', 'email_verified']
      });

      if (!user) {
        res.status(404).json({
          success: false,
          message: 'User not found',
          code: 'USER_NOT_FOUND'
        });
        return;
      }

      if (user.email_verified) {
        res.status(400).json({
          success: false,
          message: 'Email is already verified',
          code: 'ALREADY_VERIFIED'
        });
        return;
      }

      if (!user.isVerificationCodeValid(verification_code)) {
        res.status(400).json({
          success: false,
          message: 'Invalid or expired verification code',
          code: 'INVALID_CODE'
        });
        return;
      }

      // Mark email as verified
      user.email_verified = true;
      user.email_verification_code = undefined;
      user.verification_code_expires_at = undefined;
      
      // Update status if both email and phone are verified (or phone not required)
      if (user.email_verified && (user.phone_verified || !user.phone)) {
        user.status = UserStatus.ACTIVE;
      }

      await this.userRepository.save(user);

      // Track verification event
      await addAnalyticsJob({
        event: 'email_verified',
        userId: user.id,
        properties: {
          verification_method: 'code'
        },
        timestamp: new Date()
      });

      logger.info(`Email verified for user: ${user.email} (ID: ${user.id})`);

      res.status(200).json({
        success: true,
        message: 'Email verified successfully',
        data: {
          is_active: user.status === UserStatus.ACTIVE
        }
      });

    } catch (error) {
      logger.error('Email verification error:', error);
      next(error);
    }
  };

  /**
   * Resend email verification code
   */
  resendVerification = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { email, phone, type = 'email' } = req.body;
      const userId = req.user?.id;

      let user: User | null = null;

      if (userId) {
        // Authenticated user
        user = await this.userRepository.findOne({
          where: { id: userId }
        });
      } else if (email) {
        // Find user by email
        user = await this.userRepository.findOne({
          where: { email: email.toLowerCase() }
        });
      }

      if (!user) {
        res.status(404).json({
          success: false,
          message: 'User not found',
          code: 'USER_NOT_FOUND'
        });
        return;
      }

      if (type === 'email' && user.email_verified) {
        res.status(400).json({
          success: false,
          message: 'Email is already verified',
          code: 'ALREADY_VERIFIED'
        });
        return;
      }

      // Generate new verification code
      const verificationCode = user.generateVerificationCode();
      
      if (type === 'email') {
        user.email_verification_code = verificationCode;
      } else {
        user.phone_verification_code = verificationCode;
      }

      await this.userRepository.save(user);

      // Send verification code
      if (type === 'email') {
        await addEmailJob('verification_email', {
          to: user.email,
          template: 'verification',
          data: {
            first_name: user.first_name,
            verification_code: verificationCode
          }
        });
      }
      // TODO: Add SMS sending for phone verification

      logger.info(`Verification code resent for user: ${user.email} (ID: ${user.id})`);

      res.status(200).json({
        success: true,
        message: `Verification code sent to your ${type}`,
        data: {
          method: type,
          destination: type === 'email' ? 
            `${user.email.substring(0, 2)}***${user.email.substring(user.email.indexOf('@'))}` :
            `***${phone?.slice(-4) || ''}`
        }
      });

    } catch (error) {
      logger.error('Resend verification error:', error);
      next(error);
    }
  };

  /**
   * Request password reset
   */
  forgotPassword = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { email } = req.body;

      const user = await this.userRepository.findOne({
        where: { email: email.toLowerCase() }
      });

      // Always return success for security (don't reveal if email exists)
      if (!user) {
        res.status(200).json({
          success: true,
          message: 'If an account with that email exists, a password reset link has been sent.'
        });
        return;
      }

      // Generate reset token
      const resetToken = user.generatePasswordResetToken();
      await this.userRepository.save(user);

      // Send reset email
      await addEmailJob('password_reset', {
        to: user.email,
        template: 'password_reset',
        data: {
          first_name: user.first_name,
          reset_url: `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`,
          expires_in: '1 hour'
        }
      });

      // Track password reset request
      await addAnalyticsJob({
        event: 'password_reset_requested',
        userId: user.id,
        properties: {
          request_method: 'email'
        },
        timestamp: new Date()
      });

      logger.info(`Password reset requested for user: ${user.email} (ID: ${user.id})`);

      res.status(200).json({
        success: true,
        message: 'If an account with that email exists, a password reset link has been sent.'
      });

    } catch (error) {
      logger.error('Forgot password error:', error);
      next(error);
    }
  };

  /**
   * Reset password with token
   */
  resetPassword = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { token, password } = req.body;

      const user = await this.userRepository.findOne({
        where: { password_reset_token: token },
        select: ['id', 'email', 'password_reset_token', 'password_reset_expires_at']
      });

      if (!user || !user.password_reset_expires_at || new Date() > user.password_reset_expires_at) {
        res.status(400).json({
          success: false,
          message: 'Invalid or expired reset token',
          code: 'INVALID_RESET_TOKEN'
        });
        return;
      }

      // Validate password strength
      const passwordValidation = validatePasswordStrength(password);
      if (!passwordValidation.isValid) {
        res.status(400).json({
          success: false,
          message: 'Password does not meet security requirements',
          code: 'WEAK_PASSWORD',
          feedback: passwordValidation.feedback
        });
        return;
      }

      // Update password and clear reset token
      user.password_hash = password; // Will be hashed by @BeforeUpdate hook
      user.password_reset_token = undefined;
      user.password_reset_expires_at = undefined;
      user.failed_login_attempts = 0; // Reset failed attempts
      user.locked_until = undefined; // Unlock account if locked

      await this.userRepository.save(user);

      // Invalidate all user sessions for security
      await sessionService.destroyAllUserSessions(user.id);

      // Track password reset completion
      await addAnalyticsJob({
        event: 'password_reset_completed',
        userId: user.id,
        properties: {
          reset_method: 'token'
        },
        timestamp: new Date()
      });

      logger.info(`Password reset completed for user: ${user.email} (ID: ${user.id})`);

      res.status(200).json({
        success: true,
        message: 'Password reset successful. Please log in with your new password.'
      });

    } catch (error) {
      logger.error('Reset password error:', error);
      next(error);
    }
  };

  /**
   * Change password for authenticated user
   */
  changePassword = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { current_password, new_password } = req.body;
      const userId = req.user?.id;

      if (!userId) {
        res.status(401).json({
          success: false,
          message: 'Authentication required',
          code: 'AUTHENTICATION_REQUIRED'
        });
        return;
      }

      const user = await this.userRepository.findOne({
        where: { id: userId },
        select: ['id', 'email', 'password_hash']
      });

      if (!user) {
        res.status(404).json({
          success: false,
          message: 'User not found',
          code: 'USER_NOT_FOUND'
        });
        return;
      }

      // Verify current password
      const isCurrentPasswordValid = await user.verifyPassword(current_password);
      if (!isCurrentPasswordValid) {
        res.status(400).json({
          success: false,
          message: 'Current password is incorrect',
          code: 'INVALID_CURRENT_PASSWORD'
        });
        return;
      }

      // Validate new password strength
      const passwordValidation = validatePasswordStrength(new_password);
      if (!passwordValidation.isValid) {
        res.status(400).json({
          success: false,
          message: 'New password does not meet security requirements',
          code: 'WEAK_PASSWORD',
          feedback: passwordValidation.feedback
        });
        return;
      }

      // Update password
      user.password_hash = new_password; // Will be hashed by @BeforeUpdate hook
      await this.userRepository.save(user);

      // Track password change
      await addAnalyticsJob({
        event: 'password_changed',
        userId: user.id,
        properties: {
          change_method: 'authenticated'
        },
        timestamp: new Date()
      });

      logger.info(`Password changed for user: ${user.email} (ID: ${user.id})`);

      res.status(200).json({
        success: true,
        message: 'Password changed successfully'
      });

    } catch (error) {
      logger.error('Change password error:', error);
      next(error);
    }
  };

  /**
   * Get current user profile
   */
  getCurrentUser = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.user?.id;

      if (!userId) {
        res.status(401).json({
          success: false,
          message: 'Authentication required',
          code: 'AUTHENTICATION_REQUIRED'
        });
        return;
      }

      const user = await this.userRepository.findOne({
        where: { id: userId },
        relations: ['expert_profile']
      });

      if (!user) {
        res.status(404).json({
          success: false,
          message: 'User not found',
          code: 'USER_NOT_FOUND'
        });
        return;
      }

      res.status(200).json({
        success: true,
        data: {
          user: user.toJSON()
        }
      });

    } catch (error) {
      logger.error('Get current user error:', error);
      next(error);
    }
  };

  // Placeholder methods for other endpoints
  googleAuth = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    res.status(501).json({ success: false, message: 'Google OAuth not implemented yet' });
  };

  googleCallback = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    res.status(501).json({ success: false, message: 'Google OAuth callback not implemented yet' });
  };

  facebookAuth = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    res.status(501).json({ success: false, message: 'Facebook OAuth not implemented yet' });
  };

  facebookCallback = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    res.status(501).json({ success: false, message: 'Facebook OAuth callback not implemented yet' });
  };

  appleAuth = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    res.status(501).json({ success: false, message: 'Apple Sign In not implemented yet' });
  };

  appleCallback = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    res.status(501).json({ success: false, message: 'Apple Sign In callback not implemented yet' });
  };

  deactivateAccount = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    res.status(501).json({ success: false, message: 'Account deactivation not implemented yet' });
  };

  reactivateAccount = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    res.status(501).json({ success: false, message: 'Account reactivation not implemented yet' });
  };

  enableTwoFactor = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    res.status(501).json({ success: false, message: '2FA not implemented yet' });
  };

  verifyTwoFactor = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    res.status(501).json({ success: false, message: '2FA verification not implemented yet' });
  };

  disableTwoFactor = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    res.status(501).json({ success: false, message: '2FA disable not implemented yet' });
  };

  getBackupCodes = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    res.status(501).json({ success: false, message: '2FA backup codes not implemented yet' });
  };

  getActiveSessions = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    res.status(501).json({ success: false, message: 'Session management not implemented yet' });
  };

  terminateSession = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    res.status(501).json({ success: false, message: 'Session termination not implemented yet' });
  };

  terminateAllSessions = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    res.status(501).json({ success: false, message: 'Session termination not implemented yet' });
  };

  getLoginHistory = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    res.status(501).json({ success: false, message: 'Login history not implemented yet' });
  };

  getDevices = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    res.status(501).json({ success: false, message: 'Device management not implemented yet' });
  };

  registerDevice = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    res.status(501).json({ success: false, message: 'Device registration not implemented yet' });
  };

  removeDevice = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    res.status(501).json({ success: false, message: 'Device removal not implemented yet' });
  };

  impersonateUser = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    res.status(501).json({ success: false, message: 'User impersonation not implemented yet' });
  };

  stopImpersonation = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    res.status(501).json({ success: false, message: 'Stop impersonation not implemented yet' });
  };
}