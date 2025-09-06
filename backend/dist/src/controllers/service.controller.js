"use strict";
/**
 * Expert Near - Service Controller (Simplified)
 * Essential service management operations
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.ServiceController = void 0;
const connection_1 = require("../database/connection");
const Service_1 = require("../models/Service");
const logger_1 = require("../utils/logger");
class ServiceController {
    serviceRepository;
    constructor() {
        this.serviceRepository = connection_1.AppDataSource.getRepository(Service_1.Service);
    }
    /**
     * Get all services with basic filtering
     */
    getAllServices = async (_req, res, next) => {
        try {
            const services = await this.serviceRepository.find({
                where: { status: Service_1.ServiceStatus.ACTIVE },
                relations: ['category', 'provider'],
                order: { createdAt: 'DESC' }
            });
            res.json({
                success: true,
                data: services
            });
        }
        catch (error) {
            logger_1.logger.error('Get services error:', error);
            next(error);
        }
    };
    /**
     * Get service by ID
     */
    getServiceById = async (req, res, next) => {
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
        }
        catch (error) {
            logger_1.logger.error('Get service by ID error:', error);
            next(error);
        }
    };
    /**
     * Create new service
     */
    createService = async (req, res, next) => {
        try {
            const { title, description, categoryId, basePrice } = req.body;
            const userId = req.user?.id;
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
                status: Service_1.ServiceStatus.ACTIVE
            });
            const savedService = await this.serviceRepository.save(service);
            res.status(201).json({
                success: true,
                message: 'Service created successfully',
                data: savedService
            });
        }
        catch (error) {
            logger_1.logger.error('Create service error:', error);
            next(error);
        }
    };
    /**
     * Update service
     */
    updateService = async (req, res, next) => {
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
        }
        catch (error) {
            logger_1.logger.error('Update service error:', error);
            next(error);
        }
    };
    /**
     * Delete service
     */
    deleteService = async (req, res, next) => {
        try {
            const { id } = req.params;
            await this.serviceRepository.update(id, {
                status: Service_1.ServiceStatus.INACTIVE
            });
            res.json({
                success: true,
                message: 'Service deleted successfully'
            });
        }
        catch (error) {
            logger_1.logger.error('Delete service error:', error);
            next(error);
        }
    };
}
exports.ServiceController = ServiceController;
//# sourceMappingURL=service.controller.js.map