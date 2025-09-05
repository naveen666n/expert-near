/**
 * Expert Near - Premium Service Routes
 * Comprehensive service management and discovery endpoints
 */

import { Router } from 'express';
import { ServiceController } from '@/controllers/service.controller';
import { authenticate, authorize, optionalAuth, expertOrAdmin, adminOnly } from '@/middleware/auth';
import { validateRequest, validateQuery, validateParams } from '@/middleware/validateRequest';
import { rateLimitSearch, rateLimitApi, rateLimitUser } from '@/middleware/rateLimiting';
import {
  createServiceSchema,
  updateServiceSchema,
  searchServicesSchema,
  serviceParamsSchema,
  serviceQuerySchema,
  bulkUpdateSchema
} from '@/validators/service.validators';

const router = Router();
const serviceController = new ServiceController();

// === PUBLIC SERVICE DISCOVERY ===

/**
 * @route   GET /api/v1/services
 * @desc    Get all services with filtering, sorting, and pagination
 * @access  Public
 */
router.get(
  '/',
  optionalAuth,
  rateLimitSearch,
  validateQuery(serviceQuerySchema),
  serviceController.getServices
);

/**
 * @route   GET /api/v1/services/search
 * @desc    Advanced service search with geo-location and filters
 * @access  Public
 */
router.get(
  '/search',
  optionalAuth,
  rateLimitSearch,
  validateQuery(searchServicesSchema),
  serviceController.searchServices
);

/**
 * @route   GET /api/v1/services/featured
 * @desc    Get featured services for homepage
 * @access  Public
 */
router.get(
  '/featured',
  optionalAuth,
  serviceController.getFeaturedServices
);

/**
 * @route   GET /api/v1/services/popular
 * @desc    Get popular services based on bookings and ratings
 * @access  Public
 */
router.get(
  '/popular',
  optionalAuth,
  serviceController.getPopularServices
);

/**
 * @route   GET /api/v1/services/trending
 * @desc    Get trending services
 * @access  Public
 */
router.get(
  '/trending',
  optionalAuth,
  serviceController.getTrendingServices
);

/**
 * @route   GET /api/v1/services/categories/:categoryId
 * @desc    Get services by category
 * @access  Public
 */
router.get(
  '/categories/:categoryId',
  optionalAuth,
  validateParams(serviceParamsSchema),
  serviceController.getServicesByCategory
);

/**
 * @route   GET /api/v1/services/near
 * @desc    Get services near specific location
 * @access  Public
 */
router.get(
  '/near',
  optionalAuth,
  rateLimitSearch,
  serviceController.getServicesNearLocation
);

/**
 * @route   GET /api/v1/services/:id
 * @desc    Get single service by ID with full details
 * @access  Public
 */
router.get(
  '/:id',
  optionalAuth,
  validateParams(serviceParamsSchema),
  serviceController.getServiceById
);

/**
 * @route   GET /api/v1/services/:slug/by-slug
 * @desc    Get service by slug (SEO-friendly URLs)
 * @access  Public
 */
router.get(
  '/:slug/by-slug',
  optionalAuth,
  serviceController.getServiceBySlug
);

// === SERVICE MANAGEMENT (EXPERT/ADMIN) ===

/**
 * @route   POST /api/v1/services
 * @desc    Create new service (experts and admins)
 * @access  Private (Expert/Admin)
 */
router.post(
  '/',
  authenticate,
  expertOrAdmin,
  rateLimitUser(20, 60 * 60 * 1000), // 20 services per hour
  validateRequest(createServiceSchema),
  serviceController.createService
);

/**
 * @route   PUT /api/v1/services/:id
 * @desc    Update service (owner or admin)
 * @access  Private (Owner/Admin)
 */
router.put(
  '/:id',
  authenticate,
  validateParams(serviceParamsSchema),
  validateRequest(updateServiceSchema),
  serviceController.updateService
);

/**
 * @route   PATCH /api/v1/services/:id/status
 * @desc    Update service status (owner or admin)
 * @access  Private (Owner/Admin)
 */
