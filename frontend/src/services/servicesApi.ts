/**
 * Expert Near - Services API
 * Handles service categories and services data from backend
 */

import { GET, POST, PUT, DELETE, PATCH } from './api';

export interface ServiceCategory {
  id: string;
  slug: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  serviceCount?: number;
  services?: Service[];
}

export interface Service {
  id: string;
  name: string;
  description: string;
  price: string;
  rating: number;
  features: string[];
  image?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
}

class ServicesAPI {
  private readonly basePath = '/api/v1';

  // === SERVICE CATEGORIES ===

  /**
   * Get all service categories with their services
   */
  async getServiceCategories(): Promise<ServiceCategory[]> {
    try {
      const response = await GET<{
        success: boolean;
        data: ServiceCategory[];
        message?: string;
      }>(`${this.basePath}/categories`);
      
      // If API returns empty data, provide fallback
      if (response.data && Array.isArray(response.data) && response.data.length === 0) {
        console.log('API returned empty categories, using fallback data');
        return this.getFallbackCategories();
      }
      
      return response.data || [];
    } catch (error) {
      console.error('Failed to fetch service categories:', error);
      // Fallback to static data if API fails
      return this.getFallbackCategories();
    }
  }

  /**
   * Get featured service categories
   */
  async getFeaturedCategories(): Promise<ServiceCategory[]> {
    try {
      const response = await GET<ApiResponse<ServiceCategory[]>>(`${this.basePath}/categories/featured`);
      return response.data;
    } catch (error) {
      console.error('Failed to fetch featured categories:', error);
      return this.getFallbackCategories();
    }
  }

  /**
   * Get single category by ID
   */
  async getCategoryById(id: string): Promise<ServiceCategory> {
    try {
      const response = await GET<ApiResponse<ServiceCategory>>(`${this.basePath}/categories/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Failed to fetch category ${id}:`, error);
      throw error;
    }
  }

  /**
   * Get category by slug
   */
  async getCategoryBySlug(slug: string): Promise<ServiceCategory> {
    try {
      const response = await GET<ApiResponse<ServiceCategory>>(`${this.basePath}/categories/${slug}/by-slug`);
      return response.data;
    } catch (error) {
      console.error(`Failed to fetch category ${slug}:`, error);
      throw error;
    }
  }

  /**
   * Get services in a specific category
   */
  async getCategoryServices(
    categoryId: string, 
    options: {
      page?: number;
      limit?: number;
      sort?: 'popularity' | 'price_low' | 'price_high' | 'rating' | 'newest';
    } = {}
  ): Promise<{
    services: Service[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      pages: number;
    };
  }> {
    try {
      const queryParams = new URLSearchParams();
      Object.entries(options).forEach(([key, value]) => {
        if (value !== undefined) {
          queryParams.append(key, value.toString());
        }
      });

      const response = await GET<ApiResponse<{
        services: Service[];
        pagination: any;
      }>>(`${this.basePath}/categories/${categoryId}/services?${queryParams.toString()}`);
      return response.data;
    } catch (error) {
      console.error(`Failed to fetch services for category ${categoryId}:`, error);
      throw error;
    }
  }

  // === SERVICES ===

