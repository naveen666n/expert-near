/**
 * Expert Near - Express Type Extensions
 * Extended Express types for authenticated requests
 */

import { Request } from 'express';
import { User, UserRole } from '../models/User';

export interface AuthenticatedRequest extends Request {
  user?: User;
  userRole?: UserRole;
  sessionId?: string;
}

// Extend Express Request type globally
declare global {
  namespace Express {
    interface Request {
      user?: User;
      userRole?: UserRole;
      sessionId?: string;
      rawBody?: string;
    }
  }
}