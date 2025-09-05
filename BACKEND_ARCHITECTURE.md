# Expert Near - Premium Backend Architecture 🚀

## 🏗️ **System Architecture Overview**

This backend is designed to support a **premium, scalable, investor-grade platform** that matches the sophisticated frontend experience.

```
┌─────────────────────────────────────────────────────────────────┐
│                    EXPERT NEAR BACKEND                         │
├─────────────────────────────────────────────────────────────────┤
│  📱 CLIENT APPS (React, Mobile, Admin Dashboard)               │
├─────────────────────────────────────────────────────────────────┤
│  🌐 API GATEWAY (Express.js + TypeScript)                      │
│     ├── Authentication & Authorization                         │
│     ├── Rate Limiting & Security                              │
│     ├── Request Validation                                    │
│     └── API Documentation (Swagger)                           │
├─────────────────────────────────────────────────────────────────┤
│  🔧 MICROSERVICES ARCHITECTURE                                 │
│     ├── 👤 User Service (Customers, Experts, Admins)          │
│     ├── 🛠️ Service Management (Categories, Listings)          │
│     ├── 📅 Booking Engine (Scheduling, Payments)             │
│     ├── 💬 Communication Hub (Chat, Notifications)           │
│     ├── ⭐ Review & Rating System                             │
│     └── 📊 Analytics Engine                                   │
├─────────────────────────────────────────────────────────────────┤
│  💾 DATA LAYER                                                 │
│     ├── 🐘 PostgreSQL (Primary Database)                      │
│     ├── 🔍 Elasticsearch (Search & Analytics)                 │
│     ├── 🔴 Redis (Caching & Queues)                          │
│     └── 📁 File Storage (AWS S3/CloudFlare)                   │
├─────────────────────────────────────────────────────────────────┤
│  🔄 BACKGROUND SERVICES                                         │
│     ├── 📧 Email Service (SendGrid/AWS SES)                   │
│     ├── 📱 SMS Service (Twilio)                               │
│     ├── 💰 Payment Processing (Stripe)                        │
│     ├── 📍 Geolocation Services                               │
│     └── 📈 Analytics Processing                               │
└─────────────────────────────────────────────────────────────────┘
```

## 🎯 **Core Modules & APIs**

### 1. **Authentication Module** 🔐
```typescript
POST   /api/auth/register          // User registration
POST   /api/auth/login             // User login  
POST   /api/auth/logout            // User logout
POST   /api/auth/refresh-token     // Token refresh
POST   /api/auth/forgot-password   // Password reset
POST   /api/auth/verify-otp        // OTP verification
POST   /api/auth/verify-email      // Email verification
```

### 2. **User Management Module** 👥
```typescript
GET    /api/users/profile          // Get user profile
PUT    /api/users/profile          // Update profile
GET    /api/users/dashboard        // Dashboard data
POST   /api/users/upload-avatar    // Profile picture
GET    /api/users/notifications    // User notifications
PUT    /api/users/preferences      // Update preferences
```

### 3. **Service Categories Module** 🛠️
```typescript
GET    /api/services/categories    // All service categories
GET    /api/services/:id           // Service details
POST   /api/services/search        // Advanced search with filters
GET    /api/services/trending      // Trending services
GET    /api/services/recommendations // AI recommendations
```

### 4. **Expert Management Module** 👨‍🔧
```typescript
GET    /api/experts/search         // Find experts by location/service
GET    /api/experts/:id/profile    // Expert profile with ratings
GET    /api/experts/:id/portfolio  // Expert work portfolio
POST   /api/experts/register       // Expert registration
PUT    /api/experts/availability   // Update availability
GET    /api/experts/earnings       // Earnings dashboard
```

### 5. **Booking Engine Module** 📅
```typescript
POST   /api/bookings/create        // Create new booking
GET    /api/bookings/:id           // Booking details
PUT    /api/bookings/:id/status    // Update booking status
GET    /api/bookings/history       // Booking history
POST   /api/bookings/reschedule    // Reschedule booking
POST   /api/bookings/cancel        // Cancel booking
```

### 6. **Payment Module** 💰
```typescript
POST   /api/payments/create        // Create payment intent
POST   /api/payments/capture       // Capture payment
GET    /api/payments/:id/status    // Payment status
POST   /api/payments/refund        // Process refund
GET    /api/payments/history       // Payment history
```

