/**
 * Expert Near - Premium Elasticsearch Configuration
 * Advanced search and analytics for investor-grade platform
 */

import { Client } from '@elastic/elasticsearch';
import { logger } from '@/utils/logger';

/**
 * Premium Elasticsearch Client Configuration
 */
export const elasticsearchClient = new Client({
  node: process.env.ELASTICSEARCH_NODE || 'http://localhost:9200',
  auth: process.env.ELASTICSEARCH_USERNAME && process.env.ELASTICSEARCH_PASSWORD ? {
    username: process.env.ELASTICSEARCH_USERNAME,
    password: process.env.ELASTICSEARCH_PASSWORD
  } : undefined,
  apiKey: process.env.ELASTICSEARCH_API_KEY || undefined,
  
  // Connection configuration
  maxRetries: 3,
  requestTimeout: 60000,
  sniffOnStart: true,
  sniffInterval: 300000, // 5 minutes
  sniffOnConnectionFault: true,
  
  // SSL configuration for production
  ssl: process.env.NODE_ENV === 'production' ? {
    rejectUnauthorized: true
  } : undefined,

  // Request/Response logging in development
  log: process.env.NODE_ENV === 'development' ? ['error', 'warning'] : ['error']
});

/**
 * Premium Index Configurations
 */
export const ELASTICSEARCH_INDICES = {
  SERVICES: 'expert_near_services',
  EXPERTS: 'expert_near_experts', 
  ANALYTICS: 'expert_near_analytics',
  SEARCH_LOGS: 'expert_near_search_logs',
  GEO_DATA: 'expert_near_geo_data'
};

/**
 * Service Search Index Mapping
 * Optimized for premium service discovery
 */
const SERVICE_INDEX_MAPPING = {
  mappings: {
    properties: {
      // Basic service info
      id: { type: 'integer' },
      name: { 
        type: 'text', 
        analyzer: 'standard',
        fields: {
          keyword: { type: 'keyword' },
          autocomplete: {
            type: 'text',
            analyzer: 'autocomplete_analyzer',
            search_analyzer: 'autocomplete_search_analyzer'
          }
        }
      },
      description: { 
        type: 'text', 
        analyzer: 'standard' 
      },
      
      // Category and classification
      category_id: { type: 'integer' },
      category_name: { type: 'keyword' },
      category_slug: { type: 'keyword' },
      tags: { type: 'keyword' },
      
      // Location data for geo search
      location: { type: 'geo_point' },
      service_area: { type: 'geo_shape' },
      city: { type: 'keyword' },
      state: { type: 'keyword' },
      country: { type: 'keyword' },
      
      // Pricing and ratings
      base_price: { type: 'float' },
      price_range: {
        type: 'object',
        properties: {
          min: { type: 'float' },
          max: { type: 'float' }
        }
      },
      rating: { type: 'float' },
      total_reviews: { type: 'integer' },
      
      // Premium features
      is_premium: { type: 'boolean' },
      is_featured: { type: 'boolean' },
      is_trending: { type: 'boolean' },
      is_popular: { type: 'boolean' },
      
      // Service details
      duration_minutes: { type: 'integer' },
      requires_location: { type: 'boolean' },
      supports_online: { type: 'boolean' },
      
      // Expert info
      expert_id: { type: 'integer' },
      expert_name: { type: 'text' },
      expert_rating: { type: 'float' },
      expert_verified: { type: 'boolean' },
      
      // Availability
      is_available: { type: 'boolean' },
      next_available: { type: 'date' },
      
      // Timestamps
      created_at: { type: 'date' },
      updated_at: { type: 'date' },
      
      // Boost factors for relevance scoring
      boost_factor: { type: 'float' },
      completion_rate: { type: 'float' },
      response_time_hours: { type: 'float' }
    }
  },
  
  settings: {
    // Custom analyzers for better search
    analysis: {
      analyzer: {
        autocomplete_analyzer: {
          type: 'custom',
          tokenizer: 'standard',
          filter: ['lowercase', 'autocomplete_filter']
        },
        autocomplete_search_analyzer: {
          type: 'custom',
          tokenizer: 'standard',
          filter: ['lowercase']
        }
      },
      filter: {
        autocomplete_filter: {
          type: 'edge_ngram',
          min_gram: 1,
          max_gram: 20
        }
      }
    },
    
    // Performance settings
    number_of_shards: 2,
    number_of_replicas: 1,
    max_result_window: 50000,
    
    // Refresh settings
    refresh_interval: '5s'
  }
};

