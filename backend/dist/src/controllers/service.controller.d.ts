/**
 * Expert Near - Service Controller (Simplified)
 * Essential service management operations
 */
import { Request, Response, NextFunction } from 'express';
export declare class ServiceController {
    private serviceRepository;
    constructor();
    /**
     * Get all services with basic filtering
     */
    getAllServices: (_req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * Get service by ID
     */
    getServiceById: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * Create new service
     */
    createService: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * Update service
     */
    updateService: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * Delete service
     */
    deleteService: (req: Request, res: Response, next: NextFunction) => Promise<void>;
}
