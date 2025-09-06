/**
 * Expert Near - Service Categories Seed Data
 * Premium categories matching frontend design patterns
 */
import { CategoryType } from '../../models/ServiceCategory';
declare const categoriesData: ({
    name: string;
    slug: string;
    description: string;
    short_description: string;
    icon: string;
    color: string;
    category_type: CategoryType;
    is_premium: boolean;
    is_featured: boolean;
    is_popular: boolean;
    sort_order: number;
    price_range_min: number;
    price_range_max: number;
    price_display: string;
    commission_rate: number;
    requires_location: boolean;
    supports_online_service: boolean;
    is_trending?: never;
} | {
    name: string;
    slug: string;
    description: string;
    short_description: string;
    icon: string;
    color: string;
    category_type: CategoryType;
    is_premium: boolean;
    is_featured: boolean;
    is_trending: boolean;
    sort_order: number;
    price_range_min: number;
    price_range_max: number;
    price_display: string;
    commission_rate: number;
    requires_location: boolean;
    supports_online_service: boolean;
    is_popular?: never;
} | {
    name: string;
    slug: string;
    description: string;
    short_description: string;
    icon: string;
    color: string;
    is_premium: boolean;
    is_featured: boolean;
    is_popular: boolean;
    sort_order: number;
    price_range_min: number;
    price_range_max: number;
    price_display: string;
    commission_rate: number;
    requires_location: boolean;
    supports_online_service: boolean;
    category_type?: never;
    is_trending?: never;
})[];
export declare const seedCategories: () => Promise<void>;
export declare const clearCategories: () => Promise<void>;
export { categoriesData };