  /**
   * Get all services with filters
   */
  async getServices(filters: {
    category?: string;
    location?: string;
    priceRange?: [number, number];
    rating?: number;
    featured?: boolean;
    page?: number;
    limit?: number;
  } = {}): Promise<{
    services: Service[];
    pagination: any;
    filters: any;
  }> {
    try {
      const queryParams = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          if (Array.isArray(value)) {
            queryParams.append(key, value.join(','));
          } else {
            queryParams.append(key, value.toString());
          }
        }
      });

      const response = await GET<{
        success: boolean;
        data: Service[];
        pagination: any;
      }>(`${this.basePath}/services?${queryParams.toString()}`);
      return {
        services: response.data,
        pagination: response.pagination,
        filters: {} // Not implemented yet
      };
    } catch (error) {
      console.error('Failed to fetch services:', error);
      throw error;
    }
  }

  /**
   * Get featured services
   */
  async getFeaturedServices(): Promise<Service[]> {
    try {
      const response = await GET<{
        success: boolean;
        data: Service[];
      }>(`${this.basePath}/services/featured`);
      return response.data;
    } catch (error) {
      console.error('Failed to fetch featured services:', error);
      return [];
    }
  }

  /**
   * Get popular services
   */
  async getPopularServices(): Promise<Service[]> {
    try {
      const response = await GET<ApiResponse<Service[]>>(`${this.basePath}/services/popular`);
      return response.data;
    } catch (error) {
      console.error('Failed to fetch popular services:', error);
      return [];
    }
  }

  /**
   * Get service by ID
   */
  async getServiceById(id: string): Promise<Service> {
    try {
      const response = await GET<ApiResponse<Service>>(`${this.basePath}/services/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Failed to fetch service ${id}:`, error);
      throw error;
    }
  }

  /**
   * Search services
   */
  async searchServices(query: {
    q?: string;
    location?: string;
    category?: string;
    priceMin?: number;
    priceMax?: number;
    rating?: number;
    page?: number;
    limit?: number;
  }): Promise<{
    services: Service[];
    pagination: any;
    suggestions: string[];
  }> {
    try {
      const queryParams = new URLSearchParams();
      Object.entries(query).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          queryParams.append(key, value.toString());
        }
      });

      const response = await GET<ApiResponse<{
        services: Service[];
        pagination: any;
        suggestions: string[];
      }>>(`${this.basePath}/services/search?${queryParams.toString()}`);
      return response.data;
    } catch (error) {
      console.error('Failed to search services:', error);
      throw error;
    }
  }

  // === ADMIN OPERATIONS ===

  /**
   * Create new category (Admin only)
   */
  async createCategory(categoryData: Partial<ServiceCategory>): Promise<ServiceCategory> {
    const response = await POST<ApiResponse<ServiceCategory>>(`${this.basePath}/categories`, categoryData);
    return response.data;
  }

  /**
   * Update category (Admin only)
   */
  async updateCategory(id: string, categoryData: Partial<ServiceCategory>): Promise<ServiceCategory> {
    const response = await PUT<ApiResponse<ServiceCategory>>(`${this.basePath}/categories/${id}`, categoryData);
    return response.data;
  }

  /**
   * Delete category (Admin only)
   */
  async deleteCategory(id: string): Promise<void> {
    await DELETE(`${this.basePath}/categories/${id}`);
  }

  /**
   * Create new service (Admin/Expert only)
   */
  async createService(serviceData: Partial<Service>): Promise<Service> {
    const response = await POST<ApiResponse<Service>>(`${this.basePath}/services`, serviceData);
    return response.data;
  }

  /**
   * Update service (Owner/Admin only)
   */
  async updateService(id: string, serviceData: Partial<Service>): Promise<Service> {
    const response = await PUT<ApiResponse<Service>>(`${this.basePath}/services/${id}`, serviceData);
    return response.data;
  }

  /**
   * Delete service (Owner/Admin only)
   */
  async deleteService(id: string): Promise<void> {
    await DELETE(`${this.basePath}/services/${id}`);
  }

  // === FALLBACK DATA ===

  /**
   * Fallback categories when API is unavailable
   */
  private getFallbackCategories(): ServiceCategory[] {
    return [
      {
        id: "premium-home",
        slug: "premium-home",
        title: "Premium Home Services",
        description: "Professional services delivered right to your doorstep",
        icon: "🏠",
        color: "from-blue-500 to-purple-600",
        services: [
          {
            id: "plumbing",
            name: "Plumbing Services",
            description: "Professional plumbing repairs, installations, and maintenance",
            price: "$75 - $150/hour",
            rating: 4.8,
            features: ["24/7 Emergency", "Licensed Professionals", "1-Year Warranty", "Free Estimates"]
          },
          {
            id: "electrical",
            name: "Electrical Services",
            description: "Complete electrical solutions from repairs to installations",
            price: "$80 - $120/hour",
            rating: 4.9,
            features: ["Certified Electricians", "Safety Guaranteed", "Code Compliant", "Same Day Service"]
          },
          {
            id: "hvac",
            name: "HVAC Services",
            description: "Heating, ventilation, and air conditioning services",
            price: "$90 - $160/hour",
            rating: 4.7,
            features: ["Energy Efficient", "All Brands", "Maintenance Plans", "Emergency Repairs"]
          },
          {
            id: "cleaning",
            name: "House Cleaning",
            description: "Professional deep cleaning and regular maintenance",
            price: "$100 - $200/session",
            rating: 4.8,
            features: ["Eco-Friendly Products", "Background Checked", "Insured", "Flexible Scheduling"]
          },
          {
            id: "landscaping",
            name: "Landscaping & Gardening",
            description: "Complete lawn care and landscape design services",
            price: "$50 - $100/hour",
            rating: 4.6,
            features: ["Seasonal Maintenance", "Design Consultation", "Organic Options", "Equipment Included"]
          }
        ]
      },
      {
        id: "instant-pro",
        slug: "instant-pro",
        title: "Instant Pro Support",
        description: "Get immediate help from verified professionals",
        icon: "⚡",
        color: "from-orange-500 to-red-600",
        services: [
          {
            id: "handyman",
            name: "Handyman Services",
            description: "Quick fixes and small repairs around your home",
            price: "$60 - $90/hour",
            rating: 4.7,
            features: ["Same Day", "Multi-Skilled", "Own Tools", "Quick Response"]
          },
          {
            id: "locksmith",
            name: "Emergency Locksmith",
            description: "24/7 lockout assistance and security services",
            price: "$80 - $150/call",
            rating: 4.9,
            features: ["24/7 Available", "15-Min Response", "Licensed", "All Lock Types"]
          },
          {
            id: "appliance-repair",
            name: "Appliance Repair",
            description: "Fast repairs for all major home appliances",
            price: "$70 - $120/hour",
            rating: 4.6,
            features: ["Same Day", "All Brands", "Parts Included", "90-Day Warranty"]
          },
          {
            id: "pest-control",
            name: "Pest Control",
            description: "Immediate pest elimination and prevention services",
            price: "$150 - $300/treatment",
            rating: 4.8,
            features: ["Same Day", "Eco-Safe", "Guaranteed Results", "Follow-up Included"]
          }
        ]
      },
      {
        id: "strategic-consulting",
        slug: "strategic-consulting",
        title: "Strategic Consulting",
        description: "Expert business consulting and strategic planning",
        icon: "📊",
        color: "from-green-500 to-teal-600",
        services: [
          {
            id: "business-strategy",
            name: "Business Strategy Development",
            description: "Comprehensive business planning and growth strategies",
            price: "$200 - $500/hour",
            rating: 4.9,
            features: ["Market Analysis", "ROI Planning", "Growth Roadmap", "Implementation Support"]
          },
          {
            id: "financial-consulting",
            name: "Financial Consulting",
            description: "Financial planning, budgeting, and investment advice",
            price: "$150 - $350/hour",
            rating: 4.8,
            features: ["Financial Planning", "Risk Assessment", "Investment Strategy", "Tax Optimization"]
          },
          {
            id: "marketing-strategy",
            name: "Marketing Strategy",
            description: "Digital marketing and brand development strategies",
            price: "$180 - $400/hour",
            rating: 4.7,
            features: ["Brand Strategy", "Digital Marketing", "Campaign Planning", "Analytics Setup"]
          },
          {
            id: "operations-consulting",
            name: "Operations Consulting",
            description: "Process optimization and operational efficiency",
            price: "$220 - $450/hour",
            rating: 4.8,
            features: ["Process Mapping", "Efficiency Analysis", "Automation", "Quality Systems"]
          }
        ]
      },
      {
        id: "technical-audits",
        slug: "technical-audits",
        title: "Technical Audits",
        description: "Professional technical assessments and security audits",
        icon: "🔍",
        color: "from-purple-500 to-pink-600",
        services: [
          {
            id: "security-audit",
            name: "Cybersecurity Audit",
            description: "Comprehensive security assessment and vulnerability testing",
            price: "$300 - $800/audit",
            rating: 4.9,
            features: ["Vulnerability Scan", "Penetration Testing", "Compliance Check", "Security Report"]
          },
          {
            id: "code-review",
            name: "Code Review & Analysis",
            description: "Professional code auditing and quality assessment",
            price: "$150 - $300/hour",
            rating: 4.8,
            features: ["Code Quality", "Security Review", "Performance Analysis", "Best Practices"]
          },
          {
            id: "infrastructure-audit",
            name: "IT Infrastructure Audit",
            description: "Complete IT infrastructure assessment and optimization",
            price: "$400 - $1000/audit",
            rating: 4.7,
            features: ["Network Analysis", "Performance Review", "Security Assessment", "Optimization Plan"]
          },
          {
            id: "compliance-audit",
            name: "Compliance Audit",
            description: "Regulatory compliance assessment and documentation",
            price: "$250 - $600/audit",
            rating: 4.8,
            features: ["Regulatory Review", "Documentation", "Gap Analysis", "Remediation Plan"]
          }
        ]
      },
      {
        id: "digital-elite",
        slug: "digital-elite",
        title: "Digital Elite Services",
        description: "Premium digital transformation and technology solutions",
        icon: "💎",
        color: "from-indigo-500 to-purple-700",
        services: [
          {
            id: "web-development",
            name: "Premium Web Development",
            description: "Custom web applications and enterprise solutions",
            price: "$100 - $250/hour",
            rating: 4.9,
            features: ["Custom Development", "Scalable Solutions", "Modern Tech Stack", "Ongoing Support"]
          },
          {
            id: "mobile-development",
            name: "Mobile App Development",
            description: "Native and cross-platform mobile applications",
            price: "$120 - $300/hour",
            rating: 4.8,
            features: ["iOS & Android", "Cross-Platform", "App Store Optimization", "Maintenance"]
          },
          {
            id: "cloud-solutions",
            name: "Cloud Solutions",
            description: "Cloud architecture, migration, and optimization services",
            price: "$150 - $350/hour",
            rating: 4.9,
            features: ["Cloud Migration", "Architecture Design", "Cost Optimization", "Security"]
          },
          {
            id: "ai-ml-consulting",
            name: "AI/ML Consulting",
            description: "Artificial intelligence and machine learning solutions",
            price: "$200 - $500/hour",
            rating: 4.9,
            features: ["AI Strategy", "ML Models", "Data Analysis", "Implementation"]
          },
          {
            id: "digital-transformation",
            name: "Digital Transformation",
            description: "Complete digital transformation consulting and implementation",
            price: "$250 - $600/hour",
            rating: 4.8,
            features: ["Strategy Planning", "Technology Integration", "Change Management", "Training"]
          }
        ]
      }
    ];
  }
}

// Export singleton instance
export const servicesAPI = new ServicesAPI();
export default servicesAPI;