### 7. **Reviews & Ratings Module** ⭐
```typescript
POST   /api/reviews/create         // Create review
GET    /api/reviews/:expertId      // Expert reviews
PUT    /api/reviews/:id            // Update review
DELETE /api/reviews/:id            // Delete review
GET    /api/reviews/stats          // Rating statistics
```

### 8. **Analytics Module** 📊
```typescript
GET    /api/analytics/dashboard    // Admin dashboard metrics
GET    /api/analytics/revenue      // Revenue analytics
GET    /api/analytics/users        // User growth metrics
GET    /api/analytics/services     // Service performance
POST   /api/analytics/events       // Track custom events
```

### 9. **Geolocation Module** 📍
```typescript
POST   /api/geo/search             // Geographic search
GET    /api/geo/nearby-experts     // Find nearby experts
POST   /api/geo/optimize-routes    // Route optimization
GET    /api/geo/service-areas      // Service coverage areas
```

### 10. **Communication Module** 💬
```typescript
GET    /api/chat/conversations     // User conversations
POST   /api/chat/send              // Send message
GET    /api/chat/:id/messages      // Conversation messages
POST   /api/notifications/send     // Send notification
GET    /api/notifications/history  // Notification history
```

## 🗄️ **Database Schema Design**

### **Core Tables (PostgreSQL)**

#### Users Table
```sql
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20) UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    role user_role NOT NULL DEFAULT 'customer',
    status user_status DEFAULT 'active',
    email_verified BOOLEAN DEFAULT FALSE,
    phone_verified BOOLEAN DEFAULT FALSE,
    avatar_url VARCHAR(500),
    location POINT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### Service Categories
```sql
CREATE TABLE service_categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    icon VARCHAR(50),
    color VARCHAR(20),
    price_range_min DECIMAL(10,2),
    price_range_max DECIMAL(10,2),
    is_premium BOOLEAN DEFAULT FALSE,
    sort_order INTEGER DEFAULT 0,
    status category_status DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### Services
```sql
CREATE TABLE services (
    id SERIAL PRIMARY KEY,
    category_id INTEGER REFERENCES service_categories(id),
    name VARCHAR(200) NOT NULL,
    description TEXT,
    base_price DECIMAL(10,2),
    duration_minutes INTEGER,
    requirements TEXT[],
    tags TEXT[],
    is_premium BOOLEAN DEFAULT FALSE,
    rating DECIMAL(3,2) DEFAULT 0,
    total_bookings INTEGER DEFAULT 0,
    status service_status DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### Expert Profiles
```sql
CREATE TABLE expert_profiles (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) UNIQUE,
    business_name VARCHAR(200),
    description TEXT,
    experience_years INTEGER,
    hourly_rate DECIMAL(10,2),
    service_areas TEXT[],
    skills TEXT[],
    certifications TEXT[],
    portfolio_images TEXT[],
    availability JSONB,
    rating DECIMAL(3,2) DEFAULT 0,
    total_jobs INTEGER DEFAULT 0,
    verified BOOLEAN DEFAULT FALSE,
    premium_tier expert_tier DEFAULT 'standard',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### Bookings
```sql
CREATE TABLE bookings (
    id SERIAL PRIMARY KEY,
    customer_id INTEGER REFERENCES users(id),
    expert_id INTEGER REFERENCES users(id),
    service_id INTEGER REFERENCES services(id),
    booking_date TIMESTAMP NOT NULL,
    duration_minutes INTEGER,
    total_amount DECIMAL(10,2),
    status booking_status DEFAULT 'pending',
    location POINT,
    address TEXT,
    special_instructions TEXT,
    payment_id VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## 🔍 **Elasticsearch Indexes**

### Services Index (for search & analytics)
```json
{
  "services": {
    "mappings": {
      "properties": {
        "id": { "type": "integer" },
        "name": { "type": "text", "analyzer": "standard" },
        "description": { "type": "text", "analyzer": "standard" },
        "category": { "type": "keyword" },
        "price": { "type": "float" },
        "location": { "type": "geo_point" },
        "rating": { "type": "float" },
        "tags": { "type": "keyword" },
        "is_premium": { "type": "boolean" },
        "created_at": { "type": "date" }
      }
    }
  }
}
```

### Analytics Events Index
```json
{
  "analytics_events": {
    "mappings": {
      "properties": {
        "event_type": { "type": "keyword" },
        "user_id": { "type": "integer" },
        "session_id": { "type": "keyword" },
        "timestamp": { "type": "date" },
        "properties": { "type": "object" },
        "location": { "type": "geo_point" },
        "user_agent": { "type": "text" }
      }
    }
  }
}
```

## ⚡ **Redis Data Structures**

### Caching Strategy
```typescript
// User sessions
`session:${sessionId}` → User session data
`user:${userId}:profile` → User profile cache
`expert:${expertId}:availability` → Expert availability

