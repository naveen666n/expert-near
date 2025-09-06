"use strict";
/**
 * Expert Near - Categories Controller (Simplified)
 * Essential category management operations
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.CategoriesController = void 0;
const connection_1 = require("../database/connection");
const ServiceCategory_1 = require("../models/ServiceCategory");
const logger_1 = require("../utils/logger");
class CategoriesController {
    categoriesRepository;
    constructor() {
        this.categoriesRepository = connection_1.AppDataSource.getRepository(ServiceCategory_1.ServiceCategory);
    }
    /**
     * Get all active service categories
     */
    getAllCategories = async (_req, res, next) => {
        try {
            const categories = await this.categoriesRepository.find({
                where: { status: ServiceCategory_1.CategoryStatus.ACTIVE },
                relations: ['services'],
                order: { sort_order: 'ASC' }
            });
            res.json({
                success: true,
                data: categories
            });
        }
        catch (error) {
            logger_1.logger.error('Get categories error:', error);
            next(error);
        }
    };
    /**
     * Get category by ID
     */
    getCategoryById = async (req, res, next) => {
        try {
            const { id } = req.params;
            const category = await this.categoriesRepository.findOne({
                where: { id: parseInt(id) },
                relations: ['services']
            });
            if (!category) {
                res.status(404).json({
                    success: false,
                    message: 'Category not found'
                });
                return;
            }
            res.json({
                success: true,
                data: category
            });
        }
        catch (error) {
            logger_1.logger.error('Get category by ID error:', error);
            next(error);
        }
    };
    /**
     * Create new category
     */
    createCategory = async (req, res, next) => {
        try {
            const { name, description, icon, sortOrder } = req.body;
            const category = this.categoriesRepository.create({
                name,
                description,
                icon,
                sort_order: sortOrder || 0,
                status: ServiceCategory_1.CategoryStatus.ACTIVE
            });
            const savedCategory = await this.categoriesRepository.save(category);
            res.status(201).json({
                success: true,
                message: 'Category created successfully',
                data: savedCategory
            });
        }
        catch (error) {
            logger_1.logger.error('Create category error:', error);
            next(error);
        }
    };
    /**
     * Update category
     */
    updateCategory = async (req, res, next) => {
        try {
            const { id } = req.params;
            const updateData = req.body;
            await this.categoriesRepository.update(id, updateData);
            const updatedCategory = await this.categoriesRepository.findOne({
                where: { id: parseInt(id) },
                relations: ['services']
            });
            res.json({
                success: true,
                message: 'Category updated successfully',
                data: updatedCategory
            });
        }
        catch (error) {
            logger_1.logger.error('Update category error:', error);
            next(error);
        }
    };
    /**
     * Delete category
     */
    deleteCategory = async (req, res, next) => {
        try {
            const { id } = req.params;
            await this.categoriesRepository.update(id, {
                status: ServiceCategory_1.CategoryStatus.INACTIVE
            });
            res.json({
                success: true,
                message: 'Category deleted successfully'
            });
        }
        catch (error) {
            logger_1.logger.error('Delete category error:', error);
            next(error);
        }
    };
}
exports.CategoriesController = CategoriesController;
//# sourceMappingURL=categories.controller.js.map