/**
 * Analytics Events Index Mapping
 */
const ANALYTICS_INDEX_MAPPING = {
  mappings: {
    properties: {
      // Event identification
      event_id: { type: 'keyword' },
      event_type: { type: 'keyword' },
      event_category: { type: 'keyword' },
      
      // User information
      user_id: { type: 'integer' },
      user_role: { type: 'keyword' },
      session_id: { type: 'keyword' },
      
      // Timestamp and location
      timestamp: { type: 'date' },
      location: { type: 'geo_point' },
      
      // Event properties
      properties: { 
        type: 'object',
        dynamic: true
      },
      
      // Request information
      user_agent: { 
        type: 'text',
        fields: {
          keyword: { type: 'keyword' }
        }
      },
      ip_address: { type: 'ip' },
      referrer: { type: 'text' },
      
      // Performance metrics
      response_time_ms: { type: 'integer' },
      page_load_time_ms: { type: 'integer' },
      
      // Business metrics
      conversion_value: { type: 'float' },
      revenue: { type: 'float' },
      
      // A/B testing
      experiment_id: { type: 'keyword' },
      variant: { type: 'keyword' }
    }
  },
  
  settings: {
    number_of_shards: 3,
    number_of_replicas: 1,
    
    // Index lifecycle management for analytics data
    'index.lifecycle.name': 'analytics_policy',
    'index.lifecycle.rollover_alias': 'expert_near_analytics',
    
    // Optimize for time-series data
    refresh_interval: '10s'
  }
};

/**
 * Initialize Elasticsearch indices
 */
export const initializeElasticsearch = async (): Promise<void> => {
  try {
    logger.info('🔄 Initializing Elasticsearch indices...');
    
    // Check cluster health
    const health = await elasticsearchClient.cluster.health();
    logger.info(`📊 Elasticsearch cluster status: ${health.status}`);
    
    // Create services index
    const servicesIndexExists = await elasticsearchClient.indices.exists({
      index: ELASTICSEARCH_INDICES.SERVICES
    });
    
    if (!servicesIndexExists) {
      await elasticsearchClient.indices.create({
        index: ELASTICSEARCH_INDICES.SERVICES,
        body: SERVICE_INDEX_MAPPING
      });
      logger.info(`✅ Created services index: ${ELASTICSEARCH_INDICES.SERVICES}`);
    }
    
    // Create analytics index
    const analyticsIndexExists = await elasticsearchClient.indices.exists({
      index: ELASTICSEARCH_INDICES.ANALYTICS
    });
    
    if (!analyticsIndexExists) {
      await elasticsearchClient.indices.create({
        index: ELASTICSEARCH_INDICES.ANALYTICS,
        body: ANALYTICS_INDEX_MAPPING
      });
      logger.info(`✅ Created analytics index: ${ELASTICSEARCH_INDICES.ANALYTICS}`);
    }
    
    // Create experts index for expert search
    await createExpertsIndex();
    
    // Create geo data index for location-based services
    await createGeoIndex();
    
    logger.info('✅ Elasticsearch initialization completed successfully');
    
  } catch (error) {
    logger.error('❌ Failed to initialize Elasticsearch:', error);
    throw error;
  }
};

/**
 * Create experts index for expert search
 */
