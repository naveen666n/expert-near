/**
 * Expert Near - Categories Controller
 * Handles all service category operations
 */

import { Request, Response, NextFunction } from 'express';
import { Repository } from 'typeorm';
import { AppDataSource } from '@/database/connection';
import { ServiceCategory, CategoryStatus } from '@/models/ServiceCategory';
import { Service } from '@/models/Service';

export class CategoriesController {
  private categoriesRepository: Repository<ServiceCategory>;
  private servicesRepository: Repository<Service>;

  constructor() {
    this.categoriesRepository = AppDataSource.getRepository(ServiceCategory);
    this.servicesRepository = AppDataSource.getRepository(Service);
  }

  /**
   * Get all active service categories with services count
   */
  getAllCategories = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const categories = await this.categoriesRepository
        .createQueryBuilder('category')
        .leftJoinAndSelect('category.services', 'services', 'services.status = :serviceStatus', { serviceStatus: 'active' })
        .where('category.status = :status', { status: CategoryStatus.ACTIVE })
        .orderBy('category.sort_order', 'ASC')
        .addOrderBy('category.name', 'ASC')
        .getMany();

      // Transform to frontend format
      const formattedCategories = categories.map(category => ({
        id: category.id,
        slug: category.slug,
        title: category.name,
        description: category.short_description || category.description,
        icon: category.icon,
        color: category.color || 'from-blue-500 to-purple-600',
        services: category.services?.map(service => ({
          id: service.id,
          name: service.title,
          description: service.description,
          price: service.price_display || `$${service.base_price || 0}`,
          rating: service.average_rating || 4.5,
          features: service.features || []
        })) || []
      }));

