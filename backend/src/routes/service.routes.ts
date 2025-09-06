/**
 * Expert Near - Service Routes (Simplified)
 * Essential service management endpoints
 */

import { Router } from 'express';
import { ServiceController } from '../controllers/service.controller';
import { authenticate } from '../middleware/auth';

const router = Router();
const serviceController = new ServiceController();

// === PUBLIC SERVICE DISCOVERY ===

/**
 * @route   GET /api/v1/services
 * @desc    Get all services with basic filtering
 * @access  Public
 */
router.get(
  '/',
  serviceController.getAllServices
);

/**
 * @route   GET /api/v1/services/:id
 * @desc    Get service by ID
 * @access  Public
 */
router.get(
  '/:id',
  serviceController.getServiceById
);

// === AUTHENTICATED SERVICE MANAGEMENT ===

/**
 * @route   POST /api/v1/services
 * @desc    Create new service
 * @access  Private (Expert/Admin)
 */
router.post(
  '/',
  authenticate,
  serviceController.createService
);

/**
 * @route   PUT /api/v1/services/:id
 * @desc    Update service
 * @access  Private (Expert/Admin)
 */
router.put(
  '/:id',
  authenticate,
  serviceController.updateService
);

/**
 * @route   DELETE /api/v1/services/:id
 * @desc    Delete service
 * @access  Private (Expert/Admin)
 */
router.delete(
  '/:id',
  authenticate,
  serviceController.deleteService
);

export default router;