const createExpertsIndex = async (): Promise<void> => {
  const expertIndexExists = await elasticsearchClient.indices.exists({
    index: ELASTICSEARCH_INDICES.EXPERTS
  });
  
  if (!expertIndexExists) {
    await elasticsearchClient.indices.create({
      index: ELASTICSEARCH_INDICES.EXPERTS,
      body: {
        mappings: {
          properties: {
            expert_id: { type: 'integer' },
            user_id: { type: 'integer' },
            business_name: { type: 'text', analyzer: 'standard' },
            description: { type: 'text', analyzer: 'standard' },
            location: { type: 'geo_point' },
            service_areas: { type: 'geo_shape' },
            skills: { type: 'keyword' },
            certifications: { type: 'keyword' },
            hourly_rate: { type: 'float' },
            rating: { type: 'float' },
            total_jobs: { type: 'integer' },
            response_time_minutes: { type: 'integer' },
            is_verified: { type: 'boolean' },
            is_premium: { type: 'boolean' },
            is_available: { type: 'boolean' },
            premium_tier: { type: 'keyword' },
            created_at: { type: 'date' },
            last_active: { type: 'date' }
          }
        },
        settings: {
          number_of_shards: 2,
          number_of_replicas: 1
        }
      }
    });
    logger.info(`✅ Created experts index: ${ELASTICSEARCH_INDICES.EXPERTS}`);
  }
};

/**
 * Create geo data index for location services
 */
const createGeoIndex = async (): Promise<void> => {
  const geoIndexExists = await elasticsearchClient.indices.exists({
    index: ELASTICSEARCH_INDICES.GEO_DATA
  });
  
  if (!geoIndexExists) {
    await elasticsearchClient.indices.create({
      index: ELASTICSEARCH_INDICES.GEO_DATA,
      body: {
        mappings: {
          properties: {
            place_id: { type: 'keyword' },
            name: { type: 'text', analyzer: 'standard' },
            location: { type: 'geo_point' },
            bounds: { type: 'geo_shape' },
            place_type: { type: 'keyword' },
            address: { type: 'text' },
            city: { type: 'keyword' },
            state: { type: 'keyword' },
            country: { type: 'keyword' },
            postal_code: { type: 'keyword' },
            service_coverage: { type: 'geo_shape' },
            expert_count: { type: 'integer' },
            demand_score: { type: 'float' },
            created_at: { type: 'date' }
          }
        },
        settings: {
          number_of_shards: 1,
          number_of_replicas: 1
        }
      }
    });
    logger.info(`✅ Created geo data index: ${ELASTICSEARCH_INDICES.GEO_DATA}`);
  }
};

/**
 * Premium service search with advanced filtering
 */
export const searchServices = async (params: {
  query?: string;
  location?: { lat: number; lon: number };
  radius?: string;
  category?: string;
  price_min?: number;
  price_max?: number;
  rating_min?: number;
  is_premium?: boolean;
  is_available?: boolean;
  sort_by?: 'relevance' | 'price' | 'rating' | 'distance';
  page?: number;
  limit?: number;
}) => {
  const {
    query = '',
    location,
    radius = '25km',
    category,
    price_min,
    price_max,
    rating_min = 0,
    is_premium,
    is_available = true,
    sort_by = 'relevance',
    page = 1,
    limit = 20
  } = params;

  const searchBody: any = {
    query: {
      bool: {
        must: [],
        filter: [],
        should: []
      }
    },
    sort: [],
    from: (page - 1) * limit,
    size: limit
  };

  // Text search
  if (query) {
    searchBody.query.bool.must.push({
      multi_match: {
        query,
        fields: [
          'name^3',
          'name.autocomplete^2', 
          'description',
          'category_name^2',
          'tags',
          'expert_name'
        ],
        type: 'best_fields',
        fuzziness: 'AUTO'
      }
    });
  }

  // Location-based search
  if (location) {
    searchBody.query.bool.filter.push({
      geo_distance: {
        distance: radius,
        location: {
          lat: location.lat,
          lon: location.lon
        }
      }
    });
  }

  // Category filter
  if (category) {
    searchBody.query.bool.filter.push({
      term: { 'category_slug': category }
    });
  }

  // Price range filter
  if (price_min !== undefined || price_max !== undefined) {
    const priceFilter: any = {};
    if (price_min !== undefined) priceFilter.gte = price_min;
    if (price_max !== undefined) priceFilter.lte = price_max;
    
    searchBody.query.bool.filter.push({
      range: { base_price: priceFilter }
    });
  }

  // Rating filter
  if (rating_min > 0) {
    searchBody.query.bool.filter.push({
      range: { rating: { gte: rating_min } }
    });
  }

  // Premium filter
  if (is_premium !== undefined) {
    searchBody.query.bool.filter.push({
      term: { is_premium }
    });
  }

  // Availability filter
  if (is_available !== undefined) {
    searchBody.query.bool.filter.push({
      term: { is_available }
    });
  }

  // Boost premium and featured services
  searchBody.query.bool.should.push(
    { term: { is_premium: { value: true, boost: 2.0 } } },
    { term: { is_featured: { value: true, boost: 1.5 } } },
    { term: { is_trending: { value: true, boost: 1.3 } } }
  );

  // Sorting
  switch (sort_by) {
    case 'price':
      searchBody.sort.push({ base_price: { order: 'asc' } });
      break;
    case 'rating':
      searchBody.sort.push({ rating: { order: 'desc' } });
      break;
    case 'distance':
      if (location) {
        searchBody.sort.push({
          _geo_distance: {
            location: { lat: location.lat, lon: location.lon },
            order: 'asc',
            unit: 'km'
          }
        });
      }
      break;
    default:
      // Relevance with boost factors
      searchBody.sort.push('_score');
  }

  try {
    const response = await elasticsearchClient.search({
      index: ELASTICSEARCH_INDICES.SERVICES,
      body: searchBody
    });

    return {
      hits: response.body.hits.hits.map((hit: any) => ({
        ...hit._source,
        _score: hit._score,
        _distance: hit.sort?.[0] // Distance if geo-sorted
      })),
      total: response.body.hits.total.value,
      page,
      limit,
      total_pages: Math.ceil(response.body.hits.total.value / limit)
    };

  } catch (error) {
    logger.error('Elasticsearch search failed:', error);
    throw error;
  }
};

