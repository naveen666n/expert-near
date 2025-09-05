# Expert Near Authentication & User Management System

## Overview

A comprehensive authentication and user management system for Expert Near platform with JWT-based authentication, OTP login, role-based permissions, and KYC document management.

## Architecture

### Core Components

1. **User Management** - Multi-role users (Customer, Expert, Admin, Super Admin)
2. **Authentication** - JWT + OTP-based secure authentication
3. **Authorization** - Role-based permissions system
4. **KYC Management** - Document upload and verification for experts
5. **Session Management** - Refresh token rotation and device tracking

## Database Schema

### Users Table
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  phone VARCHAR(15) UNIQUE NOT NULL,
  email VARCHAR(255) UNIQUE,
  role VARCHAR(20) NOT NULL, -- customer, expert, admin, super_admin
  status VARCHAR(30) DEFAULT 'pending_verification',
  password_hash VARCHAR(255),
  date_of_birth DATE,
  gender VARCHAR(10),
  profile_image_url TEXT,
  address JSONB,
  phone_verified BOOLEAN DEFAULT false,
  email_verified BOOLEAN DEFAULT false,
  kyc_status VARCHAR(30) DEFAULT 'not_submitted',
  kyc_documents JSONB,
  expert_profile JSONB,
  permissions JSONB,
  last_login_at TIMESTAMP WITH TIME ZONE,
  kyc_rejection_reason TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### User Credentials Table
```sql
CREATE TABLE user_credentials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  password_hash VARCHAR(255),
  salt VARCHAR(255),
  failed_login_attempts INTEGER DEFAULT 0,
  locked_until TIMESTAMP WITH TIME ZONE,
  reset_password_token VARCHAR(255),
  reset_password_expires TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### OTPs Table
```sql
CREATE TABLE otps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  phone VARCHAR(15) NOT NULL,
  otp_code VARCHAR(10) NOT NULL,
  type VARCHAR(20) NOT NULL, -- login, registration, password_reset, phone_verification
  status VARCHAR(20) DEFAULT 'pending',
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  attempts INTEGER DEFAULT 0,
  max_attempts INTEGER DEFAULT 5,
  user_id UUID,
  metadata JSONB,
  verified_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### Refresh Tokens Table
```sql
CREATE TABLE refresh_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  token VARCHAR(500) UNIQUE NOT NULL,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  revoked BOOLEAN DEFAULT false,
  revoked_at TIMESTAMP WITH TIME ZONE,
  device_id VARCHAR(255),
  device_info JSONB,
  last_used_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### Roles Table
```sql
CREATE TABLE roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(50) UNIQUE NOT NULL,
  description TEXT,
  permissions JSONB NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

## API Endpoints

### Authentication Endpoints

#### Send OTP
```
POST /auth/send-otp
Content-Type: application/json

{
  "phone": "+919876543210",
  "type": "login" // login, registration, password_reset, phone_verification
}

Response:
{
  "success": true,
  "message": "OTP sent successfully"
}
```

#### Register User
```
POST /auth/register
Content-Type: application/json

{
  "firstName": "John",
  "lastName": "Doe",
  "phone": "+919876543210",
  "email": "john@example.com",
  "role": "customer", // customer, expert
  "dateOfBirth": "1990-01-01",
  "gender": "male",
  "address": {
    "street": "123 Main St",
    "villageId": "uuid",
    "mandalId": "uuid",
    "districtId": "uuid",
    "stateId": "uuid"
  },
  "otpCode": "123456"
}

Response:
{
  "user": {
    "id": "uuid",
    "firstName": "John",
    "lastName": "Doe",
    "phone": "+919876543210",
    "role": "customer",
    "status": "pending_verification"
  },
  "accessToken": "jwt_token",
  "refreshToken": "refresh_token",
  "expiresIn": 900
}
```

#### Login
```
POST /auth/login
Content-Type: application/json

{
  "phone": "+919876543210",
  "otpCode": "123456",
  "type": "login"
}

Response: Same as register
```

#### Refresh Token
```
POST /auth/refresh
Content-Type: application/json

{
  "refreshToken": "refresh_token"
}

Response: Same as login
```

#### Logout
```
POST /auth/logout
Content-Type: application/json

{
  "refreshToken": "refresh_token"
}

Response: 204 No Content
```

## User Roles & Permissions

### Customer Permissions
- `profile:read-own` - Read own profile
- `profile:update-own` - Update own profile
- `services:read` - Browse services
- `bookings:create` - Create bookings
- `bookings:read-own` - View own bookings
- `bookings:update-own` - Update own bookings
- `bookings:cancel-own` - Cancel own bookings

### Expert Permissions
- All customer permissions +
- `kyc:submit` - Submit KYC documents
- `kyc:read-own` - View own KYC status
- `services:create` - Create services
- `services:update` - Update services
- `expert:accept-bookings` - Accept bookings
- `expert:reject-bookings` - Reject bookings
- `expert:complete-bookings` - Complete bookings
- `expert:set-availability` - Set availability
- `expert:update-pricing` - Update pricing

