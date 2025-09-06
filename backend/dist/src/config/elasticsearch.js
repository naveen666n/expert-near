"use strict";
/**
 * Expert Near - Premium Elasticsearch Configuration
 * Advanced search and analytics for investor-grade platform
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.checkElasticsearchHealth = exports.getSearchAnalytics = exports.trackAnalyticsEvent = exports.searchServices = exports.initializeElasticsearch = exports.ELASTICSEARCH_INDICES = exports.elasticsearchClient = void 0;
const elasticsearch_1 = require("@elastic/elasticsearch");
const logger_1 = require("@/utils/logger");
/**
 * Premium Elasticsearch Client Configuration
 */
// Client configuration with proper typing
const clientOptions = {
    node: process.env.ELASTICSEARCH_NODE || 'http://localhost:9200',
    maxRetries: 3,
    requestTimeout: 60000,
    sniffOnStart: true,
    sniffInterval: 300000, // 5 minutes
    sniffOnConnectionFault: true,
};
// Add auth if credentials are provided
if (process.env.ELASTICSEARCH_USERNAME && process.env.ELASTICSEARCH_PASSWORD) {
    clientOptions.auth = {
        username: process.env.ELASTICSEARCH_USERNAME,
        password: process.env.ELASTICSEARCH_PASSWORD
    };
}
// Add TLS configuration for production
if (process.env.NODE_ENV === 'production') {
    clientOptions.tls = {
        rejectUnauthorized: true
    };
}
exports.elasticsearchClient = new elasticsearch_1.Client(clientOptions);
/**
 * Premium Index Configurations
 */
exports.ELASTICSEARCH_INDICES = {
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
const initializeElasticsearch = async () => {
    try {
        logger_1.logger.info('🔄 Initializing Elasticsearch indices...');
        // Check cluster health
        const health = await exports.elasticsearchClient.cluster.health();
        logger_1.logger.info(`📊 Elasticsearch cluster status: ${health.status}`);
        // Create services index
        const servicesIndexExists = await exports.elasticsearchClient.indices.exists({
            index: exports.ELASTICSEARCH_INDICES.SERVICES
        });
        if (!servicesIndexExists) {
            await exports.elasticsearchClient.indices.create({
                index: exports.ELASTICSEARCH_INDICES.SERVICES,
                ...SERVICE_INDEX_MAPPING
            });
            logger_1.logger.info(`✅ Created services index: ${exports.ELASTICSEARCH_INDICES.SERVICES}`);
        }
        // Create analytics index
        const analyticsIndexExists = await exports.elasticsearchClient.indices.exists({
            index: exports.ELASTICSEARCH_INDICES.ANALYTICS
        });
        if (!analyticsIndexExists) {
            await exports.elasticsearchClient.indices.create({
                index: exports.ELASTICSEARCH_INDICES.ANALYTICS,
                ...ANALYTICS_INDEX_MAPPING
            });
            logger_1.logger.info(`✅ Created analytics index: ${exports.ELASTICSEARCH_INDICES.ANALYTICS}`);
        }
        // Create experts index for expert search
        await createExpertsIndex();
        // Create geo data index for location-based services
        await createGeoIndex();
        logger_1.logger.info('✅ Elasticsearch initialization completed successfully');
    }
    catch (error) {
        logger_1.logger.error('❌ Failed to initialize Elasticsearch:', error);
        throw error;
    }
};
exports.initializeElasticsearch = initializeElasticsearch;
/**
 * Create experts index for expert search
 */
const createExpertsIndex = async () => {
    const expertIndexExists = await exports.elasticsearchClient.indices.exists({
        index: exports.ELASTICSEARCH_INDICES.EXPERTS
    });
    if (!expertIndexExists) {
        await exports.elasticsearchClient.indices.create({
            index: exports.ELASTICSEARCH_INDICES.EXPERTS,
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
        });
        logger_1.logger.info(`✅ Created experts index: ${exports.ELASTICSEARCH_INDICES.EXPERTS}`);
    }
};
/**
 * Create geo data index for location services
 */
const createGeoIndex = async () => {
    const geoIndexExists = await exports.elasticsearchClient.indices.exists({
        index: exports.ELASTICSEARCH_INDICES.GEO_DATA
    });
    if (!geoIndexExists) {
        await exports.elasticsearchClient.indices.create({
            index: exports.ELASTICSEARCH_INDICES.GEO_DATA,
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
        });
        logger_1.logger.info(`✅ Created geo data index: ${exports.ELASTICSEARCH_INDICES.GEO_DATA}`);
    }
};
/**
 * Premium service search with advanced filtering
 */
const searchServices = async (params) => {
    const { query = '', location, radius = '25km', category, price_min, price_max, rating_min = 0, is_premium, is_available = true, sort_by = 'relevance', page = 1, limit = 20 } = params;
    const searchBody = {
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
        const priceFilter = {};
        if (price_min !== undefined)
            priceFilter.gte = price_min;
        if (price_max !== undefined)
            priceFilter.lte = price_max;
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
    searchBody.query.bool.should.push({ term: { is_premium: { value: true, boost: 2.0 } } }, { term: { is_featured: { value: true, boost: 1.5 } } }, { term: { is_trending: { value: true, boost: 1.3 } } });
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
        const response = await exports.elasticsearchClient.search({
            index: exports.ELASTICSEARCH_INDICES.SERVICES,
            ...searchBody
        });
        return {
            hits: response.hits.hits.map((hit) => ({
                ...hit._source,
                _score: hit._score,
                _distance: hit.sort?.[0] // Distance if geo-sorted
            })),
            total: response.hits.total?.value || response.hits.total,
            page,
            limit,
            total_pages: Math.ceil((response.hits.total?.value || response.hits.total) / limit)
        };
    }
    catch (error) {
        logger_1.logger.error('Elasticsearch search failed:', error);
        throw error;
    }
};
exports.searchServices = searchServices;
/**
 * Track analytics event
 */
const trackAnalyticsEvent = async (event) => {
    try {
        await exports.elasticsearchClient.index({
            index: exports.ELASTICSEARCH_INDICES.ANALYTICS,
            document: {
                ...event,
                event_id: `${event.event_type}_${Date.now()}_${Math.random()}`,
                timestamp: new Date().toISOString()
            }
        });
    }
    catch (error) {
        logger_1.logger.error('Failed to track analytics event:', error);
        // Don't throw - analytics shouldn't break the app
    }
};
exports.trackAnalyticsEvent = trackAnalyticsEvent;
/**
 * Get search analytics
 */
const getSearchAnalytics = async (timeRange = '7d') => {
    try {
        const response = await exports.elasticsearchClient.search({
            index: exports.ELASTICSEARCH_INDICES.ANALYTICS,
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
        });
        return response.aggregations;
    }
    catch (error) {
        logger_1.logger.error('Failed to get search analytics:', error);
        throw error;
    }
};
exports.getSearchAnalytics = getSearchAnalytics;
/**
 * Health check for Elasticsearch
 */
const checkElasticsearchHealth = async () => {
    try {
        const health = await exports.elasticsearchClient.cluster.health();
        const stats = await exports.elasticsearchClient.cluster.stats();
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
    }
    catch (error) {
        logger_1.logger.error('Elasticsearch health check failed:', error);
        throw error;
    }
};
exports.checkElasticsearchHealth = checkElasticsearchHealth;
//# sourceMappingURL=elasticsearch.js.map