/**
 * Expert Near - Categories Routes (Simplified)
 * Essential category management endpoints
 */

import { Router } from 'express';
import { CategoriesController } from '../controllers/categories.controller';
import { authenticate } from '../middleware/auth';

const router = Router();
const categoriesController = new CategoriesController();

// === PUBLIC CATEGORY ENDPOINTS ===

/**
 * @route   GET /api/v1/categories
 * @desc    Get all active service categories
 * @access  Public
 */
router.get(
  '/',
  categoriesController.getAllCategories
);

/**
 * @route   GET /api/v1/categories/:id
 * @desc    Get category by ID
 * @access  Public
 */
router.get(
  '/:id',
  categoriesController.getCategoryById
);

// === ADMIN CATEGORY MANAGEMENT ===

/**
 * @route   POST /api/v1/categories
 * @desc    Create new category
 * @access  Private (Admin only)
 */
router.post(
  '/',
  authenticate,
  categoriesController.createCategory
);

/**
 * @route   PUT /api/v1/categories/:id
 * @desc    Update category
 * @access  Private (Admin only)
 */
router.put(
  '/:id',
  authenticate,
  categoriesController.updateCategory
);

/**
 * @route   DELETE /api/v1/categories/:id
 * @desc    Delete category
 * @access  Private (Admin only)
 */
router.delete(
  '/:id',
  authenticate,
  categoriesController.deleteCategory
);

export default router;