### Admin Permissions
- User management permissions
- KYC approval/rejection
- Service category management
- Booking management
- Analytics access
- Geography management

### Super Admin Permissions
- `superadmin:full-access` - Complete system access

## KYC Document Management

### Required Documents for Experts

1. **Aadhaar Card** - Government ID verification
2. **PAN Card** - Tax identification
3. **Profile Photo** - Identity verification
4. **Certificates** - Skill/qualification certificates
5. **Experience Letters** - Work experience proof (optional)
6. **Business License** - For business service providers (optional)

### KYC Status Flow

1. `not_submitted` - No documents uploaded
2. `submitted` - Documents uploaded, pending review
3. `under_review` - Admin reviewing documents
4. `approved` - All documents verified
5. `rejected` - Documents rejected with reason
6. `resubmission_required` - Needs document re-upload

### Document Upload Structure
```json
{
  "kycDocuments": {
    "aadhaar": {
      "fileUrl": "/uploads/kyc/user_id/aadhaar.pdf",
      "fileName": "aadhaar.pdf",
      "uploadedAt": "2024-01-01T00:00:00Z",
      "verified": false
    },
    "pan": {
      "fileUrl": "/uploads/kyc/user_id/pan.pdf",
      "fileName": "pan.pdf",
      "uploadedAt": "2024-01-01T00:00:00Z",
      "verified": false
    },
    "photo": {
      "fileUrl": "/uploads/kyc/user_id/photo.jpg",
      "fileName": "photo.jpg",
      "uploadedAt": "2024-01-01T00:00:00Z",
      "verified": false
    },
    "certificates": [
      {
        "type": "Plumber Certificate",
        "fileUrl": "/uploads/kyc/user_id/cert1.pdf",
        "fileName": "plumber_cert.pdf",
        "uploadedAt": "2024-01-01T00:00:00Z",
        "verified": false
      }
    ]
  }
}
```

## Security Features

### JWT Token Security
- **Access Tokens**: 15-minute expiry, stateless
- **Refresh Tokens**: 7-day expiry, stored in database
- **Token Rotation**: New refresh token on each refresh
- **Device Tracking**: Track tokens per device
- **Revocation**: Immediate token revocation on logout

### OTP Security
- **Cryptographically Secure**: Generated using crypto.randomBytes
- **Rate Limiting**: 1 OTP per minute per phone
- **Attempt Limiting**: Maximum 5 verification attempts
- **Expiry**: 10-minute validity
- **Auto-cleanup**: Expired OTPs automatically marked

### Password Security (Optional)
- **bcrypt Hashing**: Industry-standard password hashing
- **Salt**: Unique salt per password
- **Lockout**: Account lockout after failed attempts

### Additional Security
- **Phone Verification**: Mandatory phone verification
- **IP Tracking**: Track login locations
- **Device Fingerprinting**: Identify unique devices
- **Audit Logging**: Log all authentication events

## Environment Configuration

### Required Environment Variables

```env
# Database
DB_HOST=localhost
DB_PORT=5000
DB_USER=postgres
DB_PASSWORD=password
DB_NAME=expert_near_dev

# JWT
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRES_IN=15m

# Twilio (SMS)
TWILIO_ACCOUNT_SID=your_twilio_sid
TWILIO_AUTH_TOKEN=your_twilio_token
TWILIO_PHONE_NUMBER=+1234567890

# File Upload
UPLOAD_PATH=./uploads
MAX_FILE_SIZE=10MB
```

## Usage Examples

### Complete Authentication Flow

1. **Send Registration OTP**
```bash
curl -X POST http://localhost:3000/auth/send-otp \
  -H "Content-Type: application/json" \
  -d '{"phone": "+919876543210", "type": "registration"}'
```

2. **Register User**
```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "John",
    "lastName": "Doe",
    "phone": "+919876543210",
    "role": "expert",
    "otpCode": "123456"
  }'
```

3. **Access Protected Route**
```bash
curl -X GET http://localhost:3000/users/profile \
  -H "Authorization: Bearer ACCESS_TOKEN"
```

## Best Practices

### Security Best Practices
1. **Always use HTTPS** in production
2. **Validate phone numbers** before sending OTP
3. **Rate limit** OTP requests and authentication attempts
4. **Monitor suspicious activity** (multiple failed attempts)
5. **Regular token cleanup** of expired tokens
6. **Audit logging** for all authentication events

### Scalability Best Practices
1. **Redis caching** for frequently accessed user data
2. **Database indexing** on phone, email, and token fields
3. **Connection pooling** for database connections
4. **Horizontal scaling** support with stateless design
5. **CDN integration** for file uploads

### Development Best Practices
1. **Environment-specific configs** for different stages
2. **Comprehensive error handling** with proper HTTP status codes
3. **Input validation** for all endpoints
4. **Unit and integration tests** for authentication flows
5. **Documentation** for all API endpoints

This authentication system provides a robust, scalable, and secure foundation for the Expert Near platform with comprehensive user management and role-based access control.