      res.json({
        success: true,
        data: formattedCategories,
        message: 'Categories retrieved successfully'
      });
    } catch (error) {
      console.error('Error fetching categories:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch categories',
        error: error.message
      });
    }
  };

  /**
   * Get featured categories for homepage
   */
  getFeaturedCategories = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const categories = await this.categoriesRepository
        .createQueryBuilder('category')
        .leftJoinAndSelect('category.services', 'services', 'services.status = :serviceStatus', { serviceStatus: 'active' })
        .where('category.status = :status', { status: CategoryStatus.ACTIVE })
        .andWhere('category.is_featured = :featured', { featured: true })
        .orderBy('category.sort_order', 'ASC')
        .limit(6)
        .getMany();

      const formattedCategories = categories.map(category => category.toFrontendFormat());

      res.json({
        success: true,
        data: formattedCategories,
        message: 'Featured categories retrieved successfully'
      });
    } catch (error) {
      console.error('Error fetching featured categories:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch featured categories',
        error: error.message
      });
    }
  };

  /**
   * Get single category by ID
   */
  getCategoryById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      
      const category = await this.categoriesRepository
        .createQueryBuilder('category')
        .leftJoinAndSelect('category.services', 'services', 'services.status = :serviceStatus', { serviceStatus: 'active' })
        .leftJoinAndSelect('services.expert', 'expert')
        .where('category.id = :id', { id })
        .andWhere('category.status = :status', { status: CategoryStatus.ACTIVE })
        .getOne();

      if (!category) {
        return res.status(404).json({
          success: false,
          message: 'Category not found'
        });
      }

      res.json({
        success: true,
        data: category.toFrontendFormat(),
        message: 'Category retrieved successfully'
      });
    } catch (error) {
      console.error('Error fetching category:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch category',
        error: error.message
      });
    }
  };

  /**
   * Get category by slug
   */
  getCategoryBySlug = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { slug } = req.params;
      
      const category = await this.categoriesRepository
        .createQueryBuilder('category')
        .leftJoinAndSelect('category.services', 'services', 'services.status = :serviceStatus', { serviceStatus: 'active' })
        .where('category.slug = :slug', { slug })
        .andWhere('category.status = :status', { status: CategoryStatus.ACTIVE })
        .getOne();

      if (!category) {
        return res.status(404).json({
          success: false,
          message: 'Category not found'
        });
      }

      res.json({
        success: true,
        data: category.toFrontendFormat(),
        message: 'Category retrieved successfully'
      });
    } catch (error) {
      console.error('Error fetching category by slug:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch category',
        error: error.message
      });
    }
  };

  /**
   * Get all services in a specific category
   */
  getCategoryServices = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const { page = 1, limit = 20, sort = 'popularity' } = req.query;

      let orderBy: any = {};
      switch (sort) {
        case 'price_low':
          orderBy = { 'service.base_price': 'ASC' };
          break;
        case 'price_high':
          orderBy = { 'service.base_price': 'DESC' };
          break;
        case 'rating':
          orderBy = { 'service.average_rating': 'DESC' };
          break;
        case 'newest':
          orderBy = { 'service.created_at': 'DESC' };
          break;
        default:
          orderBy = { 'service.total_bookings': 'DESC' };
      }

      const services = await this.servicesRepository
        .createQueryBuilder('service')
        .leftJoinAndSelect('service.expert', 'expert')
        .leftJoinAndSelect('service.category', 'category')
        .where('service.category_id = :categoryId', { categoryId: id })
        .andWhere('service.status = :status', { status: 'active' })
        .orderBy(orderBy)
        .skip((Number(page) - 1) * Number(limit))
        .take(Number(limit))
        .getMany();

      const total = await this.servicesRepository
        .createQueryBuilder('service')
        .where('service.category_id = :categoryId', { categoryId: id })
        .andWhere('service.status = :status', { status: 'active' })
        .getCount();

      res.json({
        success: true,
        data: {
          services: services.map(service => service.toJSON()),
          pagination: {
            page: Number(page),
            limit: Number(limit),
            total,
            pages: Math.ceil(total / Number(limit))
          }
        },
        message: 'Category services retrieved successfully'
      });
    } catch (error) {
      console.error('Error fetching category services:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch category services',
        error: error.message
      });
    }
  };

  // === ADMIN OPERATIONS ===

  /**
   * Create new service category
   */
  createCategory = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const categoryData = req.body;
      
      const category = this.categoriesRepository.create({
        ...categoryData,
        status: CategoryStatus.ACTIVE
      });

      category.generateSlug();
      
      const savedCategory = await this.categoriesRepository.save(category);

      res.status(201).json({
        success: true,
        data: savedCategory.toJSON(),
        message: 'Category created successfully'
      });
    } catch (error) {
      console.error('Error creating category:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to create category',
        error: error.message
      });
    }
  };

  /**
   * Update service category
   */
  updateCategory = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const updateData = req.body;
      
      const category = await this.categoriesRepository.findOne({
        where: { id: parseInt(id) }
      });
      if (!category) {
        return res.status(404).json({
          success: false,
          message: 'Category not found'
        });
      }

      Object.assign(category, updateData);
      if (updateData.name && !updateData.slug) {
        category.generateSlug();
      }

      const savedCategory = await this.categoriesRepository.save(category);

      res.json({
        success: true,
        data: savedCategory.toJSON(),
        message: 'Category updated successfully'
      });
    } catch (error) {
      console.error('Error updating category:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update category',
        error: error.message
      });
    }
  };

  /**
   * Delete service category
   */
  deleteCategory = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      
      const category = await this.categoriesRepository.findOne({
        where: { id: parseInt(id) }
      });
      if (!category) {
        return res.status(404).json({
          success: false,
          message: 'Category not found'
        });
      }

      // Check if category has services
      const servicesCount = await this.servicesRepository.count({
        where: { category_id: parseInt(id) }
      });

      if (servicesCount > 0) {
        return res.status(400).json({
          success: false,
          message: 'Cannot delete category with existing services. Please reassign or remove services first.'
        });
      }

      await this.categoriesRepository.remove(category);

      res.json({
        success: true,
        message: 'Category deleted successfully'
      });
    } catch (error) {
      console.error('Error deleting category:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to delete category',
        error: error.message
      });
    }
  };

  /**
   * Update category status
   */
  updateCategoryStatus = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const { status } = req.body;
      
      const category = await this.categoriesRepository.findOne({
        where: { id: parseInt(id) }
      });
      if (!category) {
        return res.status(404).json({
          success: false,
          message: 'Category not found'
        });
      }

      category.status = status;
      const savedCategory = await this.categoriesRepository.save(category);

      res.json({
        success: true,
        data: savedCategory.toJSON(),
        message: 'Category status updated successfully'
      });
    } catch (error) {
      console.error('Error updating category status:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update category status',
        error: error.message
      });
    }
  };

  /**
   * Reorder categories
   */
  reorderCategories = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { categoryIds } = req.body; // Array of category IDs in new order
      
      const promises = categoryIds.map((id: number, index: number) => 
        this.categoriesRepository.update(id, { sort_order: index })
      );

      await Promise.all(promises);

      res.json({
        success: true,
        message: 'Categories reordered successfully'
      });
    } catch (error) {
      console.error('Error reordering categories:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to reorder categories',
        error: error.message
      });
    }
  };
}