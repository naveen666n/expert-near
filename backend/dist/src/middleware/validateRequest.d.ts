/**
 * Expert Near - Request Validation Middleware
 * Joi-based request validation with detailed error responses
 */
import { Request, Response, NextFunction } from 'express';
import { Schema } from 'joi';
/**
 * Validate request data against Joi schema
 */
export declare const validateRequest: (schema: Schema, property?: "body" | "query" | "params") => (req: Request, res: Response, next: NextFunction) => void;
/**
 * Validate request body
 */
export declare const validateBody: (schema: Schema) => (req: Request, res: Response, next: NextFunction) => void;
/**
 * Validate query parameters
 */
export declare const validateQuery: (schema: Schema) => (req: Request, res: Response, next: NextFunction) => void;
/**
 * Validate URL parameters
 */
export declare const validateParams: (schema: Schema) => (req: Request, res: Response, next: NextFunction) => void;
/**
 * Custom validation function for complex scenarios
 */
export declare const customValidate: (validationFn: (req: Request) => {
    isValid: boolean;
    errors?: any[];
}) => (req: Request, res: Response, next: NextFunction) => void;
/**
 * Sanitize input to prevent XSS and injection attacks
 */
export declare const sanitizeInput: (req: Request, _res: Response, next: NextFunction) => void;
