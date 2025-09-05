export const serviceCategories = {
  "premium-home": {
    id: "premium-home",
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
        features: ["24/7 Emergency", "Licensed Professionals", "1-Year Warranty", "Free Estimates"],
        image: "/images/plumbing.jpg"
      },
      {
        id: "electrical",
        name: "Electrical Services",
        description: "Complete electrical solutions from repairs to installations",
        price: "$80 - $120/hour",
        rating: 4.9,
        features: ["Certified Electricians", "Safety Guaranteed", "Code Compliant", "Same Day Service"],
        image: "/images/electrical.jpg"
      },
      {
        id: "hvac",
        name: "HVAC Services",
        description: "Heating, ventilation, and air conditioning services",
        price: "$90 - $160/hour",
        rating: 4.7,
        features: ["Energy Efficient", "All Brands", "Maintenance Plans", "Emergency Repairs"],
        image: "/images/hvac.jpg"
      },
      {
        id: "cleaning",
        name: "House Cleaning",
        description: "Professional deep cleaning and regular maintenance",
        price: "$100 - $200/session",
        rating: 4.8,
        features: ["Eco-Friendly Products", "Background Checked", "Insured", "Flexible Scheduling"],
        image: "/images/cleaning.jpg"
      },
      {
        id: "landscaping",
        name: "Landscaping & Gardening",
        description: "Complete lawn care and landscape design services",
        price: "$50 - $100/hour",
        rating: 4.6,
        features: ["Seasonal Maintenance", "Design Consultation", "Organic Options", "Equipment Included"],
        image: "/images/landscaping.jpg"
      }
    ]
  },
  
  "instant-pro": {
    id: "instant-pro",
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
        features: ["Same Day", "Multi-Skilled", "Own Tools", "Quick Response"],
        image: "/images/handyman.jpg"
      },
      {
        id: "locksmith",
        name: "Emergency Locksmith",
        description: "24/7 lockout assistance and security services",
        price: "$80 - $150/call",
        rating: 4.9,
        features: ["24/7 Available", "15-Min Response", "Licensed", "All Lock Types"],
        image: "/images/locksmith.jpg"
      },
      {
        id: "appliance-repair",
        name: "Appliance Repair",
        description: "Fast repairs for all major home appliances",
        price: "$70 - $120/hour",
        rating: 4.6,
        features: ["Same Day", "All Brands", "Parts Included", "90-Day Warranty"],
        image: "/images/appliance.jpg"
      },
      {
        id: "pest-control",
        name: "Pest Control",
        description: "Immediate pest elimination and prevention services",
        price: "$150 - $300/treatment",
        rating: 4.8,
        features: ["Same Day", "Eco-Safe", "Guaranteed Results", "Follow-up Included"],
        image: "/images/pest.jpg"
      }
    ]
  },

  "strategic-consulting": {
    id: "strategic-consulting",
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
        features: ["Market Analysis", "ROI Planning", "Growth Roadmap", "Implementation Support"],
        image: "/images/strategy.jpg"
      },
      {
        id: "financial-consulting",
        name: "Financial Consulting",
        description: "Financial planning, budgeting, and investment advice",
        price: "$150 - $350/hour",
        rating: 4.8,
        features: ["Financial Planning", "Risk Assessment", "Investment Strategy", "Tax Optimization"],
        image: "/images/finance.jpg"
      },
      {
        id: "marketing-strategy",
        name: "Marketing Strategy",
        description: "Digital marketing and brand development strategies",
        price: "$180 - $400/hour",
        rating: 4.7,
        features: ["Brand Strategy", "Digital Marketing", "Campaign Planning", "Analytics Setup"],
        image: "/images/marketing.jpg"
      },
      {
        id: "operations-consulting",
        name: "Operations Consulting",
        description: "Process optimization and operational efficiency",
        price: "$220 - $450/hour",
        rating: 4.8,
        features: ["Process Mapping", "Efficiency Analysis", "Automation", "Quality Systems"],
        image: "/images/operations.jpg"
      }
    ]
  },

  "technical-audits": {
    id: "technical-audits",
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
        features: ["Vulnerability Scan", "Penetration Testing", "Compliance Check", "Security Report"],
        image: "/images/security.jpg"
      },
      {
        id: "code-review",
        name: "Code Review & Analysis",
        description: "Professional code auditing and quality assessment",
        price: "$150 - $300/hour",
        rating: 4.8,
        features: ["Code Quality", "Security Review", "Performance Analysis", "Best Practices"],
        image: "/images/code-review.jpg"
      },
      {
        id: "infrastructure-audit",
        name: "IT Infrastructure Audit",
        description: "Complete IT infrastructure assessment and optimization",
        price: "$400 - $1000/audit",
        rating: 4.7,
        features: ["Network Analysis", "Performance Review", "Security Assessment", "Optimization Plan"],
        image: "/images/infrastructure.jpg"
      },
      {
        id: "compliance-audit",
        name: "Compliance Audit",
        description: "Regulatory compliance assessment and documentation",
        price: "$250 - $600/audit",
        rating: 4.8,
        features: ["Regulatory Review", "Documentation", "Gap Analysis", "Remediation Plan"],
        image: "/images/compliance.jpg"
      }
    ]
  },

  "digital-elite": {
    id: "digital-elite",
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
        features: ["Custom Development", "Scalable Solutions", "Modern Tech Stack", "Ongoing Support"],
        image: "/images/web-dev.jpg"
      },
      {
        id: "mobile-development",
        name: "Mobile App Development",
        description: "Native and cross-platform mobile applications",
        price: "$120 - $300/hour",
        rating: 4.8,
        features: ["iOS & Android", "Cross-Platform", "App Store Optimization", "Maintenance"],
        image: "/images/mobile-dev.jpg"
      },
      {
        id: "cloud-solutions",
        name: "Cloud Solutions",
        description: "Cloud architecture, migration, and optimization services",
        price: "$150 - $350/hour",
        rating: 4.9,
        features: ["Cloud Migration", "Architecture Design", "Cost Optimization", "Security"],
        image: "/images/cloud.jpg"
      },
      {
        id: "ai-ml-consulting",
        name: "AI/ML Consulting",
        description: "Artificial intelligence and machine learning solutions",
        price: "$200 - $500/hour",
        rating: 4.9,
        features: ["AI Strategy", "ML Models", "Data Analysis", "Implementation"],
        image: "/images/ai-ml.jpg"
      },
      {
        id: "digital-transformation",
        name: "Digital Transformation",
        description: "Complete digital transformation consulting and implementation",
        price: "$250 - $600/hour",
        rating: 4.8,
        features: ["Strategy Planning", "Technology Integration", "Change Management", "Training"],
        image: "/images/digital-transform.jpg"
      }
    ]
  }
};

export const getAllServices = () => {
  const allServices = [];
  Object.values(serviceCategories).forEach(category => {
    category.services.forEach(service => {
      allServices.push({
        ...service,
        categoryId: category.id,
        categoryTitle: category.title,
        categoryIcon: category.icon,
        categoryColor: category.color
      });
    });
  });
  return allServices;
};

export const getServicesByCategory = (categoryId) => {
  const category = serviceCategories[categoryId];
  return category ? category.services : [];
};

export const getServiceById = (serviceId) => {
  const allServices = getAllServices();
  return allServices.find(service => service.id === serviceId);
};