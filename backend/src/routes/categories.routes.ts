/**
 * Expert Near - Service Categories API Routes
 * Routes for managing service categories dynamically
 */

import { Router } from 'express';
import { CategoriesController } from '@/controllers/categories.controller';
import { authenticate, adminOnly, optionalAuth } from '@/middleware/auth';
import { validateRequest, validateParams } from '@/middleware/validateRequest';
import { rateLimitApi } from '@/middleware/rateLimiting';

const router = Router();
const categoriesController = new CategoriesController();

// === PUBLIC CATEGORY ENDPOINTS ===

/**
 * @route   GET /api/v1/categories
 * @desc    Get all active service categories with their services
 * @access  Public
 */
router.get(
  '/',
  optionalAuth,
  rateLimitApi,
  categoriesController.getAllCategories
);

/**
 * @route   GET /api/v1/categories/featured
 * @desc    Get featured categories for homepage
 * @access  Public
 */
router.get(
  '/featured',
  optionalAuth,
  categoriesController.getFeaturedCategories
);

/**
 * @route   GET /api/v1/categories/:id
 * @desc    Get single category by ID with services
 * @access  Public
 */
router.get(
  '/:id',
  optionalAuth,
  categoriesController.getCategoryById
);

/**
 * @route   GET /api/v1/categories/:slug/by-slug
 * @desc    Get category by slug (SEO-friendly URLs)
 * @access  Public
 */
router.get(
  '/:slug/by-slug',
  optionalAuth,
  categoriesController.getCategoryBySlug
);

/**
 * @route   GET /api/v1/categories/:id/services
 * @desc    Get all services in a specific category
 * @access  Public
 */
router.get(
  '/:id/services',
  optionalAuth,
  categoriesController.getCategoryServices
);

// === ADMIN CATEGORY MANAGEMENT ===

/**
 * @route   POST /api/v1/categories
 * @desc    Create new service category
 * @access  Private (Admin)
 */
router.post(
  '/',
  authenticate,
  adminOnly,
  categoriesController.createCategory
);

/**
 * @route   PUT /api/v1/categories/:id
 * @desc    Update service category
 * @access  Private (Admin)
 */
router.put(
  '/:id',
  authenticate,
  adminOnly,
  categoriesController.updateCategory
);

/**
 * @route   DELETE /api/v1/categories/:id
 * @desc    Delete service category
 * @access  Private (Admin)
 */
router.delete(
  '/:id',
  authenticate,
  adminOnly,
  categoriesController.deleteCategory
);

/**
 * @route   PATCH /api/v1/categories/:id/status
 * @desc    Update category status (active/inactive)
 * @access  Private (Admin)
 */
router.patch(
  '/:id/status',
  authenticate,
  adminOnly,
  categoriesController.updateCategoryStatus
);

/**
 * @route   POST /api/v1/categories/reorder
 * @desc    Reorder categories
 * @access  Private (Admin)
 */
router.post(
  '/reorder',
  authenticate,
  adminOnly,
  categoriesController.reorderCategories
);

export default router;