router.patch(
  '/:id/status',
  authenticate,
  validateParams(serviceParamsSchema),
  serviceController.updateServiceStatus
);

/**
 * @route   DELETE /api/v1/services/:id
 * @desc    Delete/deactivate service (owner or admin)
 * @access  Private (Owner/Admin)
 */
router.delete(
  '/:id',
  authenticate,
  validateParams(serviceParamsSchema),
  serviceController.deleteService
);

/**
 * @route   POST /api/v1/services/:id/duplicate
 * @desc    Duplicate service (owner or admin)
 * @access  Private (Owner/Admin)
 */
router.post(
  '/:id/duplicate',
  authenticate,
  validateParams(serviceParamsSchema),
  serviceController.duplicateService
);

// === SERVICE MEDIA MANAGEMENT ===

/**
 * @route   POST /api/v1/services/:id/images
 * @desc    Upload service images
 * @access  Private (Owner/Admin)
 */
router.post(
  '/:id/images',
  authenticate,
  validateParams(serviceParamsSchema),
  serviceController.uploadServiceImages
);

/**
 * @route   DELETE /api/v1/services/:id/images/:imageId
 * @desc    Delete service image
 * @access  Private (Owner/Admin)
 */
router.delete(
  '/:id/images/:imageId',
  authenticate,
  serviceController.deleteServiceImage
);

/**
 * @route   PUT /api/v1/services/:id/images/reorder
 * @desc    Reorder service images
 * @access  Private (Owner/Admin)
 */
router.put(
  '/:id/images/reorder',
  authenticate,
  validateParams(serviceParamsSchema),
  serviceController.reorderServiceImages
);

// === SERVICE REVIEWS & RATINGS ===

/**
 * @route   GET /api/v1/services/:id/reviews
 * @desc    Get service reviews
 * @access  Public
 */
router.get(
  '/:id/reviews',
  optionalAuth,
  validateParams(serviceParamsSchema),
  serviceController.getServiceReviews
);

/**
 * @route   GET /api/v1/services/:id/rating-summary
 * @desc    Get service rating summary and breakdown
 * @access  Public
 */
router.get(
  '/:id/rating-summary',
  optionalAuth,
  validateParams(serviceParamsSchema),
  serviceController.getServiceRatingSummary
);

// === SERVICE AVAILABILITY ===

/**
 * @route   GET /api/v1/services/:id/availability
 * @desc    Check service availability
 * @access  Public
 */
router.get(
  '/:id/availability',
  optionalAuth,
  validateParams(serviceParamsSchema),
  serviceController.checkServiceAvailability
);

/**
 * @route   GET /api/v1/services/:id/time-slots
 * @desc    Get available time slots for service
 * @access  Public
 */
router.get(
  '/:id/time-slots',
  optionalAuth,
  validateParams(serviceParamsSchema),
  serviceController.getAvailableTimeSlots
);

// === SERVICE ANALYTICS (OWNER/ADMIN) ===

/**
 * @route   GET /api/v1/services/:id/analytics
 * @desc    Get service analytics and metrics
 * @access  Private (Owner/Admin)
 */
router.get(
  '/:id/analytics',
  authenticate,
  validateParams(serviceParamsSchema),
  serviceController.getServiceAnalytics
);

/**
 * @route   GET /api/v1/services/:id/performance
 * @desc    Get service performance metrics
 * @access  Private (Owner/Admin)
 */
router.get(
  '/:id/performance',
  authenticate,
  validateParams(serviceParamsSchema),
  serviceController.getServicePerformance
);

// === SERVICE FAVORITES & WISHLIST ===

/**
 * @route   POST /api/v1/services/:id/favorite
 * @desc    Add service to favorites
 * @access  Private
 */
router.post(
  '/:id/favorite',
  authenticate,
  validateParams(serviceParamsSchema),
  serviceController.addToFavorites
);

/**
 * @route   DELETE /api/v1/services/:id/favorite
 * @desc    Remove service from favorites
 * @access  Private
 */
router.delete(
  '/:id/favorite',
  authenticate,
  validateParams(serviceParamsSchema),
  serviceController.removeFromFavorites
);

