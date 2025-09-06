"use strict";
/**
 * Expert Near - Premium Service Category Model
 * Hierarchical service categorization matching the premium frontend design
 */
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ServiceCategory = exports.CategoryType = exports.CategoryStatus = void 0;
const typeorm_1 = require("typeorm");
const class_validator_1 = require("class-validator");
const Service_1 = require("./Service");
var CategoryStatus;
(function (CategoryStatus) {
    CategoryStatus["ACTIVE"] = "active";
    CategoryStatus["INACTIVE"] = "inactive";
    CategoryStatus["COMING_SOON"] = "coming_soon";
})(CategoryStatus || (exports.CategoryStatus = CategoryStatus = {}));
var CategoryType;
(function (CategoryType) {
    CategoryType["PREMIUM_HOME"] = "premium_home";
    CategoryType["INSTANT_PRO"] = "instant_pro";
    CategoryType["EXPERT_CONSULT"] = "expert_consult";
    CategoryType["DIGITAL_ELITE"] = "digital_elite";
})(CategoryType || (exports.CategoryType = CategoryType = {}));
let ServiceCategory = class ServiceCategory {
    id;
    // === BASIC INFORMATION ===
    name;
    slug;
    description;
    short_description;
    // === VISUAL DESIGN (matching frontend) ===
    icon; // Emoji or icon identifier (🏠, ⚡, 🔧, 📱)
    color; // primary, secondary, purple, orange (matching frontend colors)
    image_url;
    banner_url;
    // === CATEGORIZATION ===
    category_type;
    // Hierarchical structure (parent/child categories)
    parent_id;
    parent;
    children;
    // === PRICING (matching frontend premium structure) ===
    price_range_min;
    price_range_max;
    price_display; // "From $200", "Starting at $150"
    // === PREMIUM FEATURES ===
    is_premium;
    is_featured;
    is_trending;
    is_popular;
    // === METRICS (matching frontend stats) ===
    average_rating;
    total_services;
    total_bookings;
    total_reviews;
    // === BUSINESS CONFIGURATION ===
    commission_rate; // Platform commission percentage
    default_duration_minutes;
    requires_location;
    supports_online_service;
    // === SEO & MARKETING ===
    meta_title;
    meta_description;
    keywords;
    // === ORGANIZATION ===
    sort_order;
    status;
    // === CONFIGURATION ===
    configuration;
    // === TIMESTAMPS ===
    created_at;
    updated_at;
    deleted_at;
    // === RELATIONSHIPS ===
    services;
    // === COMPUTED PROPERTIES ===
    get display_price() {
        if (this.price_display) {
            return this.price_display;
        }
        if (this.price_range_min && this.price_range_max) {
            return `$${this.price_range_min} - $${this.price_range_max}`;
        }
        if (this.price_range_min) {
            return `From $${this.price_range_min}`;
        }
        return 'Contact for pricing';
    }
    get premium_badge() {
        if (this.is_popular)
            return 'POPULAR';
        if (this.is_trending)
            return 'TRENDING';
        if (this.is_premium)
            return 'PREMIUM';
        if (this.is_featured)
            return 'FEATURED';
        return null;
    }
    get metrics_display() {
        const parts = [];
        if (this.average_rating > 0) {
            parts.push(`${this.average_rating.toFixed(1)}⭐`);
        }
        if (this.total_bookings > 0) {
            parts.push(`${this.total_bookings.toLocaleString()}+ jobs`);
        }
        return parts.join(' • ');
    }
    get is_active() {
        return this.status === CategoryStatus.ACTIVE;
    }
    get hierarchy_level() {
        let level = 0;
        let current = this.parent;
        while (current) {
            level++;
            current = current.parent;
        }
        return level;
    }
    // === METHODS ===
    /**
     * Update metrics from aggregated data
     */
    updateMetrics(stats) {
        if (stats.average_rating !== undefined) {
            this.average_rating = Math.round(stats.average_rating * 100) / 100;
        }
        if (stats.total_services !== undefined) {
            this.total_services = stats.total_services;
        }
        if (stats.total_bookings !== undefined) {
            this.total_bookings = stats.total_bookings;
        }
        if (stats.total_reviews !== undefined) {
            this.total_reviews = stats.total_reviews;
        }
    }
    /**
     * Generate category slug from name
     */
    generateSlug() {
        if (!this.slug && this.name) {
            this.slug = this.name
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/^-|-$/g, '');
        }
    }
    /**
     * Get full hierarchy path
     */
    getFullPath() {
        const path = [this.name];
        let current = this.parent;
        while (current) {
            path.unshift(current.name);
            current = current.parent;
        }
        return path.join(' > ');
    }
    /**
     * Check if category can accept new bookings
     */
    canAcceptBookings() {
        return (this.is_active &&
            this.total_services > 0 &&
            (!this.configuration?.max_experts_per_area || this.total_services < this.configuration.max_experts_per_area));
    }
    /**
     * Get frontend-compatible data structure
     */
    toFrontendFormat() {
        return {
            id: this.id,
            name: this.name,
            slug: this.slug,
            description: this.short_description || this.description,
            icon: this.icon,
            color: this.color,
            price: this.display_price,
            metrics: this.metrics_display,
            badge: this.premium_badge,
            is_premium: this.is_premium,
            is_popular: this.is_popular,
            is_trending: this.is_trending,
            category_type: this.category_type,
            image_url: this.image_url,
            total_services: this.total_services,
            average_rating: this.average_rating
        };
    }
    /**
     * Convert to JSON (exclude internal fields)
     */
    toJSON() {
        return {
            id: this.id,
            name: this.name,
            description: this.description,
            icon: this.icon,
            status: this.status,
            sort_order: this.sort_order,
            createdAt: this.created_at,
            updatedAt: this.updated_at
        };
    }
};
exports.ServiceCategory = ServiceCategory;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], ServiceCategory.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 200 }),
    (0, class_validator_1.Length)(2, 200, { message: 'Category name must be between 2 and 200 characters' }),
    __metadata("design:type", String)
], ServiceCategory.prototype, "name", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 200, unique: true }),
    (0, class_validator_1.Length)(2, 200, { message: 'Category slug must be between 2 and 200 characters' }),
    __metadata("design:type", String)
], ServiceCategory.prototype, "slug", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], ServiceCategory.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], ServiceCategory.prototype, "short_description", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 50, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], ServiceCategory.prototype, "icon", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 50, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], ServiceCategory.prototype, "color", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 500, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], ServiceCategory.prototype, "image_url", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 500, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], ServiceCategory.prototype, "banner_url", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: CategoryType,
        nullable: true
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(CategoryType),
    __metadata("design:type", String)
], ServiceCategory.prototype, "category_type", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'integer', nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], ServiceCategory.prototype, "parent_id", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => ServiceCategory, (category) => category.children, { nullable: true }),
    (0, typeorm_1.JoinColumn)({ name: 'parent_id' }),
    __metadata("design:type", ServiceCategory)
], ServiceCategory.prototype, "parent", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => ServiceCategory, (category) => category.parent),
    __metadata("design:type", Array)
], ServiceCategory.prototype, "children", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 10, scale: 2, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)({ maxDecimalPlaces: 2 }, { message: 'Invalid price range minimum' }),
    (0, class_validator_1.Min)(0, { message: 'Price range minimum must be positive' }),
    __metadata("design:type", Number)
], ServiceCategory.prototype, "price_range_min", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 10, scale: 2, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)({ maxDecimalPlaces: 2 }, { message: 'Invalid price range maximum' }),
    (0, class_validator_1.Min)(0, { message: 'Price range maximum must be positive' }),
    __metadata("design:type", Number)
], ServiceCategory.prototype, "price_range_max", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 50, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], ServiceCategory.prototype, "price_display", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], ServiceCategory.prototype, "is_premium", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: true }),
    __metadata("design:type", Boolean)
], ServiceCategory.prototype, "is_featured", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], ServiceCategory.prototype, "is_trending", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], ServiceCategory.prototype, "is_popular", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 3, scale: 2, default: 0 }),
    (0, class_validator_1.Min)(0, { message: 'Average rating must be positive' }),
    (0, class_validator_1.Max)(5, { message: 'Average rating cannot exceed 5' }),
    __metadata("design:type", Number)
], ServiceCategory.prototype, "average_rating", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'integer', default: 0 }),
    (0, class_validator_1.Min)(0, { message: 'Total services must be positive' }),
    __metadata("design:type", Number)
], ServiceCategory.prototype, "total_services", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'integer', default: 0 }),
    (0, class_validator_1.Min)(0, { message: 'Total bookings must be positive' }),
    __metadata("design:type", Number)
], ServiceCategory.prototype, "total_bookings", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'integer', default: 0 }),
    (0, class_validator_1.Min)(0, { message: 'Total reviews must be positive' }),
    __metadata("design:type", Number)
], ServiceCategory.prototype, "total_reviews", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 5, scale: 2, default: 5.0 }),
    (0, class_validator_1.Min)(0, { message: 'Commission rate must be positive' }),
    (0, class_validator_1.Max)(100, { message: 'Commission rate cannot exceed 100%' }),
    __metadata("design:type", Number)
], ServiceCategory.prototype, "commission_rate", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'integer', default: 60 }),
    (0, class_validator_1.Min)(15, { message: 'Default service duration must be at least 15 minutes' }),
    __metadata("design:type", Number)
], ServiceCategory.prototype, "default_duration_minutes", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: true }),
    __metadata("design:type", Boolean)
], ServiceCategory.prototype, "requires_location", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], ServiceCategory.prototype, "supports_online_service", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 200, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], ServiceCategory.prototype, "meta_title", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], ServiceCategory.prototype, "meta_description", void 0);
__decorate([
    (0, typeorm_1.Column)('text', { array: true, default: '{}' }),
    __metadata("design:type", Array)
], ServiceCategory.prototype, "keywords", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'integer', default: 0 }),
    (0, class_validator_1.Min)(0, { message: 'Sort order must be positive' }),
    __metadata("design:type", Number)
], ServiceCategory.prototype, "sort_order", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: CategoryStatus,
        default: CategoryStatus.ACTIVE
    }),
    (0, class_validator_1.IsEnum)(CategoryStatus, { message: 'Invalid category status' }),
    __metadata("design:type", String)
], ServiceCategory.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Object)
], ServiceCategory.prototype, "configuration", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], ServiceCategory.prototype, "created_at", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)(),
    __metadata("design:type", Date)
], ServiceCategory.prototype, "updated_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], ServiceCategory.prototype, "deleted_at", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => Service_1.Service, (service) => service.category),
    __metadata("design:type", Array)
], ServiceCategory.prototype, "services", void 0);
exports.ServiceCategory = ServiceCategory = __decorate([
    (0, typeorm_1.Entity)('service_categories'),
    (0, typeorm_1.Index)(['slug'], { unique: true }),
    (0, typeorm_1.Index)(['status', 'is_premium']),
    (0, typeorm_1.Index)(['parent_id']),
    (0, typeorm_1.Index)(['sort_order'])
], ServiceCategory);
//# sourceMappingURL=ServiceCategory.js.map