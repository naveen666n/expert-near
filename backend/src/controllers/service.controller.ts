/**
 * Expert Near - Service Controller (Simplified)
 * Essential service management operations
 */

import { Request, Response, NextFunction } from 'express';
import { Repository } from 'typeorm';
import { AppDataSource } from '../database/connection';
import { Service, ServiceStatus } from '../models/Service';
import { logger } from '../utils/logger';

export class ServiceController {
  private serviceRepository: Repository<Service>;

  constructor() {
    this.serviceRepository = AppDataSource.getRepository(Service);
  }

  /**
   * Get all services with basic filtering
   */
  getAllServices = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const services = await this.serviceRepository.find({
        where: { status: ServiceStatus.ACTIVE },
        relations: ['category', 'provider'],
        order: { createdAt: 'DESC' }
      });

      res.json({
        success: true,
        data: services
      });

    } catch (error) {
      logger.error('Get services error:', error);
      next(error);
    }
  };

  /**
   * Get service by ID
   */
  getServiceById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;

      const service = await this.serviceRepository.findOne({
        where: { id },
        relations: ['category', 'provider']
      });

      if (!service) {
        res.status(404).json({
          success: false,
          message: 'Service not found'
        });
        return;
      }

      res.json({
        success: true,
        data: service
      });

    } catch (error) {
      logger.error('Get service by ID error:', error);
      next(error);
    }
  };

  /**
   * Create new service
   */
  createService = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { title, description, categoryId, basePrice } = req.body;
      const userId = (req as any).user?.id;

      if (!userId) {
        res.status(401).json({
          success: false,
          message: 'Authentication required'
        });
        return;
      }

      const service = this.serviceRepository.create({
        title,
        description,
        categoryId,
        providerId: userId,
        basePrice,
        status: ServiceStatus.ACTIVE
      });

      const savedService = await this.serviceRepository.save(service);

      res.status(201).json({
        success: true,
        message: 'Service created successfully',
        data: savedService
      });

    } catch (error) {
      logger.error('Create service error:', error);
      next(error);
    }
  };

  /**
   * Update service
   */
  updateService = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const updateData = req.body;

      await this.serviceRepository.update(id, updateData);

      const updatedService = await this.serviceRepository.findOne({
        where: { id },
        relations: ['category', 'provider']
      });

      res.json({
        success: true,
        message: 'Service updated successfully',
        data: updatedService
      });

    } catch (error) {
      logger.error('Update service error:', error);
      next(error);
    }
  };

  /**
   * Delete service
   */
  deleteService = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;

      await this.serviceRepository.update(id, { 
        status: ServiceStatus.INACTIVE 
      });

      res.json({
        success: true,
        message: 'Service deleted successfully'
      });

    } catch (error) {
      logger.error('Delete service error:', error);
      next(error);
    }
  };
}
