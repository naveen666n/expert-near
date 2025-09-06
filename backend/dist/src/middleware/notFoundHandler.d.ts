/**
 * Expert Near - 404 Not Found Handler Middleware
 * Handles requests to non-existent routes
 */
import { Request, Response, NextFunction } from 'express';
/**
 * Handle 404 errors for non-existent routes
 */
export declare const notFoundHandler: (req: Request, res: Response, _next: NextFunction) => void;
export default notFoundHandler;
