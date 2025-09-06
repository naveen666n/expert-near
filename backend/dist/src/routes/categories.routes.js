"use strict";
/**
 * Expert Near - Categories Routes (Simplified)
 * Essential category management endpoints
 */
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const categories_controller_1 = require("../controllers/categories.controller");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
const categoriesController = new categories_controller_1.CategoriesController();
// === PUBLIC CATEGORY ENDPOINTS ===
/**
 * @route   GET /api/v1/categories
 * @desc    Get all active service categories
 * @access  Public
 */
router.get('/', categoriesController.getAllCategories);
/**
 * @route   GET /api/v1/categories/:id
 * @desc    Get category by ID
 * @access  Public
 */
router.get('/:id', categoriesController.getCategoryById);
// === ADMIN CATEGORY MANAGEMENT ===
/**
 * @route   POST /api/v1/categories
 * @desc    Create new category
 * @access  Private (Admin only)
 */
router.post('/', auth_1.authenticate, categoriesController.createCategory);
/**
 * @route   PUT /api/v1/categories/:id
 * @desc    Update category
 * @access  Private (Admin only)
 */
router.put('/:id', auth_1.authenticate, categoriesController.updateCategory);
/**
 * @route   DELETE /api/v1/categories/:id
 * @desc    Delete category
 * @access  Private (Admin only)
 */
router.delete('/:id', auth_1.authenticate, categoriesController.deleteCategory);
exports.default = router;
//# sourceMappingURL=categories.routes.js.map