/**
 * @route   GET /api/v1/services/favorites/my
 * @desc    Get user's favorite services
 * @access  Private
 */
router.get(
  '/favorites/my',
  authenticate,
  serviceController.getMyFavorites
);

// === SERVICE REPORTS & MODERATION ===

/**
 * @route   POST /api/v1/services/:id/report
 * @desc    Report service for inappropriate content
 * @access  Private
 */
router.post(
  '/:id/report',
  authenticate,
  validateParams(serviceParamsSchema),
  serviceController.reportService
);

// === EXPERT SERVICE MANAGEMENT ===

/**
 * @route   GET /api/v1/services/my/services
 * @desc    Get expert's own services
 * @access  Private (Expert/Admin)
 */
router.get(
  '/my/services',
  authenticate,
  expertOrAdmin,
  serviceController.getMyServices
);

/**
 * @route   GET /api/v1/services/my/dashboard
 * @desc    Get expert service dashboard data
 * @access  Private (Expert/Admin)
 */
router.get(
  '/my/dashboard',
  authenticate,
  expertOrAdmin,
  serviceController.getServiceDashboard
);

// === ADMIN ENDPOINTS ===

/**
 * @route   GET /api/v1/services/admin/pending
 * @desc    Get services pending approval
 * @access  Private (Admin)
 */
router.get(
  '/admin/pending',
  authenticate,
  adminOnly,
  serviceController.getPendingServices
);

/**
 * @route   POST /api/v1/services/:id/approve
 * @desc    Approve service for publication
 * @access  Private (Admin)
 */
router.post(
  '/:id/approve',
  authenticate,
  adminOnly,
  validateParams(serviceParamsSchema),
  serviceController.approveService
);

/**
 * @route   POST /api/v1/services/:id/reject
 * @desc    Reject service publication
 * @access  Private (Admin)
 */
router.post(
  '/:id/reject',
  authenticate,
  adminOnly,
  validateParams(serviceParamsSchema),
  serviceController.rejectService
);

/**
 * @route   POST /api/v1/services/bulk/update-status
 * @desc    Bulk update service statuses
 * @access  Private (Admin)
 */
router.post(
  '/bulk/update-status',
  authenticate,
  adminOnly,
  validateRequest(bulkUpdateSchema),
  serviceController.bulkUpdateStatus
);

/**
 * @route   GET /api/v1/services/admin/stats
 * @desc    Get service statistics for admin dashboard
 * @access  Private (Admin)
 */
router.get(
  '/admin/stats',
  authenticate,
  adminOnly,
  serviceController.getServiceStats
);

/**
 * @route   POST /api/v1/services/:id/feature
 * @desc    Feature/unfeature service
 * @access  Private (Admin)
 */
router.post(
  '/:id/feature',
  authenticate,
  adminOnly,
  validateParams(serviceParamsSchema),
  serviceController.toggleFeatured
);

// === SERVICE RECOMMENDATIONS ===

/**
 * @route   GET /api/v1/services/:id/recommendations
 * @desc    Get service recommendations based on current service
 * @access  Public
 */
router.get(
  '/:id/recommendations',
  optionalAuth,
  validateParams(serviceParamsSchema),
  serviceController.getServiceRecommendations
);

/**
 * @route   GET /api/v1/services/recommendations/for-me
 * @desc    Get personalized service recommendations
 * @access  Private
 */
router.get(
  '/recommendations/for-me',
  authenticate,
  serviceController.getPersonalizedRecommendations
);

// === SERVICE PRICING & QUOTES ===

/**
 * @route   POST /api/v1/services/:id/quote
 * @desc    Request custom quote for service
 * @access  Private
 */
router.post(
  '/:id/quote',
  authenticate,
  validateParams(serviceParamsSchema),
  serviceController.requestQuote
);

/**
 * @route   POST /api/v1/services/:id/price-estimate
 * @desc    Get price estimate for service
 * @access  Public
 */
router.post(
  '/:id/price-estimate',
  optionalAuth,
  validateParams(serviceParamsSchema),
  serviceController.getPriceEstimate
);

export default router;