"use strict";
/**
 * Expert Near - Service Routes (Simplified)
 * Essential service management endpoints
 */
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const service_controller_1 = require("../controllers/service.controller");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
const serviceController = new service_controller_1.ServiceController();
// === PUBLIC SERVICE DISCOVERY ===
/**
 * @route   GET /api/v1/services
 * @desc    Get all services with basic filtering
 * @access  Public
 */
router.get('/', serviceController.getAllServices);
/**
 * @route   GET /api/v1/services/:id
 * @desc    Get service by ID
 * @access  Public
 */
router.get('/:id', serviceController.getServiceById);
// === AUTHENTICATED SERVICE MANAGEMENT ===
/**
 * @route   POST /api/v1/services
 * @desc    Create new service
 * @access  Private (Expert/Admin)
 */
router.post('/', auth_1.authenticate, serviceController.createService);
/**
 * @route   PUT /api/v1/services/:id
 * @desc    Update service
 * @access  Private (Expert/Admin)
 */
router.put('/:id', auth_1.authenticate, serviceController.updateService);
/**
 * @route   DELETE /api/v1/services/:id
 * @desc    Delete service
 * @access  Private (Expert/Admin)
 */
router.delete('/:id', auth_1.authenticate, serviceController.deleteService);
exports.default = router;
//# sourceMappingURL=service.routes.js.map