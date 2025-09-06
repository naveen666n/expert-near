/**
 * Expert Near - Request Logger Middleware
 * Detailed request logging for debugging and monitoring
 */
import { Request, Response, NextFunction } from 'express';
/**
 * Enhanced request logging middleware
 */
export declare const requestLogger: (req: Request, res: Response, next: NextFunction) => void;
export default requestLogger;
