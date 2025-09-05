/**
 * Expert Near - Premium Service Controller
 * Comprehensive service management and discovery system
 */

import { Request, Response, NextFunction } from 'express';
import { AppDataSource } from '@/database/connection';
import { Service, ServiceStatus, ServiceType, PricingType } from '@/models/Service';
import { ServiceCategory, CategoryStatus } from '@/models/ServiceCategory';
import { User, UserRole } from '@/models/User';
import { ExpertProfile } from '@/models/ExpertProfile';
import { elasticsearchClient } from '@/config/elasticsearch';
import { cacheService } from '@/config/redis';
import { addSearchJob, addAnalyticsJob } from '@/queues';
import { logger } from '@/utils/logger';
import { AuthenticatedRequest } from '@/types/express';
import { Repository, In, Between, MoreThan, LessThan, ILike } from 'typeorm';

export class ServiceController {
  private serviceRepository: Repository<Service>;
  private categoryRepository: Repository<ServiceCategory>;
  private userRepository: Repository<User>;
  private expertRepository: Repository<ExpertProfile>;

  constructor() {
    this.serviceRepository = AppDataSource.getRepository(Service);
    this.categoryRepository = AppDataSource.getRepository(ServiceCategory);
    this.userRepository = AppDataSource.getRepository(User);
    this.expertRepository = AppDataSource.getRepository(ExpertProfile);
  }

  // === PUBLIC SERVICE DISCOVERY ===

  /**
   * Get all services with filtering, sorting, and pagination
   */
  getServices = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const {
        category_id,
        expert_id,
        status = ServiceStatus.ACTIVE,
        is_featured,
        is_popular,
        is_trending,
        sort_by = 'created_at',
        sort_order = 'desc',
        page = 1,
        limit = 20
      } = req.query;

      // Build cache key
      const cacheKey = `services:list:${JSON.stringify(req.query)}`;
      
      // Try to get from cache first
      const cached = await cacheService.get(cacheKey);
      if (cached) {
        res.status(200).json(cached);
        return;
      }

      // Build query
      const queryBuilder = this.serviceRepository
        .createQueryBuilder('service')
        .leftJoinAndSelect('service.expert', 'expert')
        .leftJoinAndSelect('expert.user', 'user')
        .leftJoinAndSelect('service.category', 'category')
        .where('service.deleted_at IS NULL');

      // Apply filters
      if (category_id) {
        queryBuilder.andWhere('service.category_id = :categoryId', { categoryId: category_id });
      }

      if (expert_id) {
        queryBuilder.andWhere('service.expert_id = :expertId', { expertId: expert_id });
      }

      if (status) {
        queryBuilder.andWhere('service.status = :status', { status });
      }

      if (is_featured !== undefined) {
        queryBuilder.andWhere('service.is_featured = :isFeatured', { isFeatured: is_featured });
      }

      if (is_popular !== undefined) {
        queryBuilder.andWhere('service.is_popular = :isPopular', { isPopular: is_popular });
      }

      if (is_trending !== undefined) {
        queryBuilder.andWhere('service.is_trending = :isTrending', { isTrending: is_trending });
      }

      // Apply sorting
      const validSortFields = ['created_at', 'updated_at', 'price', 'rating', 'popularity', 'title'];
      const sortField = validSortFields.includes(sort_by as string) ? sort_by as string : 'created_at';
      const order = sort_order === 'asc' ? 'ASC' : 'DESC';

      switch (sortField) {
        case 'price':
          queryBuilder.orderBy('service.base_price', order);
          break;
        case 'rating':
          queryBuilder.orderBy('service.average_rating', 'DESC');
          break;
        case 'popularity':
          queryBuilder.orderBy('service.total_bookings', 'DESC');
          break;
        case 'title':
          queryBuilder.orderBy('service.title', order);
          break;
        default:
          queryBuilder.orderBy(`service.${sortField}`, order);
      }

      // Apply pagination
      const skip = (Number(page) - 1) * Number(limit);
      queryBuilder.skip(skip).take(Number(limit));

      // Execute query
      const [services, total] = await queryBuilder.getManyAndCount();

      // Transform to frontend format
      const serviceCards = services.map(service => service.toFrontendCard());

      const result = {
        success: true,
        data: {
          services: serviceCards,
          pagination: {
            current_page: Number(page),
            per_page: Number(limit),
            total,
            total_pages: Math.ceil(total / Number(limit)),
            has_next_page: skip + Number(limit) < total,
            has_prev_page: Number(page) > 1
          },
          filters_applied: {
            category_id,
            expert_id,
            status,
            is_featured,
            is_popular,
            is_trending
          },
          sorting: {
            sort_by: sortField,
            sort_order: order.toLowerCase()
          }
        }
      };

      // Cache the result for 5 minutes
      await cacheService.set(cacheKey, result, 300);

