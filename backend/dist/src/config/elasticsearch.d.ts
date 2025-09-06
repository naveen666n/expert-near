/**
 * Expert Near - Premium Elasticsearch Configuration
 * Advanced search and analytics for investor-grade platform
 */
import { Client } from '@elastic/elasticsearch';
export declare const elasticsearchClient: Client;
/**
 * Premium Index Configurations
 */
export declare const ELASTICSEARCH_INDICES: {
    SERVICES: string;
    EXPERTS: string;
    ANALYTICS: string;
    SEARCH_LOGS: string;
    GEO_DATA: string;
};
/**
 * Initialize Elasticsearch indices
 */
export declare const initializeElasticsearch: () => Promise<void>;
/**
 * Premium service search with advanced filtering
 */
export declare const searchServices: (params: {
    query?: string;
    location?: {
        lat: number;
        lon: number;
    };
    radius?: string;
    category?: string;
    price_min?: number;
    price_max?: number;
    rating_min?: number;
    is_premium?: boolean;
    is_available?: boolean;
    sort_by?: "relevance" | "price" | "rating" | "distance";
    page?: number;
    limit?: number;
}) => Promise<{
    hits: any[];
    total: any;
    page: number;
    limit: number;
    total_pages: number;
}>;
/**
 * Track analytics event
 */
export declare const trackAnalyticsEvent: (event: {
    event_type: string;
    event_category: string;
    user_id?: number;
    user_role?: string;
    session_id?: string;
    properties?: any;
    location?: {
        lat: number;
        lon: number;
    };
    user_agent?: string;
    ip_address?: string;
    conversion_value?: number;
    revenue?: number;
}) => Promise<void>;
/**
 * Get search analytics
 */
export declare const getSearchAnalytics: (timeRange?: string) => Promise<Record<string, import("@elastic/elasticsearch/lib/api/types").AggregationsAggregate> | undefined>;
/**
 * Health check for Elasticsearch
 */
export declare const checkElasticsearchHealth: () => Promise<{
    status: import("@elastic/elasticsearch/lib/api/types").HealthStatus;
    cluster_name: string;
    number_of_nodes: number;
    active_primary_shards: number;
    active_shards: number;
    indices_count: number;
    docs_count: number;
    store_size: number;
}>;