// Service data
`services:trending` → Trending services list
`services:category:${categoryId}` → Services by category
`search:${queryHash}` → Search results cache

// Real-time data
`bookings:pending:${expertId}` → Pending bookings
`notifications:${userId}` → User notifications queue
`analytics:daily:${date}` → Daily analytics counters
```

### Queue System
```typescript
// Job queues
`queue:emails` → Email sending queue
`queue:sms` → SMS notifications queue  
`queue:payments` → Payment processing queue
`queue:analytics` → Analytics processing queue
`queue:geocoding` → Address geocoding queue
```

## 📊 **Master Data for Service Categories**

### Premium Home Services
```json
{
  "categories": [
    {
      "name": "Premium Home Services",
      "slug": "premium-home",
      "icon": "🏠",
      "color": "primary",
      "price_range": [200, 1000],
      "services": [
        {
          "name": "Elite House Cleaning",
          "base_price": 200,
          "duration": 180,
          "description": "Premium cleaning with eco-friendly products"
        },
        {
          "name": "Luxury Interior Design Consultation", 
          "base_price": 500,
          "duration": 120,
          "description": "Professional interior design consultation"
        }
      ]
    },
    {
      "name": "Instant Pro Services",
      "slug": "instant-pro", 
      "icon": "⚡",
      "color": "purple",
      "price_range": [150, 800],
      "services": [
        {
          "name": "Emergency Plumbing",
          "base_price": 150,
          "duration": 60,
          "description": "24/7 emergency plumbing services"
        },
        {
          "name": "Electrical Repairs",
          "base_price": 175,
          "duration": 90,
          "description": "Licensed electrical repair services"
        }
      ]
    }
  ]
}
```

## 🔧 **Technology Stack**

### **Backend Core**
- **Node.js 20+** with **TypeScript**
- **Express.js** with premium middleware
- **TypeORM** for database operations
- **JWT** for authentication
- **Bcrypt** for password hashing

### **Databases**
- **PostgreSQL 15+** for primary data
- **Elasticsearch 8+** for search & analytics
- **Redis 7+** for caching & queues

### **External Services**
- **Stripe** for payments
- **Twilio** for SMS
- **SendGrid** for emails
- **AWS S3** for file storage
- **Google Maps API** for geocoding

### **Development Tools**
- **Docker** for containerization
- **PM2** for production process management
- **Winston** for logging
- **Jest** for testing
- **Swagger** for API documentation

## 🚀 **Deployment Architecture**

```
┌─────────────────────────────────────────┐
│  🌐 LOAD BALANCER (Nginx/CloudFlare)    │
├─────────────────────────────────────────┤
│  📱 API SERVERS (3x Node.js instances)  │
├─────────────────────────────────────────┤
│  🗄️ DATABASE CLUSTER                    │
│     ├── PostgreSQL Master/Slave         │
│     ├── Elasticsearch Cluster          │  
│     └── Redis Cluster                  │
├─────────────────────────────────────────┤
│  📊 MONITORING & LOGGING                │
│     ├── Grafana Dashboard              │
│     ├── Prometheus Metrics             │
│     └── ELK Stack for Logs             │
└─────────────────────────────────────────┘
```

## 📈 **Scalability Features**

1. **Horizontal scaling** with load balancers
2. **Database sharding** for large datasets
3. **Elasticsearch clustering** for search performance
4. **Redis clustering** for high availability
5. **CDN integration** for static assets
6. **Microservices ready** architecture
7. **Containerized deployment** with Docker
8. **Auto-scaling** based on metrics

## 🛡️ **Security Features**

- **JWT token authentication** with refresh tokens
- **Rate limiting** on all endpoints
- **Input validation** and sanitization
- **SQL injection protection** via TypeORM
- **CORS configuration** for frontend
- **Password hashing** with bcrypt + salt
- **File upload security** with type validation
- **API key management** for external services

This architecture supports the premium frontend experience and is ready for **unicorn-scale growth**! 🦄

Let's start building module by module. Which module would you like to begin with?