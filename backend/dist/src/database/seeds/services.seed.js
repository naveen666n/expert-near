"use strict";
/**
 * Expert Near - Sample Services Seed Data
 * Premium sample services for demonstration
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.sampleServicesData = exports.clearServices = exports.seedServices = void 0;
const connection_1 = require("../connection");
const Service_1 = require("../../models/Service");
const ServiceCategory_1 = require("../../models/ServiceCategory");
const ExpertProfile_1 = require("../../models/ExpertProfile");
const User_1 = require("../../models/User");
const sampleServicesData = [
    // Premium Home Services
    {
        categorySlug: 'premium-home-services',
        expertEmail: 'expert1@example.com', // Will be created if doesn't exist
        title: 'Luxury Home Interior Design Consultation',
        slug: 'luxury-home-interior-design-consultation',
        description: 'Transform your living space with premium interior design expertise. Our certified designers will assess your home, understand your style preferences, and create a comprehensive design plan that reflects luxury and sophistication.',
        short_description: 'Premium interior design consultation for luxury homes',
        service_type: Service_1.ServiceType.ON_SITE,
        pricing_type: Service_1.PricingType.HOURLY,
        base_price: null,
        hourly_rate: 150,
        minimum_charge: 300,
        estimated_duration: 2,
        duration_unit: Service_1.DurationUnit.HOURS,
        is_bookable: true,
        requires_consultation: false,
        auto_accept_booking: false,
        advance_booking_hours: 48,
        included_features: [
            'Comprehensive space assessment',
            'Style preference consultation',
            'Custom design plan',
            '3D visualization concepts',
            'Material and color recommendations'
        ],
        service_tags: ['interior-design', 'luxury', 'consultation', 'home-improvement'],
        is_featured: true,
        is_premium: true,
        status: Service_1.ServiceStatus.ACTIVE
    },
    {
        categorySlug: 'premium-home-services',
        expertEmail: 'expert2@example.com',
        title: 'Smart Home Automation Setup',
        slug: 'smart-home-automation-setup',
        description: 'Complete smart home automation installation and configuration. We integrate lighting, security, climate control, and entertainment systems into a seamless, intelligent home ecosystem.',
        short_description: 'Professional smart home automation installation',
        service_type: Service_1.ServiceType.ON_SITE,
        pricing_type: Service_1.PricingType.FIXED,
        base_price: 800,
        hourly_rate: null,
        minimum_charge: 800,
        estimated_duration: 6,
        duration_unit: Service_1.DurationUnit.HOURS,
        is_bookable: true,
        requires_consultation: true,
        auto_accept_booking: false,
        advance_booking_hours: 72,
        included_features: [
            'Smart lighting installation',
            'Security system integration',
            'Climate control setup',
            'Voice assistant configuration',
            '6-month warranty'
        ],
        service_tags: ['smart-home', 'automation', 'technology', 'installation'],
        is_featured: true,
        is_premium: true,
        status: Service_1.ServiceStatus.ACTIVE
    },
    // Instant Pro Services
    {
        categorySlug: 'instant-pro-services',
        expertEmail: 'expert3@example.com',
        title: 'Emergency Appliance Repair',
        slug: 'emergency-appliance-repair',
        description: 'Fast, reliable repair services for all major home appliances. Our certified technicians are available for same-day emergency repairs with a satisfaction guarantee.',
        short_description: 'Same-day emergency appliance repairs',
        service_type: Service_1.ServiceType.ON_SITE,
        pricing_type: Service_1.PricingType.HOURLY,
        base_price: null,
        hourly_rate: 90,
        minimum_charge: 120,
        estimated_duration: 1,
        duration_unit: Service_1.DurationUnit.HOURS,
        is_bookable: true,
        requires_consultation: false,
        auto_accept_booking: true,
        advance_booking_hours: 4,
        included_features: [
            'Same-day service',
            'All major appliances',
            'Diagnostic included',
            '90-day parts warranty',
            'Certified technicians'
        ],
        service_tags: ['appliance-repair', 'emergency', 'same-day', 'warranty'],
        is_featured: true,
        is_popular: true,
        status: Service_1.ServiceStatus.ACTIVE
    },
    // Expert Consultation
    {
        categorySlug: 'expert-consultation',
        expertEmail: 'expert4@example.com',
        title: 'Business Strategy Consultation',
        slug: 'business-strategy-consultation',
        description: 'One-on-one business strategy sessions with experienced consultants. Get actionable insights for growth, operations optimization, and strategic decision-making.',
        short_description: 'Professional business strategy consulting',
        service_type: Service_1.ServiceType.REMOTE,
        pricing_type: Service_1.PricingType.HOURLY,
        base_price: null,
        hourly_rate: 200,
        minimum_charge: 200,
        estimated_duration: 1,
        duration_unit: Service_1.DurationUnit.HOURS,
        is_bookable: true,
        requires_consultation: false,
        auto_accept_booking: false,
        advance_booking_hours: 24,
        included_features: [
            'Strategic analysis',
            'Growth recommendations',
            'Market assessment',
            'Action plan delivery',
            'Follow-up support'
        ],
        service_tags: ['business-consulting', 'strategy', 'growth', 'remote'],
        is_featured: true,
        is_premium: true,
        status: Service_1.ServiceStatus.ACTIVE
    },
    // Digital Elite Services
    {
        categorySlug: 'digital-elite-services',
        expertEmail: 'expert5@example.com',
        title: 'Custom Web Application Development',
        slug: 'custom-web-application-development',
        description: 'Full-stack web application development using modern technologies. From concept to deployment, we create scalable, secure, and user-friendly web applications.',
        short_description: 'Professional web application development',
        service_type: Service_1.ServiceType.REMOTE,
        pricing_type: Service_1.PricingType.PACKAGE,
        base_price: 2500,
        hourly_rate: null,
        minimum_charge: 2500,
        estimated_duration: 2,
        duration_unit: Service_1.DurationUnit.WEEKS,
        is_bookable: true,
        requires_consultation: true,
        auto_accept_booking: false,
        advance_booking_hours: 48,
        included_features: [
            'Custom design & development',
            'Responsive mobile design',
            'Database integration',
            'Security implementation',
            '3 months support'
        ],
        service_tags: ['web-development', 'full-stack', 'custom', 'scalable'],
        is_featured: true,
        is_premium: true,
        is_trending: true,
        status: Service_1.ServiceStatus.ACTIVE
    },
    // Home Cleaning & Maintenance
    {
        categorySlug: 'home-cleaning-maintenance',
        expertEmail: 'expert6@example.com',
        title: 'Deep House Cleaning Service',
        slug: 'deep-house-cleaning-service',
        description: 'Comprehensive deep cleaning service for your entire home. Our professional team uses eco-friendly products and thorough techniques for a spotless result.',
        short_description: 'Professional deep house cleaning',
        service_type: Service_1.ServiceType.ON_SITE,
        pricing_type: Service_1.PricingType.FIXED,
        base_price: 180,
        hourly_rate: null,
        minimum_charge: 180,
        estimated_duration: 4,
        duration_unit: Service_1.DurationUnit.HOURS,
        is_bookable: true,
        requires_consultation: false,
        auto_accept_booking: true,
        advance_booking_hours: 24,
        included_features: [
            'All rooms deep cleaned',
            'Eco-friendly products',
            'Kitchen & bathroom focus',
            'Window cleaning included',
            'Satisfaction guaranteed'
        ],
        service_tags: ['house-cleaning', 'deep-clean', 'eco-friendly', 'professional'],
        is_featured: true,
        is_popular: true,
        status: Service_1.ServiceStatus.ACTIVE
    },
    // Personal Training & Wellness
    {
        categorySlug: 'personal-training-wellness',
        expertEmail: 'expert7@example.com',
        title: 'Personal Fitness Training Sessions',
        slug: 'personal-fitness-training-sessions',
        description: 'Customized fitness training sessions tailored to your goals and fitness level. Available both in-person and online with comprehensive workout plans.',
        short_description: 'Personalized fitness training',
        service_type: Service_1.ServiceType.HYBRID,
        pricing_type: Service_1.PricingType.HOURLY,
        base_price: null,
        hourly_rate: 75,
        minimum_charge: 75,
        estimated_duration: 1,
        duration_unit: Service_1.DurationUnit.HOURS,
        is_bookable: true,
        requires_consultation: true,
        auto_accept_booking: false,
        advance_booking_hours: 12,
        included_features: [
            'Customized workout plan',
            'Progress tracking',
            'Nutrition guidance',
            'Flexible scheduling',
            'Online or in-person'
        ],
        service_tags: ['personal-training', 'fitness', 'wellness', 'custom-plan'],
        is_featured: true,
        status: Service_1.ServiceStatus.ACTIVE
    }
];
exports.sampleServicesData = sampleServicesData;
const seedServices = async () => {
    try {
        console.log('🌱 Seeding sample services...');
        const serviceRepository = connection_1.AppDataSource.getRepository(Service_1.Service);
        const categoryRepository = connection_1.AppDataSource.getRepository(ServiceCategory_1.ServiceCategory);
        const userRepository = connection_1.AppDataSource.getRepository(User_1.User);
        const expertRepository = connection_1.AppDataSource.getRepository(ExpertProfile_1.ExpertProfile);
        for (const serviceData of sampleServicesData) {
            // Check if service already exists
            const existingService = await serviceRepository.findOne({
                where: { slug: serviceData.slug }
            });
            if (existingService) {
                console.log(`⏭️  Service already exists: ${serviceData.title}`);
                continue;
            }
            // Find category
            const category = await categoryRepository.findOne({
                where: { slug: serviceData.categorySlug }
            });
            if (!category) {
                console.log(`❌ Category not found: ${serviceData.categorySlug}, skipping service: ${serviceData.title}`);
                continue;
            }
            // Find or create expert user
            let user = await userRepository.findOne({
                where: { email: serviceData.expertEmail }
            });
            if (!user) {
                // Create sample expert user
                const userName = serviceData.expertEmail.split('@')[0];
                user = userRepository.create({
                    email: serviceData.expertEmail,
                    password_hash: '$2b$10$hashedpassword', // In real app, hash properly
                    first_name: `Expert ${userName}`,
                    last_name: 'Professional',
                    role: User_1.UserRole.EXPERT,
                    is_verified: true,
                    status: 'active',
                    created_at: new Date(),
                    updated_at: new Date()
                });
                await userRepository.save(user);
                console.log(`👤 Created expert user: ${user.email}`);
            }
            // Find or create expert profile
            let expertProfile = await expertRepository.findOne({
                where: { user_id: user.id }
            });
            if (!expertProfile) {
                expertProfile = expertRepository.create({
                    user_id: user.id,
                    business_name: `${user.first_name} ${user.last_name} Services`,
                    professional_title: 'Professional Service Provider',
                    experience_years: Math.floor(Math.random() * 10) + 3,
                    hourly_rate: serviceData.hourly_rate || 100,
                    service_radius: 25,
                    service_city: 'Sample City',
                    service_state: 'Sample State',
                    service_country: 'United States',
                    is_verified: true,
                    is_available: true,
                    average_rating: 4.5 + Math.random() * 0.5, // Random rating between 4.5-5.0
                    total_reviews: Math.floor(Math.random() * 50) + 10,
                    total_bookings: Math.floor(Math.random() * 100) + 20,
                    response_time_hours: Math.floor(Math.random() * 4) + 1,
                    completion_rate: 95 + Math.random() * 5, // 95-100%
                    created_at: new Date(),
                    updated_at: new Date()
                });
                await expertRepository.save(expertProfile);
                console.log(`👨‍💼 Created expert profile for: ${user.email}`);
            }
            // Create service
            const service = serviceRepository.create({
                ...serviceData,
                expert_id: expertProfile.id,
                category_id: category.id,
                average_rating: 4.0 + Math.random() * 1.0, // Random rating 4.0-5.0
                total_reviews: Math.floor(Math.random() * 30) + 5,
                total_bookings: Math.floor(Math.random() * 50) + 10,
                completed_bookings: Math.floor(Math.random() * 40) + 8,
                view_count: Math.floor(Math.random() * 200) + 50,
                inquiry_count: Math.floor(Math.random() * 20) + 5,
                created_at: new Date(),
                updated_at: new Date()
            });
            // Generate slug if not provided
            if (!service.slug) {
                service.generateSlug();
            }
            await serviceRepository.save(service);
            console.log(`✅ Created service: ${service.title}`);
        }
        console.log('🎉 Sample services seeded successfully!');
    }
    catch (error) {
        console.error('❌ Error seeding services:', error);
        throw error;
    }
};
exports.seedServices = seedServices;
const clearServices = async () => {
    try {
        console.log('🗑️  Clearing sample services...');
        const serviceRepository = connection_1.AppDataSource.getRepository(Service_1.Service);
        await serviceRepository.clear();
        console.log('✅ Sample services cleared!');
    }
    catch (error) {
        console.error('❌ Error clearing services:', error);
        throw error;
    }
};
exports.clearServices = clearServices;
//# sourceMappingURL=services.seed.js.map