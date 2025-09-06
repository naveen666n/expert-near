"use strict";
/**
 * Expert Near - Service Model (Simplified)
 * Individual service offerings by experts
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
exports.Service = exports.DurationUnit = exports.PricingType = exports.ServiceType = exports.ServiceStatus = void 0;
const typeorm_1 = require("typeorm");
const class_validator_1 = require("class-validator");
const User_1 = require("./User");
const ServiceCategory_1 = require("./ServiceCategory");
var ServiceStatus;
(function (ServiceStatus) {
    ServiceStatus["ACTIVE"] = "active";
    ServiceStatus["INACTIVE"] = "inactive";
    ServiceStatus["PENDING_APPROVAL"] = "pending_approval";
    ServiceStatus["SUSPENDED"] = "suspended";
})(ServiceStatus || (exports.ServiceStatus = ServiceStatus = {}));
var ServiceType;
(function (ServiceType) {
    ServiceType["PREMIUM_HOME"] = "premium_home";
    ServiceType["INSTANT_PRO"] = "instant_pro";
    ServiceType["EXPERT_CONSULT"] = "expert_consult";
    ServiceType["DIGITAL_ELITE"] = "digital_elite";
    ServiceType["ON_SITE"] = "on_site";
    ServiceType["REMOTE"] = "remote";
    ServiceType["HYBRID"] = "hybrid";
})(ServiceType || (exports.ServiceType = ServiceType = {}));
var PricingType;
(function (PricingType) {
    PricingType["FIXED"] = "fixed";
    PricingType["HOURLY"] = "hourly";
    PricingType["CONSULTATION"] = "consultation";
    PricingType["QUOTE_REQUIRED"] = "quote_required";
    PricingType["PACKAGE"] = "package";
})(PricingType || (exports.PricingType = PricingType = {}));
var DurationUnit;
(function (DurationUnit) {
    DurationUnit["MINUTES"] = "minutes";
    DurationUnit["HOURS"] = "hours";
    DurationUnit["DAYS"] = "days";
})(DurationUnit || (exports.DurationUnit = DurationUnit = {}));
let Service = class Service {
    id;
    title;
    description;
    shortDescription;
    // Provider relationship
    providerId;
    provider;
    // Category relationship
    categoryId;
    category;
    // Service details
    status;
    serviceType;
    pricingType;
    basePrice;
    durationMinutes;
    location;
    featured;
    isAvailable;
    viewsCount;
    bookingsCount;
    averageRating;
    reviewsCount;
    createdAt;
    updatedAt;
};
exports.Service = Service;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], Service.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 200 }),
    (0, class_validator_1.Length)(3, 200, { message: 'Title must be between 3 and 200 characters' }),
    __metadata("design:type", String)
], Service.prototype, "title", void 0);
__decorate([
    (0, typeorm_1.Column)('text'),
    (0, class_validator_1.Length)(10, 2000, { message: 'Description must be between 10 and 2000 characters' }),
    __metadata("design:type", String)
], Service.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'short_description', length: 300, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.Length)(10, 300, { message: 'Short description must be between 10 and 300 characters' }),
    __metadata("design:type", String)
], Service.prototype, "shortDescription", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'provider_id' }),
    __metadata("design:type", String)
], Service.prototype, "providerId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => User_1.User, { eager: false }),
    (0, typeorm_1.JoinColumn)({ name: 'provider_id' }),
    __metadata("design:type", User_1.User)
], Service.prototype, "provider", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'category_id' }),
    __metadata("design:type", String)
], Service.prototype, "categoryId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => ServiceCategory_1.ServiceCategory, category => category.services, { eager: false }),
    (0, typeorm_1.JoinColumn)({ name: 'category_id' }),
    __metadata("design:type", ServiceCategory_1.ServiceCategory)
], Service.prototype, "category", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: ServiceStatus,
        default: ServiceStatus.PENDING_APPROVAL
    }),
    (0, class_validator_1.IsEnum)(ServiceStatus, { message: 'Invalid service status' }),
    __metadata("design:type", String)
], Service.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: ServiceType,
        default: ServiceType.PREMIUM_HOME
    }),
    (0, class_validator_1.IsEnum)(ServiceType, { message: 'Invalid service type' }),
    __metadata("design:type", String)
], Service.prototype, "serviceType", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: PricingType,
        default: PricingType.FIXED
    }),
    (0, class_validator_1.IsEnum)(PricingType, { message: 'Invalid pricing type' }),
    __metadata("design:type", String)
], Service.prototype, "pricingType", void 0);
__decorate([
    (0, typeorm_1.Column)('decimal', { precision: 10, scale: 2, name: 'base_price' }),
    (0, class_validator_1.IsNumber)({}, { message: 'Base price must be a valid number' }),
    (0, class_validator_1.Min)(0, { message: 'Base price cannot be negative' }),
    __metadata("design:type", Number)
], Service.prototype, "basePrice", void 0);
__decorate([
    (0, typeorm_1.Column)('int', { nullable: true, name: 'duration_minutes' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)({}, { message: 'Duration must be a valid number' }),
    (0, class_validator_1.Min)(15, { message: 'Minimum service duration is 15 minutes' }),
    (0, class_validator_1.Max)(8640, { message: 'Maximum service duration is 6 days' }),
    __metadata("design:type", Number)
], Service.prototype, "durationMinutes", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 500, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.Length)(5, 500, { message: 'Location must be between 5 and 500 characters' }),
    __metadata("design:type", String)
], Service.prototype, "location", void 0);
__decorate([
    (0, typeorm_1.Column)('boolean', { default: false }),
    __metadata("design:type", Boolean)
], Service.prototype, "featured", void 0);
__decorate([
    (0, typeorm_1.Column)('boolean', { default: true, name: 'is_available' }),
    __metadata("design:type", Boolean)
], Service.prototype, "isAvailable", void 0);
__decorate([
    (0, typeorm_1.Column)('int', { default: 0, name: 'views_count' }),
    __metadata("design:type", Number)
], Service.prototype, "viewsCount", void 0);
__decorate([
    (0, typeorm_1.Column)('int', { default: 0, name: 'bookings_count' }),
    __metadata("design:type", Number)
], Service.prototype, "bookingsCount", void 0);
__decorate([
    (0, typeorm_1.Column)('decimal', { precision: 3, scale: 2, default: 0, name: 'average_rating' }),
    __metadata("design:type", Number)
], Service.prototype, "averageRating", void 0);
__decorate([
    (0, typeorm_1.Column)('int', { default: 0, name: 'reviews_count' }),
    __metadata("design:type", Number)
], Service.prototype, "reviewsCount", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at' }),
    __metadata("design:type", Date)
], Service.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at' }),
    __metadata("design:type", Date)
], Service.prototype, "updatedAt", void 0);
exports.Service = Service = __decorate([
    (0, typeorm_1.Entity)('services'),
    (0, typeorm_1.Index)(['status', 'featured']),
    (0, typeorm_1.Index)(['categoryId', 'status']),
    (0, typeorm_1.Index)(['providerId', 'status'])
], Service);
//# sourceMappingURL=Service.js.map