      res.status(200).json(result);

    } catch (error) {
      logger.error('Get services error:', error);
      next(error);
    }
  };

  /**
   * Advanced service search with geo-location and filters
   */
  searchServices = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const {
        query,
        latitude,
        longitude,
        radius = 25,
        address,
        city,
        category_id,
        service_type,
        pricing_type,
        price_min,
        price_max,
        min_rating,
        available_date,
        available_time,
        is_bookable,
        instant_booking,
        has_guarantee,
        includes_materials,
        travel_included,
        expert_verified,
        expert_premium,
        tags,
        sort_by = 'relevance',
        page = 1,
        limit = 20
      } = req.query;

      const userId = (req as AuthenticatedRequest).user?.id;

      // Use Elasticsearch for advanced search
      const searchBody = {
        query: {
          bool: {
            must: [],
            filter: [],
            should: []
          }
        },
        sort: [],
        from: (Number(page) - 1) * Number(limit),
        size: Number(limit)
      };

      // Text search
      if (query) {
        searchBody.query.bool.must.push({
          multi_match: {
            query,
            fields: [
              'title^3',
              'description^2',
              'short_description^2',
              'included_features',
              'service_tags^2',
              'category_name^2',
              'expert_name'
            ],
            type: 'best_fields',
            fuzziness: 'AUTO',
            minimum_should_match: '75%'
          }
        });
      }

      // Location search
      if (latitude && longitude) {
        searchBody.query.bool.filter.push({
          geo_distance: {
            distance: `${radius}km`,
            location: {
              lat: Number(latitude),
              lon: Number(longitude)
            }
          }
        });
      } else if (city) {
        searchBody.query.bool.filter.push({
          term: { 'expert_city.keyword': city }
        });
      }

      // Category filter
      if (category_id) {
        searchBody.query.bool.filter.push({
          term: { category_id: Number(category_id) }
        });
      }

      // Service type filter
      if (service_type) {
        searchBody.query.bool.filter.push({
          term: { 'service_type.keyword': service_type }
        });
      }

      // Pricing type filter
      if (pricing_type) {
        searchBody.query.bool.filter.push({
          term: { 'pricing_type.keyword': pricing_type }
        });
      }

      // Price range filter
      if (price_min || price_max) {
        const priceFilter: any = { range: { effective_price: {} } };
        if (price_min) priceFilter.range.effective_price.gte = Number(price_min);
        if (price_max) priceFilter.range.effective_price.lte = Number(price_max);
        searchBody.query.bool.filter.push(priceFilter);
      }

      // Rating filter
      if (min_rating) {
        searchBody.query.bool.filter.push({
          range: { average_rating: { gte: Number(min_rating) } }
        });
      }

      // Availability filters
      if (is_bookable) {
        searchBody.query.bool.filter.push({
          term: { is_bookable: true }
        });
      }

      if (instant_booking) {
        searchBody.query.bool.filter.push({
          term: { auto_accept_booking: true }
        });
      }

      // Feature filters
      if (has_guarantee) {
        searchBody.query.bool.filter.push({
          exists: { field: 'warranty_period_days' }
        });
      }

      if (travel_included) {
        searchBody.query.bool.filter.push({
          term: { travel_included: true }
        });
      }

      // Expert filters
      if (expert_verified) {
        searchBody.query.bool.filter.push({
          term: { expert_verified: true }
        });
      }

      if (expert_premium) {
        searchBody.query.bool.filter.push({
          term: { expert_premium: true }
        });
      }

      // Tags filter
      if (tags && Array.isArray(tags)) {
        searchBody.query.bool.filter.push({
          terms: { 'service_tags.keyword': tags }
        });
      }

      // Status filter (always active for public search)
      searchBody.query.bool.filter.push({
        term: { 'status.keyword': ServiceStatus.ACTIVE }
      });

      // Sorting
      switch (sort_by) {
        case 'price_asc':
          searchBody.sort.push({ effective_price: { order: 'asc' } });
          break;
        case 'price_desc':
          searchBody.sort.push({ effective_price: { order: 'desc' } });
          break;
        case 'rating':
          searchBody.sort.push({ average_rating: { order: 'desc' } });
          break;
        case 'popularity':
          searchBody.sort.push({ total_bookings: { order: 'desc' } });
          break;
        case 'newest':
          searchBody.sort.push({ created_at: { order: 'desc' } });
          break;
        case 'distance':
          if (latitude && longitude) {
            searchBody.sort.push({
              _geo_distance: {
                location: { lat: Number(latitude), lon: Number(longitude) },
                order: 'asc',
                unit: 'km'
              }
            });
          }
          break;
        case 'completion_rate':
          searchBody.sort.push({ completion_rate: { order: 'desc' } });
          break;
        case 'response_time':
          searchBody.sort.push({ expert_response_time: { order: 'asc' } });
          break;
        default:
          // Relevance score (default)
          searchBody.sort.push('_score');
      }

      // Add default sort for consistent results
      searchBody.sort.push({ created_at: { order: 'desc' } });

      // Execute Elasticsearch search
      const searchResult = await elasticsearchClient.search({
        index: 'services',
        body: searchBody
      });

      // Get service IDs from search results
      const serviceIds = searchResult.body.hits.hits.map((hit: any) => hit._source.id);

      // Fetch full service data from database
      let services: Service[] = [];
      if (serviceIds.length > 0) {
        services = await this.serviceRepository
          .createQueryBuilder('service')
          .leftJoinAndSelect('service.expert', 'expert')
          .leftJoinAndSelect('expert.user', 'user')
          .leftJoinAndSelect('service.category', 'category')
          .where('service.id IN (:...ids)', { ids: serviceIds })
          .getMany();

        // Maintain order from Elasticsearch results
        services = serviceIds.map((id: number) => 
          services.find(service => service.id === id)
        ).filter(Boolean);
      }

      // Transform to frontend format
      const serviceCards = services.map(service => service.toFrontendCard());

      // Track search event
      if (userId) {
        await addAnalyticsJob({
          event: 'service_search',
          userId,
          properties: {
            query,
            has_location: !!(latitude && longitude),
            filters_count: Object.keys(req.query).length - 3, // Exclude page, limit, sort_by
            results_count: searchResult.body.hits.total.value,
            sort_by
          },
          timestamp: new Date()
        });
      }

      const result = {
        success: true,
        data: {
          services: serviceCards,
          search_meta: {
            query,
            total_results: searchResult.body.hits.total.value,
            search_time_ms: searchResult.body.took,
            max_score: searchResult.body.hits.max_score
          },
          pagination: {
            current_page: Number(page),
            per_page: Number(limit),
            total: searchResult.body.hits.total.value,
            total_pages: Math.ceil(searchResult.body.hits.total.value / Number(limit)),
            has_next_page: (Number(page) - 1) * Number(limit) + Number(limit) < searchResult.body.hits.total.value,
            has_prev_page: Number(page) > 1
          },
          filters: {
            location: latitude && longitude ? { latitude, longitude, radius } : null,
            category_id,
            service_type,
            pricing_type,
            price_range: price_min || price_max ? { min: price_min, max: price_max } : null,
            min_rating,
            features: {
              is_bookable,
              instant_booking,
              has_guarantee,
              includes_materials,
              travel_included
            },
            expert_filters: {
              expert_verified,
              expert_premium
            },
            tags
          },
          sort_by
        }
      };

      res.status(200).json(result);

    } catch (error) {
      logger.error('Search services error:', error);
      next(error);
    }
  };

  /**
   * Get featured services for homepage
   */
  getFeaturedServices = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const cacheKey = 'services:featured';
      
      // Try cache first
      const cached = await cacheService.get(cacheKey);
      if (cached) {
        res.status(200).json(cached);
        return;
      }

      const services = await this.serviceRepository
        .createQueryBuilder('service')
        .leftJoinAndSelect('service.expert', 'expert')
        .leftJoinAndSelect('expert.user', 'user')
        .leftJoinAndSelect('service.category', 'category')
        .where('service.is_featured = :featured', { featured: true })
        .andWhere('service.status = :status', { status: ServiceStatus.ACTIVE })
        .andWhere('service.deleted_at IS NULL')
        .orderBy('service.featured_priority', 'DESC')
        .addOrderBy('service.average_rating', 'DESC')
        .limit(12) // Limit to 12 featured services
        .getMany();

      const serviceCards = services.map(service => service.toFrontendCard());

      const result = {
        success: true,
        data: {
          services: serviceCards,
          count: services.length
        }
      };

      // Cache for 10 minutes
      await cacheService.set(cacheKey, result, 600);

      res.status(200).json(result);

    } catch (error) {
      logger.error('Get featured services error:', error);
      next(error);
    }
  };

  /**
   * Get popular services based on bookings and ratings
   */
  getPopularServices = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { limit = 20 } = req.query;
      const cacheKey = `services:popular:${limit}`;
      
      const cached = await cacheService.get(cacheKey);
      if (cached) {
        res.status(200).json(cached);
        return;
      }

      const services = await this.serviceRepository
        .createQueryBuilder('service')
        .leftJoinAndSelect('service.expert', 'expert')
        .leftJoinAndSelect('expert.user', 'user')
        .leftJoinAndSelect('service.category', 'category')
        .where('service.status = :status', { status: ServiceStatus.ACTIVE })
        .andWhere('service.deleted_at IS NULL')
        .andWhere('service.total_bookings > :minBookings', { minBookings: 5 })
        .orderBy('(service.total_bookings * 0.6 + service.average_rating * service.total_reviews * 0.4)', 'DESC')
        .limit(Number(limit))
        .getMany();

      const serviceCards = services.map(service => service.toFrontendCard());

      const result = {
        success: true,
        data: {
          services: serviceCards,
          count: services.length
        }
      };

      // Cache for 15 minutes
      await cacheService.set(cacheKey, result, 900);

      res.status(200).json(result);

    } catch (error) {
      logger.error('Get popular services error:', error);
      next(error);
    }
  };

  /**
   * Get trending services
   */
  getTrendingServices = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { limit = 20 } = req.query;
      const cacheKey = `services:trending:${limit}`;
      
      const cached = await cacheService.get(cacheKey);
      if (cached) {
        res.status(200).json(cached);
        return;
      }

      // Get services that have been booked frequently in the last 30 days
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const services = await this.serviceRepository
        .createQueryBuilder('service')
        .leftJoinAndSelect('service.expert', 'expert')
        .leftJoinAndSelect('expert.user', 'user')
        .leftJoinAndSelect('service.category', 'category')
        .leftJoin('service.bookings', 'booking')
        .where('service.status = :status', { status: ServiceStatus.ACTIVE })
        .andWhere('service.deleted_at IS NULL')
        .andWhere('booking.created_at > :since', { since: thirtyDaysAgo })
        .groupBy('service.id')
        .addGroupBy('expert.id')
        .addGroupBy('user.id')
        .addGroupBy('category.id')
        .orderBy('COUNT(booking.id)', 'DESC')
        .addOrderBy('service.view_count', 'DESC')
        .limit(Number(limit))
        .getMany();

      const serviceCards = services.map(service => service.toFrontendCard());

      const result = {
        success: true,
        data: {
          services: serviceCards,
          count: services.length
        }
      };

      // Cache for 20 minutes
      await cacheService.set(cacheKey, result, 1200);

      res.status(200).json(result);

    } catch (error) {
      logger.error('Get trending services error:', error);
      next(error);
    }
  };

  // Placeholder methods for other endpoints - will be implemented in subsequent parts
  getServicesByCategory = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const categoryId = parseInt(req.params.categoryId);
      const {
        sort_by = 'popularity',
        sort_order = 'desc',
        page = 1,
        limit = 20,
        min_rating,
        max_price,
        min_price,
        service_type,
        pricing_type
      } = req.query;

      if (!categoryId) {
        res.status(400).json({
          success: false,
          message: 'Category ID is required',
          code: 'MISSING_CATEGORY_ID'
        });
        return;
      }

      // Check if category exists
      const category = await this.categoryRepository.findOne({
        where: { id: categoryId, status: CategoryStatus.ACTIVE }
      });

      if (!category) {
        res.status(404).json({
          success: false,
          message: 'Category not found',
          code: 'CATEGORY_NOT_FOUND'
        });
        return;
      }

      // Build cache key
      const cacheKey = `services:category:${categoryId}:${JSON.stringify(req.query)}`;
      
      // Try to get from cache first
      const cached = await cacheService.get(cacheKey);
      if (cached) {
        res.status(200).json(cached);
        return;
      }

      // Build query
      const queryBuilder = this.serviceRepository
        .createQueryBuilder('service')
        .leftJoinAndSelect('service.expert', 'expert')
        .leftJoinAndSelect('expert.user', 'user')
        .leftJoinAndSelect('service.category', 'category')
        .where('service.category_id = :categoryId', { categoryId })
        .andWhere('service.status = :status', { status: ServiceStatus.ACTIVE })
        .andWhere('service.deleted_at IS NULL');

      // Apply filters
      if (min_rating) {
        queryBuilder.andWhere('service.average_rating >= :minRating', { minRating: min_rating });
      }

      if (min_price) {
        queryBuilder.andWhere('(service.base_price >= :minPrice OR service.hourly_rate >= :minPrice)', { minPrice });
      }

      if (max_price) {
        queryBuilder.andWhere('(service.base_price <= :maxPrice OR service.hourly_rate <= :maxPrice)', { maxPrice });
      }

      if (service_type) {
        queryBuilder.andWhere('service.service_type = :serviceType', { serviceType: service_type });
      }

      if (pricing_type) {
        queryBuilder.andWhere('service.pricing_type = :pricingType', { pricingType: pricing_type });
      }

      // Apply sorting
      const validSortFields = ['created_at', 'updated_at', 'base_price', 'hourly_rate', 'average_rating', 'total_bookings', 'title'];
      const sortField = validSortFields.includes(sort_by as string) ? sort_by as string : 'total_bookings';
      const order = sort_order === 'asc' ? 'ASC' : 'DESC';

      switch (sortField) {
        case 'base_price':
        case 'hourly_rate':
          queryBuilder.orderBy(`service.${sortField}`, order);
          break;
        case 'average_rating':
          queryBuilder.orderBy('service.average_rating', 'DESC');
          break;
        case 'total_bookings':
          queryBuilder.orderBy('service.total_bookings', 'DESC');
          break;
        case 'title':
          queryBuilder.orderBy('service.title', order);
          break;
        default:
          queryBuilder.orderBy(`service.${sortField}`, order);
      }

      // Apply pagination
      const skip = (Number(page) - 1) * Number(limit);
      queryBuilder.skip(skip).take(Number(limit));

      // Execute query
      const [services, total] = await queryBuilder.getManyAndCount();

      // Transform to frontend format
      const serviceCards = services.map(service => service.toFrontendCard());

      const result = {
        success: true,
        data: {
          category: category.toFrontendFormat(),
          services: serviceCards,
          pagination: {
            current_page: Number(page),
            per_page: Number(limit),
            total,
            total_pages: Math.ceil(total / Number(limit)),
            has_next_page: skip + Number(limit) < total,
            has_prev_page: Number(page) > 1
          },
          filters_applied: {
            min_rating,
            max_price,
            min_price,
            service_type,
            pricing_type
          },
          sorting: {
            sort_by: sortField,
            sort_order: order.toLowerCase()
          }
        }
      };

      // Cache the result for 5 minutes
      await cacheService.set(cacheKey, result, 300);

      res.status(200).json(result);

    } catch (error) {
      logger.error('Get services by category error:', error);
      next(error);
    }
  };

  getServicesNearLocation = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    res.status(501).json({ success: false, message: 'Get services near location not implemented yet' });
  };

  getServiceById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const serviceId = parseInt(req.params.id);
      const userId = (req as AuthenticatedRequest).user?.id;

      if (!serviceId) {
        res.status(400).json({
          success: false,
          message: 'Invalid service ID',
          code: 'INVALID_SERVICE_ID'
        });
        return;
      }

      // Build cache key
      const cacheKey = `service:${serviceId}:details${userId ? `:user:${userId}` : ''}`;
      
      // Try to get from cache first
      const cached = await cacheService.get(cacheKey);
      if (cached) {
        res.status(200).json(cached);
        return;
      }

      // Get service with relations
      const service = await this.serviceRepository
        .createQueryBuilder('service')
        .leftJoinAndSelect('service.expert', 'expert')
        .leftJoinAndSelect('expert.user', 'user')
        .leftJoinAndSelect('service.category', 'category')
        .leftJoinAndSelect('service.reviews', 'reviews')
        .leftJoinAndSelect('reviews.customer', 'customer')
        .where('service.id = :serviceId', { serviceId })
        .andWhere('service.status = :status', { status: ServiceStatus.ACTIVE })
        .andWhere('service.deleted_at IS NULL')
        .getOne();

      if (!service) {
        res.status(404).json({
          success: false,
          message: 'Service not found or not available',
          code: 'SERVICE_NOT_FOUND'
        });
        return;
      }

      // Increment view count (fire and forget)
      this.serviceRepository
        .update(serviceId, { 
          view_count: () => 'view_count + 1'
        })
        .catch(error => logger.error('Failed to update view count:', error));

      // Track view event if user is authenticated
      if (userId) {
        addAnalyticsJob({
          event: 'service_viewed',
          userId,
          properties: {
            service_id: serviceId,
            service_title: service.title,
            service_category: service.category?.name,
            expert_id: service.expert_id,
            price: service.base_price || service.hourly_rate,
            pricing_type: service.pricing_type
          },
          timestamp: new Date()
        }).catch(error => logger.error('Failed to track view event:', error));
      }

      const result = {
        success: true,
        data: {
          service: service.toFrontendDetail(),
          related_services: [] // Will be populated by recommendations endpoint
        }
      };

      // Cache for 5 minutes
      await cacheService.set(cacheKey, result, 300);

      res.status(200).json(result);

    } catch (error) {
      logger.error('Get service by ID error:', error);
      next(error);
    }
  };

  getServiceBySlug = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const slug = req.params.slug;
      const userId = (req as AuthenticatedRequest).user?.id;

      if (!slug) {
        res.status(400).json({
          success: false,
          message: 'Service slug is required',
          code: 'MISSING_SLUG'
        });
        return;
      }

      // Build cache key
      const cacheKey = `service:slug:${slug}:details${userId ? `:user:${userId}` : ''}`;
      
      // Try to get from cache first
      const cached = await cacheService.get(cacheKey);
      if (cached) {
        res.status(200).json(cached);
        return;
      }

      // Get service by slug with relations
      const service = await this.serviceRepository
        .createQueryBuilder('service')
        .leftJoinAndSelect('service.expert', 'expert')
        .leftJoinAndSelect('expert.user', 'user')
        .leftJoinAndSelect('service.category', 'category')
        .leftJoinAndSelect('service.reviews', 'reviews')
        .leftJoinAndSelect('reviews.customer', 'customer')
        .where('service.slug = :slug', { slug })
        .andWhere('service.status = :status', { status: ServiceStatus.ACTIVE })
        .andWhere('service.deleted_at IS NULL')
        .getOne();

      if (!service) {
        res.status(404).json({
          success: false,
          message: 'Service not found or not available',
          code: 'SERVICE_NOT_FOUND'
        });
        return;
      }

      // Increment view count (fire and forget)
      this.serviceRepository
        .update(service.id, { 
          view_count: () => 'view_count + 1'
        })
        .catch(error => logger.error('Failed to update view count:', error));

      // Track view event if user is authenticated
      if (userId) {
        addAnalyticsJob({
          event: 'service_viewed',
          userId,
          properties: {
            service_id: service.id,
            service_slug: slug,
            service_title: service.title,
            service_category: service.category?.name,
            expert_id: service.expert_id,
            price: service.base_price || service.hourly_rate,
            pricing_type: service.pricing_type,
            accessed_by: 'slug'
          },
          timestamp: new Date()
        }).catch(error => logger.error('Failed to track view event:', error));
      }

      const result = {
        success: true,
        data: {
          service: service.toFrontendDetail(),
          related_services: [] // Will be populated by recommendations endpoint
        }
      };

      // Cache for 10 minutes (SEO pages can be cached longer)
      await cacheService.set(cacheKey, result, 600);

      res.status(200).json(result);

    } catch (error) {
      logger.error('Get service by slug error:', error);
      next(error);
    }
  };

  createService = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.user!.id;
      
      // Check if user is expert or admin
      const user = await this.userRepository.findOne({
        where: { id: userId },
        relations: ['expertProfile']
      });

      if (!user || (user.role !== UserRole.EXPERT && user.role !== UserRole.ADMIN)) {
        res.status(403).json({
          success: false,
          message: 'Only experts and admins can create services',
          code: 'INSUFFICIENT_PRIVILEGES'
        });
        return;
      }

      // Get expert profile
      let expertProfile = user.expertProfile;
      if (!expertProfile) {
        expertProfile = await this.expertRepository.findOne({
          where: { user_id: userId }
        });
      }

      if (!expertProfile) {
        res.status(400).json({
          success: false,
          message: 'Expert profile required to create services',
          code: 'EXPERT_PROFILE_REQUIRED'
        });
        return;
      }

      // Validate category exists
      const category = await this.categoryRepository.findOne({
        where: { id: req.body.category_id }
      });

      if (!category) {
        res.status(400).json({
          success: false,
          message: 'Invalid service category',
          code: 'INVALID_CATEGORY'
        });
        return;
      }

      // Create service
      const service = new Service();
      
      // Basic information
      service.expert_id = expertProfile.id;
      service.category_id = req.body.category_id;
      service.title = req.body.title;
      service.description = req.body.description;
      service.short_description = req.body.short_description;
      
      // Service type and location
      service.service_type = req.body.service_type;
      service.location_address = req.body.location_address;
      service.location_city = req.body.location_city;
      service.location_state = req.body.location_state;
      service.location_country = req.body.location_country;
      service.location_postal_code = req.body.location_postal_code;
      service.location_latitude = req.body.location_latitude;
      service.location_longitude = req.body.location_longitude;
      service.service_radius = req.body.service_radius || 25;
      
      // Pricing
      service.pricing_type = req.body.pricing_type;
      service.base_price = req.body.base_price || 0;
      service.hourly_rate = req.body.hourly_rate;
      service.minimum_charge = req.body.minimum_charge;
      service.maximum_price = req.body.maximum_price;
      
      // Duration and scheduling
      service.duration_value = req.body.duration_value;
      service.duration_unit = req.body.duration_unit;
      service.is_bookable = req.body.is_bookable !== false;
      service.instant_booking = req.body.instant_booking || false;
      service.advance_booking_days = req.body.advance_booking_days || 7;
      
      // Features
      service.has_guarantee = req.body.has_guarantee || false;
      service.includes_materials = req.body.includes_materials || false;
      service.travel_included = req.body.travel_included || false;
      service.requires_consultation = req.body.requires_consultation || false;
      
      // Additional data
      service.service_tags = req.body.tags || [];
      service.required_materials = req.body.requirements || [];
      service.included_materials = req.body.deliverables || [];
      service.terms_conditions = req.body.terms_conditions;
      service.cancellation_policy = req.body.cancellation_policy;
      
      // Set status based on user role
      service.status = user.role === UserRole.ADMIN ? 
        ServiceStatus.ACTIVE : ServiceStatus.PENDING_APPROVAL;
      
      // Save service
      const savedService = await this.serviceRepository.save(service);
      
      // Get full service data for response
      const fullService = await this.serviceRepository.findOne({
        where: { id: savedService.id },
        relations: ['expert', 'expert.user', 'category']
      });
      
      // Index in Elasticsearch
      try {
        await elasticsearchClient.index({
          index: 'services',
          id: fullService!.id.toString(),
          body: {
            title: fullService!.title,
            description: fullService!.description,
            category: fullService!.category.name,
            expert_name: `${fullService!.expert.user.first_name} ${fullService!.expert.user.last_name}`,
            location: {
              lat: fullService!.location_latitude,
              lon: fullService!.location_longitude
            },
            city: fullService!.location_city,
            price: fullService!.base_price,
            rating: fullService!.average_rating,
            tags: fullService!.service_tags,
            service_type: fullService!.service_type,
            pricing_type: fullService!.pricing_type,
            status: fullService!.status,
            created_at: fullService!.created_at
          }
        });
      } catch (esError) {
        logger.error('Elasticsearch indexing error:', esError);
        // Continue - don't fail the request
      }
      
      // Clear related caches
      await cacheService.delete('services:*');
      
      // Track event
      await addAnalyticsJob({
        event: 'service_created',
        userId,
        properties: {
          service_id: fullService!.id,
          category_id: fullService!.category_id,
          service_type: fullService!.service_type,
          pricing_type: fullService!.pricing_type,
          base_price: fullService!.base_price
        },
        timestamp: new Date()
      });
      
      res.status(201).json({
        success: true,
        message: user.role === UserRole.ADMIN ? 
          'Service created and activated successfully' : 
          'Service created and submitted for approval',
        data: {
          service: fullService!.toFrontendDetail()
        }
      });
      
    } catch (error) {
      logger.error('Create service error:', error);
      next(error);
    }
  };

  updateService = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.user!.id;
      const serviceId = parseInt(req.params.id);
      
      if (!serviceId) {
        res.status(400).json({
          success: false,
          message: 'Service ID is required',
          code: 'INVALID_SERVICE_ID'
        });
        return;
      }
      
      // Get service with relations
      const service = await this.serviceRepository.findOne({
        where: { id: serviceId, deleted_at: null },
        relations: ['expert', 'expert.user', 'category']
      });
      
      if (!service) {
        res.status(404).json({
          success: false,
          message: 'Service not found',
          code: 'SERVICE_NOT_FOUND'
        });
        return;
      }
      
      // Check permissions (owner or admin)
      const user = await this.userRepository.findOne({
        where: { id: userId }
      });
      
      if (!user) {
        res.status(401).json({
          success: false,
          message: 'User not found',
          code: 'USER_NOT_FOUND'
        });
        return;
      }
      
      const isOwner = service.expert.user.id === userId;
      const isAdmin = user.role === UserRole.ADMIN;
      
      if (!isOwner && !isAdmin) {
        res.status(403).json({
          success: false,
          message: 'You can only update your own services',
          code: 'INSUFFICIENT_PRIVILEGES'
        });
        return;
      }
      
      // Validate category if provided
      if (req.body.category_id && req.body.category_id !== service.category_id) {
        const category = await this.categoryRepository.findOne({
          where: { id: req.body.category_id }
        });
        
        if (!category) {
          res.status(400).json({
            success: false,
            message: 'Invalid service category',
            code: 'INVALID_CATEGORY'
          });
          return;
        }
      }
      
      // Store original data for comparison
      const originalData = { ...service };
      
      // Update fields if provided
      if (req.body.title !== undefined) service.title = req.body.title;
      if (req.body.description !== undefined) service.description = req.body.description;
      if (req.body.short_description !== undefined) service.short_description = req.body.short_description;
      if (req.body.category_id !== undefined) service.category_id = req.body.category_id;
      
      // Service type and location
      if (req.body.service_type !== undefined) service.service_type = req.body.service_type;
      if (req.body.location_address !== undefined) service.location_address = req.body.location_address;
      if (req.body.location_city !== undefined) service.location_city = req.body.location_city;
      if (req.body.location_state !== undefined) service.location_state = req.body.location_state;
      if (req.body.location_country !== undefined) service.location_country = req.body.location_country;
      if (req.body.location_postal_code !== undefined) service.location_postal_code = req.body.location_postal_code;
      if (req.body.location_latitude !== undefined) service.location_latitude = req.body.location_latitude;
      if (req.body.location_longitude !== undefined) service.location_longitude = req.body.location_longitude;
      if (req.body.service_radius !== undefined) service.service_radius = req.body.service_radius;
      
      // Pricing
      if (req.body.pricing_type !== undefined) service.pricing_type = req.body.pricing_type;
      if (req.body.base_price !== undefined) service.base_price = req.body.base_price;
      if (req.body.hourly_rate !== undefined) service.hourly_rate = req.body.hourly_rate;
      if (req.body.minimum_charge !== undefined) service.minimum_charge = req.body.minimum_charge;
      if (req.body.maximum_price !== undefined) service.maximum_price = req.body.maximum_price;
      
      // Duration and scheduling
      if (req.body.duration_value !== undefined) service.duration_value = req.body.duration_value;
      if (req.body.duration_unit !== undefined) service.duration_unit = req.body.duration_unit;
      if (req.body.is_bookable !== undefined) service.is_bookable = req.body.is_bookable;
      if (req.body.instant_booking !== undefined) service.instant_booking = req.body.instant_booking;
      if (req.body.advance_booking_days !== undefined) service.advance_booking_days = req.body.advance_booking_days;
      
      // Features
      if (req.body.has_guarantee !== undefined) service.has_guarantee = req.body.has_guarantee;
      if (req.body.includes_materials !== undefined) service.includes_materials = req.body.includes_materials;
      if (req.body.travel_included !== undefined) service.travel_included = req.body.travel_included;
      if (req.body.requires_consultation !== undefined) service.requires_consultation = req.body.requires_consultation;
      
      // Additional data
      if (req.body.tags !== undefined) service.service_tags = req.body.tags;
      if (req.body.requirements !== undefined) service.required_materials = req.body.requirements;
      if (req.body.deliverables !== undefined) service.included_materials = req.body.deliverables;
      if (req.body.terms_conditions !== undefined) service.terms_conditions = req.body.terms_conditions;
      if (req.body.cancellation_policy !== undefined) service.cancellation_policy = req.body.cancellation_policy;
      
      // Status can only be updated by admin or needs re-approval if major changes
      const majorChangeFields = ['title', 'description', 'category_id', 'pricing_type', 'base_price'];
      const hasMajorChanges = majorChangeFields.some(field => 
        req.body[field] !== undefined && req.body[field] !== originalData[field as keyof Service]
      );
      
      if (hasMajorChanges && !isAdmin && service.status === ServiceStatus.ACTIVE) {
        service.status = ServiceStatus.PENDING_APPROVAL;
      }
      
      // Update timestamp
      service.updated_at = new Date();
      
      // Save changes
      const updatedService = await this.serviceRepository.save(service);
      
      // Get full updated data
      const fullService = await this.serviceRepository.findOne({
        where: { id: serviceId },
        relations: ['expert', 'expert.user', 'category']
      });
      
      // Update Elasticsearch index
      try {
        await elasticsearchClient.update({
          index: 'services',
          id: serviceId.toString(),
          body: {
            doc: {
              title: fullService!.title,
              description: fullService!.description,
              category: fullService!.category.name,
              location: {
                lat: fullService!.location_latitude,
                lon: fullService!.location_longitude
              },
              city: fullService!.location_city,
              price: fullService!.base_price,
              tags: fullService!.service_tags,
              service_type: fullService!.service_type,
              pricing_type: fullService!.pricing_type,
              status: fullService!.status,
              updated_at: fullService!.updated_at
            }
          }
        });
      } catch (esError) {
        logger.error('Elasticsearch update error:', esError);
        // Continue - don't fail the request
      }
      
      // Clear related caches
      await cacheService.delete('services:*');
      await cacheService.delete(`service:${serviceId}:*`);
      
      // Track event
      await addAnalyticsJob({
        event: 'service_updated',
        userId,
        properties: {
          service_id: serviceId,
          has_major_changes: hasMajorChanges,
          status_changed: service.status !== originalData.status,
          new_status: service.status,
          updated_fields: Object.keys(req.body)
        },
        timestamp: new Date()
      });
      
      const message = hasMajorChanges && !isAdmin && service.status === ServiceStatus.PENDING_APPROVAL ?
        'Service updated successfully. Major changes require re-approval.' :
        'Service updated successfully';
      
      res.status(200).json({
        success: true,
        message,
        data: {
          service: fullService!.toFrontendDetail()
        }
      });
      
    } catch (error) {
      logger.error('Update service error:', error);
      next(error);
    }
  };

  updateServiceStatus = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.user!.id;
      const serviceId = parseInt(req.params.id);
      const { status, reason } = req.body;
      
      if (!serviceId || !status) {
        res.status(400).json({
          success: false,
          message: 'Service ID and status are required',
          code: 'MISSING_REQUIRED_FIELDS'
        });
        return;
      }
      
      // Validate status
      if (!Object.values(ServiceStatus).includes(status)) {
        res.status(400).json({
          success: false,
          message: 'Invalid service status',
          code: 'INVALID_STATUS',
          details: {
            valid_statuses: Object.values(ServiceStatus)
          }
        });
        return;
      }
      
      // Get service with relations
      const service = await this.serviceRepository.findOne({
        where: { id: serviceId, deleted_at: null },
        relations: ['expert', 'expert.user']
      });
      
      if (!service) {
        res.status(404).json({
          success: false,
          message: 'Service not found',
          code: 'SERVICE_NOT_FOUND'
        });
        return;
      }
      
      // Check permissions
      const user = await this.userRepository.findOne({
        where: { id: userId }
      });
      
      if (!user) {
        res.status(401).json({
          success: false,
          message: 'User not found',
          code: 'USER_NOT_FOUND'
        });
        return;
      }
      
      const isOwner = service.expert.user.id === userId;
      const isAdmin = user.role === UserRole.ADMIN;
      
      // Define allowed status changes by role
      const ownerAllowedStatuses = [ServiceStatus.ACTIVE, ServiceStatus.INACTIVE];
      const adminAllowedStatuses = Object.values(ServiceStatus);
      
      // Check if user can change to this status
      if (isAdmin) {
        // Admin can change to any status
        if (!adminAllowedStatuses.includes(status)) {
          res.status(400).json({
            success: false,
            message: 'Invalid status change',
            code: 'INVALID_STATUS_CHANGE'
          });
          return;
        }
      } else if (isOwner) {
        // Owner can only activate/deactivate their own services
        if (!ownerAllowedStatuses.includes(status)) {
          res.status(403).json({
            success: false,
            message: 'You can only activate or deactivate your services',
            code: 'INSUFFICIENT_PRIVILEGES',
            details: {
              allowed_statuses: ownerAllowedStatuses
            }
          });
          return;
        }
      } else {
        res.status(403).json({
          success: false,
          message: 'You can only update your own services',
          code: 'INSUFFICIENT_PRIVILEGES'
        });
        return;
      }
      
      // Store original status for tracking
      const originalStatus = service.status;
      
      // Update status
      service.status = status;
      service.updated_at = new Date();
      
      // Add status change reason if provided
      if (reason) {
        service.status_change_reason = reason;
        service.status_changed_at = new Date();
        service.status_changed_by = userId;
      }
      
      // Save changes
      await this.serviceRepository.save(service);
      
      // Update Elasticsearch index
      try {
        await elasticsearchClient.update({
          index: 'services',
          id: serviceId.toString(),
          body: {
            doc: {
              status: status,
              updated_at: new Date()
            }
          }
        });
      } catch (esError) {
        logger.error('Elasticsearch status update error:', esError);
        // Continue - don't fail the request
      }
      
      // Clear related caches
      await cacheService.delete('services:*');
      await cacheService.delete(`service:${serviceId}:*`);
      
      // Track event
      await addAnalyticsJob({
        event: 'service_status_updated',
        userId,
        properties: {
          service_id: serviceId,
          original_status: originalStatus,
          new_status: status,
          changed_by_admin: isAdmin,
          reason: reason || null
        },
        timestamp: new Date()
      });
      
      // Send notification to service owner if changed by admin
      if (isAdmin && !isOwner) {
        // TODO: Implement notification system
        logger.info(`Admin ${userId} changed service ${serviceId} status from ${originalStatus} to ${status}`);
      }
      
      res.status(200).json({
        success: true,
        message: `Service status updated to ${status}`,
        data: {
          service_id: serviceId,
          previous_status: originalStatus,
          current_status: status,
          updated_at: service.updated_at,
          reason: reason || null
        }
      });
      
    } catch (error) {
      logger.error('Update service status error:', error);
      next(error);
    }
  };

  deleteService = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.user!.id;
      const serviceId = parseInt(req.params.id);
      
      if (!serviceId) {
        res.status(400).json({
          success: false,
          message: 'Service ID is required',
          code: 'INVALID_SERVICE_ID'
        });
        return;
      }
      
      // Get service with relations
      const service = await this.serviceRepository.findOne({
        where: { id: serviceId, deleted_at: null },
        relations: ['expert', 'expert.user', 'bookings']
      });
      
      if (!service) {
        res.status(404).json({
          success: false,
          message: 'Service not found',
          code: 'SERVICE_NOT_FOUND'
        });
        return;
      }
      
      // Check permissions
      const user = await this.userRepository.findOne({
        where: { id: userId }
      });
      
      if (!user) {
        res.status(401).json({
          success: false,
          message: 'User not found',
          code: 'USER_NOT_FOUND'
        });
        return;
      }
      
      const isOwner = service.expert.user.id === userId;
      const isAdmin = user.role === UserRole.ADMIN;
      
      if (!isOwner && !isAdmin) {
        res.status(403).json({
          success: false,
          message: 'You can only delete your own services',
          code: 'INSUFFICIENT_PRIVILEGES'
        });
        return;
      }
      
      // Check for active bookings
      const activeBookings = service.bookings?.filter(booking => 
        ['pending', 'confirmed', 'in_progress'].includes(booking.status)
      ) || [];
      
      if (activeBookings.length > 0) {
        res.status(400).json({
          success: false,
          message: 'Cannot delete service with active bookings',
          code: 'ACTIVE_BOOKINGS_EXIST',
          details: {
            active_bookings_count: activeBookings.length,
            suggestion: 'Complete or cancel active bookings before deleting'
          }
        });
        return;
      }
      
      // Soft delete the service
      service.deleted_at = new Date();
      service.status = ServiceStatus.INACTIVE;
      service.updated_at = new Date();
      
      await this.serviceRepository.save(service);
      
      // Remove from Elasticsearch index
      try {
        await elasticsearchClient.delete({
          index: 'services',
          id: serviceId.toString()
        });
      } catch (esError) {
        logger.error('Elasticsearch delete error:', esError);
        // Continue - don't fail the request
      }
      
      // Clear related caches
      await cacheService.delete('services:*');
      await cacheService.delete(`service:${serviceId}:*`);
      
      // Track event
      await addAnalyticsJob({
        event: 'service_deleted',
        userId,
        properties: {
          service_id: serviceId,
          deleted_by_admin: isAdmin && !isOwner,
          service_title: service.title,
          service_category: service.category_id,
          total_bookings: service.total_bookings || 0,
          average_rating: service.average_rating
        },
        timestamp: new Date()
      });
      
      res.status(200).json({
        success: true,
        message: 'Service deleted successfully',
        data: {
          service_id: serviceId,
          deleted_at: service.deleted_at
        }
      });
      
    } catch (error) {
      logger.error('Delete service error:', error);
      next(error);
    }
  };

  duplicateService = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.user!.id;
      const serviceId = parseInt(req.params.id);
      
      if (!serviceId) {
        res.status(400).json({
          success: false,
          message: 'Service ID is required',
          code: 'INVALID_SERVICE_ID'
        });
        return;
      }
      
      // Get service to duplicate
      const originalService = await this.serviceRepository.findOne({
        where: { id: serviceId, deleted_at: null },
        relations: ['expert', 'expert.user', 'category']
      });
      
      if (!originalService) {
        res.status(404).json({
          success: false,
          message: 'Service not found',
          code: 'SERVICE_NOT_FOUND'
        });
        return;
      }
      
      // Check permissions
      const user = await this.userRepository.findOne({
        where: { id: userId }
      });
      
      if (!user) {
        res.status(401).json({
          success: false,
          message: 'User not found',
          code: 'USER_NOT_FOUND'
        });
        return;
      }
      
      const isOwner = originalService.expert.user.id === userId;
      const isAdmin = user.role === UserRole.ADMIN;
      
      if (!isOwner && !isAdmin) {
        res.status(403).json({
          success: false,
          message: 'You can only duplicate your own services',
          code: 'INSUFFICIENT_PRIVILEGES'
        });
        return;
      }
      
      // Create new service from original
      const duplicatedService = new Service();
      
      // Copy all fields except ID, timestamps, and metrics
      duplicatedService.expert_id = originalService.expert_id;
      duplicatedService.category_id = originalService.category_id;
      duplicatedService.title = `${originalService.title} (Copy)`;
      duplicatedService.description = originalService.description;
      duplicatedService.short_description = originalService.short_description;
      
      // Service type and location
      duplicatedService.service_type = originalService.service_type;
      duplicatedService.location_address = originalService.location_address;
      duplicatedService.location_city = originalService.location_city;
      duplicatedService.location_state = originalService.location_state;
      duplicatedService.location_country = originalService.location_country;
      duplicatedService.location_postal_code = originalService.location_postal_code;
      duplicatedService.location_latitude = originalService.location_latitude;
      duplicatedService.location_longitude = originalService.location_longitude;
      duplicatedService.service_radius = originalService.service_radius;
      
      // Pricing
      duplicatedService.pricing_type = originalService.pricing_type;
      duplicatedService.base_price = originalService.base_price;
      duplicatedService.hourly_rate = originalService.hourly_rate;
      duplicatedService.minimum_charge = originalService.minimum_charge;
      duplicatedService.maximum_price = originalService.maximum_price;
      
      // Duration and scheduling
      duplicatedService.duration_value = originalService.duration_value;
      duplicatedService.duration_unit = originalService.duration_unit;
      duplicatedService.is_bookable = originalService.is_bookable;
      duplicatedService.instant_booking = originalService.instant_booking;
      duplicatedService.advance_booking_days = originalService.advance_booking_days;
      
      // Features
      duplicatedService.has_guarantee = originalService.has_guarantee;
      duplicatedService.includes_materials = originalService.includes_materials;
      duplicatedService.travel_included = originalService.travel_included;
      duplicatedService.requires_consultation = originalService.requires_consultation;
      
      // Additional data
      duplicatedService.service_tags = [...(originalService.service_tags || [])];
      duplicatedService.required_materials = [...(originalService.required_materials || [])];
      duplicatedService.included_materials = [...(originalService.included_materials || [])];
      duplicatedService.terms_conditions = originalService.terms_conditions;
      duplicatedService.cancellation_policy = originalService.cancellation_policy;
      
      // Reset metrics and status
      duplicatedService.status = user.role === UserRole.ADMIN ? 
        ServiceStatus.ACTIVE : ServiceStatus.PENDING_APPROVAL;
      duplicatedService.average_rating = 0;
      duplicatedService.total_reviews = 0;
      duplicatedService.total_bookings = 0;
      duplicatedService.popularity_score = 0;
      duplicatedService.is_featured = false;
      duplicatedService.is_popular = false;
      duplicatedService.is_trending = false;
      
      // Images will need to be copied separately if needed
      duplicatedService.images = [];
      
      // Save duplicated service
      const savedService = await this.serviceRepository.save(duplicatedService);
      
      // Get full service data for response
      const fullService = await this.serviceRepository.findOne({
        where: { id: savedService.id },
        relations: ['expert', 'expert.user', 'category']
      });
      
      // Index in Elasticsearch
      try {
        await elasticsearchClient.index({
          index: 'services',
          id: fullService!.id.toString(),
          body: {
            title: fullService!.title,
            description: fullService!.description,
            category: fullService!.category.name,
            expert_name: `${fullService!.expert.user.first_name} ${fullService!.expert.user.last_name}`,
            location: {
              lat: fullService!.location_latitude,
              lon: fullService!.location_longitude
            },
            city: fullService!.location_city,
            price: fullService!.base_price,
            rating: fullService!.average_rating,
            tags: fullService!.service_tags,
            service_type: fullService!.service_type,
            pricing_type: fullService!.pricing_type,
            status: fullService!.status,
            created_at: fullService!.created_at
          }
        });
      } catch (esError) {
        logger.error('Elasticsearch indexing error for duplicated service:', esError);
        // Continue - don't fail the request
      }
      
      // Clear related caches
      await cacheService.delete('services:*');
      
      // Track event
      await addAnalyticsJob({
        event: 'service_duplicated',
        userId,
        properties: {
          original_service_id: serviceId,
          new_service_id: fullService!.id,
          duplicated_by_admin: isAdmin && !isOwner
        },
        timestamp: new Date()
      });
      
      res.status(201).json({
        success: true,
        message: 'Service duplicated successfully',
        data: {
          original_service_id: serviceId,
          duplicated_service: fullService!.toFrontendDetail()
        }
      });
      
    } catch (error) {
      logger.error('Duplicate service error:', error);
      next(error);
    }
  };

  uploadServiceImages = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    res.status(501).json({ success: false, message: 'Upload service images not implemented yet' });
  };

  deleteServiceImage = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    res.status(501).json({ success: false, message: 'Delete service image not implemented yet' });
  };

  reorderServiceImages = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    res.status(501).json({ success: false, message: 'Reorder service images not implemented yet' });
  };

  getServiceReviews = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    res.status(501).json({ success: false, message: 'Get service reviews not implemented yet' });
  };

  getServiceRatingSummary = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    res.status(501).json({ success: false, message: 'Get service rating summary not implemented yet' });
  };

  checkServiceAvailability = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    res.status(501).json({ success: false, message: 'Check service availability not implemented yet' });
  };

  getAvailableTimeSlots = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    res.status(501).json({ success: false, message: 'Get available time slots not implemented yet' });
  };

  getServiceAnalytics = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    res.status(501).json({ success: false, message: 'Get service analytics not implemented yet' });
  };

  getServicePerformance = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    res.status(501).json({ success: false, message: 'Get service performance not implemented yet' });
  };

  addToFavorites = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    res.status(501).json({ success: false, message: 'Add to favorites not implemented yet' });
  };

  removeFromFavorites = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    res.status(501).json({ success: false, message: 'Remove from favorites not implemented yet' });
  };

  getMyFavorites = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    res.status(501).json({ success: false, message: 'Get my favorites not implemented yet' });
  };

  reportService = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    res.status(501).json({ success: false, message: 'Report service not implemented yet' });
  };

  getMyServices = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    res.status(501).json({ success: false, message: 'Get my services not implemented yet' });
  };

  getServiceDashboard = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    res.status(501).json({ success: false, message: 'Get service dashboard not implemented yet' });
  };

  getPendingServices = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    res.status(501).json({ success: false, message: 'Get pending services not implemented yet' });
  };

  approveService = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    res.status(501).json({ success: false, message: 'Approve service not implemented yet' });
  };

  rejectService = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    res.status(501).json({ success: false, message: 'Reject service not implemented yet' });
  };

  bulkUpdateStatus = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    res.status(501).json({ success: false, message: 'Bulk update status not implemented yet' });
  };

  getServiceStats = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    res.status(501).json({ success: false, message: 'Get service stats not implemented yet' });
  };

  toggleFeatured = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    res.status(501).json({ success: false, message: 'Toggle featured not implemented yet' });
  };

  getServiceRecommendations = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    res.status(501).json({ success: false, message: 'Get service recommendations not implemented yet' });
  };

  getPersonalizedRecommendations = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    res.status(501).json({ success: false, message: 'Get personalized recommendations not implemented yet' });
  };

  requestQuote = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    res.status(501).json({ success: false, message: 'Request quote not implemented yet' });
  };

  getPriceEstimate = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    res.status(501).json({ success: false, message: 'Get price estimate not implemented yet' });
  };
}