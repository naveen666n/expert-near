/**
 * Expert Near - Categories Controller (Simplified)
 * Essential category management operations
 */

import { Request, Response, NextFunction } from 'express';
import { Repository } from 'typeorm';
import { AppDataSource } from '../database/connection';
import { ServiceCategory, CategoryStatus } from '../models/ServiceCategory';
import { logger } from '../utils/logger';

export class CategoriesController {
  private categoriesRepository: Repository<ServiceCategory>;

  constructor() {
    this.categoriesRepository = AppDataSource.getRepository(ServiceCategory);
  }

  /**
   * Get all active service categories
   */
  getAllCategories = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const categories = await this.categoriesRepository.find({
        where: { status: CategoryStatus.ACTIVE },
        relations: ['services'],
        order: { sort_order: 'ASC' }
      });

      res.json({
        success: true,
        data: categories
      });

    } catch (error) {
      logger.error('Get categories error:', error);
      next(error);
    }
  };

  /**
   * Get category by ID
   */
  getCategoryById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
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

    } catch (error) {
      logger.error('Get category by ID error:', error);
      next(error);
    }
  };

  /**
   * Create new category
   */
  createCategory = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { name, description, icon, sortOrder } = req.body;

      const category = this.categoriesRepository.create({
        name,
        description,
        icon,
        sort_order: sortOrder || 0,
        status: CategoryStatus.ACTIVE
      });

      const savedCategory = await this.categoriesRepository.save(category);

      res.status(201).json({
        success: true,
        message: 'Category created successfully',
        data: savedCategory
      });

    } catch (error) {
      logger.error('Create category error:', error);
      next(error);
    }
  };

  /**
   * Update category
   */
  updateCategory = async (req: Request, res: Response, next: NextFunction) => {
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

    } catch (error) {
      logger.error('Update category error:', error);
      next(error);
    }
  };

  /**
   * Delete category
   */
  deleteCategory = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;

      await this.categoriesRepository.update(id, { 
        status: CategoryStatus.INACTIVE 
      });

      res.json({
        success: true,
        message: 'Category deleted successfully'
      });

    } catch (error) {
      logger.error('Delete category error:', error);
      next(error);
    }
  };
}
