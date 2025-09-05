# Database Schema - Expert Near Platform

## Overview
The Expert Near platform uses PostgreSQL with a hierarchical data structure to support the India geographical hierarchy (State → District → Mandal → Village) and service booking system.

## Core Entities

### 1. Users Table
**Purpose**: Stores all users (customers, experts, admins)

**Key Fields**:
- `id` (UUID, Primary Key)
- `first_name`, `last_name` (User identity)
- `phone` (Unique, primary authentication method)
- `email` (Optional, unique)
- `user_type` (customer, expert, admin)
- `status` (active, inactive, suspended, pending_verification)
- `address` (JSONB with geographical hierarchy references)
- `phone_verified`, `email_verified` (Boolean flags)

**Indexes**:
- Unique: phone, email
- Standard: user_type, status

### 2. Geographical Hierarchy

#### States Table
- `id` (UUID, Primary Key)
- `name`, `code` (State information)
- `is_active` (Boolean)

#### Districts Table
- `id` (UUID, Primary Key)
- `name`, `code` (District information)
- `state_id` (Foreign Key to States)
- `is_active` (Boolean)

#### Mandals Table
- `id` (UUID, Primary Key)
- `name`, `code` (Mandal/Tehsil information)
- `district_id` (Foreign Key to Districts)
- `is_active` (Boolean)

#### Villages Table
- `id` (UUID, Primary Key)
- `name`, `code` (Village information)
- `mandal_id` (Foreign Key to Mandals)
- `pincode` (Optional)
- `coordinates` (JSONB with lat/lng)
- `is_active` (Boolean)

### 3. Services Module

#### Service Categories Table
- `id` (UUID, Primary Key)
- `name`, `slug` (Category identification)
- `description`, `icon_url`, `image_url` (Display information)
- `sort_order` (Display ordering)
- `is_active` (Boolean)

#### Services Table
- `id` (UUID, Primary Key)
- `name`, `slug` (Service identification)
- `category_id` (Foreign Key to Service Categories)
- `service_type` (fixed_price, hourly_rate, custom_quote)
- `base_price` (Decimal)
- `pricing_details` (JSONB with detailed pricing info)
- `estimated_duration_minutes` (Integer)
- `requirements` (JSONB with service requirements)
- `status` (active, inactive, draft)

### 4. Bookings Table
**Purpose**: Core booking system

**Key Fields**:
- `id` (UUID, Primary Key)
- `booking_number` (Unique identifier for customers)
- `customer_id`, `expert_id`, `service_id` (Foreign Keys)
- `status` (pending, confirmed, in_progress, completed, cancelled, rescheduled)
- `scheduled_date`, `scheduled_time_slot` (Booking timing)
- `service_address` (JSONB with complete address)
- `pricing_details` (JSONB with amount breakdown and commission)
- `payment_status` (pending, paid, partially_paid, refunded, failed)
- `rating_feedback` (JSONB with customer and expert ratings)

**Indexes**:
- Unique: booking_number
- Composite: (customer_id, scheduled_date), (expert_id, scheduled_date)

## Data Types Used

### JSONB Fields
1. **User Address**:
   ```json
   {
     "street": "Main Street, House No 123",
     "landmark": "Near Police Station",
     "villageId": "uuid",
     "mandalId": "uuid", 
     "districtId": "uuid",
     "stateId": "uuid",
     "pincode": "500001",
     "coordinates": {
       "latitude": 17.385044,
       "longitude": 78.486671
     }
   }
   ```

2. **Service Pricing Details**:
   ```json
   {
     "minPrice": 500,
     "maxPrice": 2000,
     "hourlyRate": 300,
     "unitType": "per hour",
     "includedItems": ["Tools", "Basic Materials"],
     "excludedItems": ["Premium Materials", "Transportation"]
   }
   ```

3. **Booking Pricing Details**:
   ```json
   {
     "baseAmount": 1500,
     "taxAmount": 270,
     "discountAmount": 100,
     "totalAmount": 1670,
     "commission": {
       "rate": 10,
       "amount": 150
     }
   }
   ```

## Relationships

### One-to-Many
- State → Districts
- District → Mandals  
- Mandal → Villages
- ServiceCategory → Services
- User → Bookings (as customer)
- User → Bookings (as expert)
- Service → Bookings

### Many-to-One
- All geographical entities reference their parent
- All bookings reference customer, expert, and service

## Scalability Considerations

1. **UUID Primary Keys**: For distributed systems and data partitioning
2. **JSONB Storage**: For flexible schema evolution without migrations
3. **Composite Indexes**: For efficient querying of bookings by user and date
4. **Geographical Hierarchy**: Enables location-based service discovery
5. **Status-based Filtering**: Enables efficient queries for active entities

## Security Features

1. **Password Hashing**: Using bcrypt for password storage
2. **Phone/Email Verification**: Boolean flags for verification status
3. **User Status Management**: Ability to suspend/deactivate users
4. **Commission Tracking**: Built into booking system for transparent financial tracking

## Next Steps

1. Create database migration scripts
2. Set up repositories and data access layer
3. Implement validation rules
4. Add database indexes for performance
5. Set up backup and replication strategies