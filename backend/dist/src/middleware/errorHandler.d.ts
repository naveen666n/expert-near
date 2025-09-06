/**
 * Expert Near - Premium Error Handler Middleware
 * Centralized error handling with detailed logging
 */
import { Request, Response, NextFunction } from 'express';
export interface AppError extends Error {
    statusCode?: number;
    status?: string;
    isOperational?: boolean;
    code?: string;
    details?: any;
}
/**
 * Global error handling middleware
 */
export declare const errorHandler: (error: AppError, req: Request, res: Response, _next: NextFunction) => void;
/**
 * Async error wrapper for route handlers
 */
export declare const asyncHandler: (fn: Function) => (req: Request, res: Response, next: NextFunction) => void;
export default errorHandler;
