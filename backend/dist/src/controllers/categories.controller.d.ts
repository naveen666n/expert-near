/**
 * Expert Near - Categories Controller (Simplified)
 * Essential category management operations
 */
import { Request, Response, NextFunction } from 'express';
export declare class CategoriesController {
    private categoriesRepository;
    constructor();
    /**
     * Get all active service categories
     */
    getAllCategories: (_req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * Get category by ID
     */
    getCategoryById: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * Create new category
     */
    createCategory: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * Update category
     */
    updateCategory: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * Delete category
     */
    deleteCategory: (req: Request, res: Response, next: NextFunction) => Promise<void>;
}
