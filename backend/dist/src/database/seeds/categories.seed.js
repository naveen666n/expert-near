"use strict";
/**
 * Expert Near - Service Categories Seed Data
 * Premium categories matching frontend design patterns
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.categoriesData = exports.clearCategories = exports.seedCategories = void 0;
const connection_1 = require("../connection");
const ServiceCategory_1 = require("../../models/ServiceCategory");
const categoriesData = [
    // Premium Home Services
    {
        name: 'Premium Home Services',
        slug: 'premium-home-services',
        description: 'Luxury home maintenance and improvement services for discerning homeowners',
        short_description: 'Premium home care and luxury services',
        icon: '🏠',
        color: 'from-blue-500 to-purple-600',
        category_type: ServiceCategory_1.CategoryType.PREMIUM_HOME,
        is_premium: true,
        is_featured: true,
        is_popular: true,
        sort_order: 1,
        price_range_min: 200,
        price_range_max: 2000,
        price_display: 'From $200',
        commission_rate: 8.0,
        requires_location: true,
        supports_online_service: false
    },
    // Instant Pro Services  
    {
        name: 'Instant Pro Services',
        slug: 'instant-pro-services',
        description: 'Quick, professional services available on-demand',
        short_description: 'Fast professional services',
        icon: '⚡',
        color: 'from-orange-500 to-red-600',
        category_type: ServiceCategory_1.CategoryType.INSTANT_PRO,
        is_premium: false,
        is_featured: true,
        is_trending: true,
        sort_order: 2,
        price_range_min: 50,
        price_range_max: 500,
        price_display: 'From $50',
        commission_rate: 12.0,
        requires_location: true,
        supports_online_service: false
    },
    // Expert Consultation
    {
        name: 'Expert Consultation',
        slug: 'expert-consultation',
        description: 'Professional consultations and expert advice',
        short_description: 'Professional advice and consulting',
        icon: '🧠',
        color: 'from-green-500 to-teal-600',
        category_type: ServiceCategory_1.CategoryType.EXPERT_CONSULT,
        is_premium: true,
        is_featured: true,
        is_popular: false,
        sort_order: 3,
        price_range_min: 75,
        price_range_max: 800,
        price_display: 'From $75/hour',
        commission_rate: 15.0,
        requires_location: false,
        supports_online_service: true
    },
    // Digital Elite Services
    {
        name: 'Digital Elite Services',
        slug: 'digital-elite-services',
        description: 'Premium digital and technology services',
        short_description: 'Elite digital and tech services',
        icon: '💻',
        color: 'from-purple-500 to-pink-600',
        category_type: ServiceCategory_1.CategoryType.DIGITAL_ELITE,
        is_premium: true,
        is_featured: true,
        is_trending: true,
        sort_order: 4,
        price_range_min: 100,
        price_range_max: 1500,
        price_display: 'From $100',
        commission_rate: 10.0,
        requires_location: false,
        supports_online_service: true
    },
    // Home Cleaning & Maintenance
    {
        name: 'Home Cleaning & Maintenance',
        slug: 'home-cleaning-maintenance',
        description: 'Professional home cleaning and maintenance services',
        short_description: 'Cleaning and home maintenance',
        icon: '🧹',
        color: 'from-blue-400 to-cyan-500',
        is_premium: false,
        is_featured: true,
        is_popular: true,
        sort_order: 5,
        price_range_min: 80,
        price_range_max: 400,
        price_display: 'From $80',
        commission_rate: 10.0,
        requires_location: true,
        supports_online_service: false
    },
    // Plumbing & Electrical
    {
        name: 'Plumbing & Electrical',
        slug: 'plumbing-electrical',
        description: 'Licensed plumbing and electrical repair services',
        short_description: 'Plumbing and electrical repairs',
        icon: '🔧',
        color: 'from-yellow-500 to-orange-500',
        is_premium: false,
        is_featured: true,
        is_popular: true,
        sort_order: 6,
        price_range_min: 150,
        price_range_max: 800,
        price_display: 'From $150',
        commission_rate: 8.0,
        requires_location: true,
        supports_online_service: false
    },
    // Personal Training & Wellness
    {
        name: 'Personal Training & Wellness',
        slug: 'personal-training-wellness',
        description: 'Health, fitness, and wellness services',
        short_description: 'Fitness and wellness services',
        icon: '💪',
        color: 'from-green-400 to-blue-500',
        is_premium: false,
        is_featured: true,
        is_popular: false,
        sort_order: 7,
        price_range_min: 60,
        price_range_max: 300,
        price_display: 'From $60/session',
        commission_rate: 12.0,
        requires_location: false,
        supports_online_service: true
    },
    // Beauty & Personal Care
    {
        name: 'Beauty & Personal Care',
        slug: 'beauty-personal-care',
        description: 'Professional beauty and personal care services',
        short_description: 'Beauty and grooming services',
        icon: '💄',
        color: 'from-pink-400 to-purple-500',
        is_premium: false,
        is_featured: true,
        is_popular: true,
        sort_order: 8,
        price_range_min: 40,
        price_range_max: 500,
        price_display: 'From $40',
        commission_rate: 15.0,
        requires_location: true,
        supports_online_service: false
    },
    // Tutoring & Education
    {
        name: 'Tutoring & Education',
        slug: 'tutoring-education',
        description: 'Professional tutoring and educational services',
        short_description: 'Tutoring and educational support',
        icon: '📚',
        color: 'from-indigo-400 to-purple-500',
        is_premium: false,
        is_featured: true,
        is_popular: false,
        sort_order: 9,
        price_range_min: 30,
        price_range_max: 200,
        price_display: 'From $30/hour',
        commission_rate: 18.0,
        requires_location: false,
        supports_online_service: true
    },
    // Event Planning
    {
        name: 'Event Planning',
        slug: 'event-planning',
        description: 'Professional event planning and coordination',
        short_description: 'Event planning and coordination',
        icon: '🎉',
        color: 'from-red-400 to-pink-500',
        is_premium: true,
        is_featured: false,
        is_popular: false,
        sort_order: 10,
        price_range_min: 500,
        price_range_max: 5000,
        price_display: 'From $500',
        commission_rate: 10.0,
        requires_location: true,
        supports_online_service: false
    }
];
exports.categoriesData = categoriesData;
const seedCategories = async () => {
    try {
        console.log('🌱 Seeding service categories...');
        const categoryRepository = connection_1.AppDataSource.getRepository(ServiceCategory_1.ServiceCategory);
        // Clear existing categories (optional - remove if you want to preserve existing data)
        // await categoryRepository.clear();
        for (const categoryData of categoriesData) {
            // Check if category already exists
            const existingCategory = await categoryRepository.findOne({
                where: { slug: categoryData.slug }
            });
            if (!existingCategory) {
                const category = categoryRepository.create({
                    ...categoryData,
                    status: ServiceCategory_1.CategoryStatus.ACTIVE,
                    created_at: new Date(),
                    updated_at: new Date()
                });
                await categoryRepository.save(category);
                console.log(`✅ Created category: ${category.name}`);
            }
            else {
                console.log(`⏭️  Category already exists: ${categoryData.name}`);
            }
        }
        console.log('🎉 Service categories seeded successfully!');
    }
    catch (error) {
        console.error('❌ Error seeding categories:', error);
        throw error;
    }
};
exports.seedCategories = seedCategories;
const clearCategories = async () => {
    try {
        console.log('🗑️  Clearing service categories...');
        const categoryRepository = connection_1.AppDataSource.getRepository(ServiceCategory_1.ServiceCategory);
        await categoryRepository.clear();
        console.log('✅ Service categories cleared!');
    }
    catch (error) {
        console.error('❌ Error clearing categories:', error);
        throw error;
    }
};
exports.clearCategories = clearCategories;
//# sourceMappingURL=categories.seed.js.map