/**
 * Track analytics event
 */
export const trackAnalyticsEvent = async (event: {
  event_type: string;
  event_category: string;
  user_id?: number;
  user_role?: string;
  session_id?: string;
  properties?: any;
  location?: { lat: number; lon: number };
  user_agent?: string;
  ip_address?: string;
  conversion_value?: number;
  revenue?: number;
}) => {
  try {
    await elasticsearchClient.index({
      index: ELASTICSEARCH_INDICES.ANALYTICS,
      body: {
        ...event,
        event_id: `${event.event_type}_${Date.now()}_${Math.random()}`,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    logger.error('Failed to track analytics event:', error);
    // Don't throw - analytics shouldn't break the app
  }
};

/**
 * Get search analytics
 */
export const getSearchAnalytics = async (timeRange: string = '7d') => {
  try {
    const response = await elasticsearchClient.search({
      index: ELASTICSEARCH_INDICES.ANALYTICS,
      body: {
        query: {
          bool: {
            filter: [
              { term: { event_type: 'search' } },
              {
                range: {
                  timestamp: {
                    gte: `now-${timeRange}`
                  }
                }
              }
            ]
          }
        },
        aggs: {
          search_volume: {
            date_histogram: {
              field: 'timestamp',
              calendar_interval: '1h'
            }
          },
          top_searches: {
            terms: {
              field: 'properties.query.keyword',
              size: 10
            }
          },
          search_by_location: {
            terms: {
              field: 'properties.location.keyword',
              size: 10
            }
          }
        },
        size: 0
      }
    });

    return response.body.aggregations;
  } catch (error) {
    logger.error('Failed to get search analytics:', error);
    throw error;
  }
};

/**
 * Health check for Elasticsearch
 */
export const checkElasticsearchHealth = async () => {
  try {
    const health = await elasticsearchClient.cluster.health();
    const stats = await elasticsearchClient.cluster.stats();
    
    return {
      status: health.status,
      cluster_name: health.cluster_name,
      number_of_nodes: health.number_of_nodes,
      active_primary_shards: health.active_primary_shards,
      active_shards: health.active_shards,
      indices_count: stats.indices.count,
      docs_count: stats.indices.docs.count,
      store_size: stats.indices.store.size_in_bytes
    };
  } catch (error) {
    logger.error('Elasticsearch health check failed:', error);
    throw error;
  }
};