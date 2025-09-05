# Expert Near - Backend Authentication System

## 🎯 Project Overview

Expert Near is a premium service marketplace platform connecting customers with verified experts across various domains. This backend implements a comprehensive authentication system with investor-grade architecture and security.

## 📋 Development Progress

### ✅ **Completed Phases**

#### **Priority 1: Database & Models Setup** ✅
- PostgreSQL database connection via Docker
- Clean database schema design
- User and OTP models with proper relationships
- Database migrations and synchronization

#### **Priority 2: Authentication System** ✅ 
- Complete JWT-based authentication
- 3-tier user role system (Expert, Customer, Admin)
- Email OTP verification system
- Master admin account management
- Role-based authorization middleware
- Password hashing and security

### 🎛️ **Current System Architecture**

#### **User Management System**
- **User Roles**: 
  - `Expert`: Service providers who offer expertise
  - `Customer`: Service seekers who need expert help
  - `Admin`: System administrators with full access
- **Registration Flow**: Expert/Customer registration → Email OTP → Account activation
- **Master Admin System**: 3 pre-configured super admin accounts
- **Status Management**: `pending_verification`, `active`, `inactive`, `suspended`

#### **Authentication & Security**
- **JWT Tokens**: Access token (1h) + Refresh token (7d)
- **Password Security**: bcrypt with 12 salt rounds
- **Email Verification**: 6-digit OTP with 10-minute expiration
- **Authorization Middleware**: Role-based route protection
- **Security Features**: Rate limiting, input validation, error handling

## 🌐 **Running Services**

### **Authentication Server**: `http://localhost:5000`
```bash
# Start the authentication server
npx ts-node src/auth-server.ts
```

### **Frontend Development Server**: `http://localhost:3001`
```bash
# In frontend directory
npm run dev
```

## 📊 **Database Schema**

### **Users Table**
```sql
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    first_name VARCHAR NOT NULL,
    last_name VARCHAR NOT NULL,
    email VARCHAR UNIQUE NOT NULL,
    mobile VARCHAR NOT NULL,
    role users_role_enum NOT NULL,
    status users_status_enum DEFAULT 'pending_verification',
    password_hash VARCHAR NOT NULL,
    email_verified BOOLEAN DEFAULT false,
    mobile_verified BOOLEAN DEFAULT false,
    profile_image VARCHAR,
    bio TEXT,
    is_master_admin BOOLEAN DEFAULT false,
    created_by_admin_id INTEGER,
    created_at TIMESTAMP DEFAULT now(),
    updated_at TIMESTAMP DEFAULT now()
);
```

### **OTPs Table**
```sql
CREATE TABLE otps (
    id SERIAL PRIMARY KEY,
    email VARCHAR NOT NULL,
    otp_code VARCHAR(6) NOT NULL,
    type otps_type_enum NOT NULL,
    status otps_status_enum DEFAULT 'pending',
    expires_at TIMESTAMP NOT NULL,
    attempts INTEGER DEFAULT 0,
    user_id INTEGER,
    created_at TIMESTAMP DEFAULT now()
);
```

## 🔗 **API Endpoints**

### **Authentication Routes** (`/api/v1/auth`)

#### **Public Endpoints**
```http
POST /api/v1/auth/register
Content-Type: application/json
{
    "first_name": "John",
    "last_name": "Expert", 
    "email": "john@example.com",
    "mobile": "+1-555-0123",
    "password": "SecurePass@2024",
    "role": "expert"
}

POST /api/v1/auth/verify-email
Content-Type: application/json
{
    "email": "john@example.com",
    "otp_code": "123456"
}

POST /api/v1/auth/resend-otp
Content-Type: application/json
{
    "email": "john@example.com"
}

POST /api/v1/auth/login
Content-Type: application/json
{
    "email": "john@example.com",
    "password": "SecurePass@2024"
}

POST /api/v1/auth/refresh
Content-Type: application/json
{
    "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

#### **Protected Endpoints**
```http
GET /api/v1/auth/profile
Authorization: Bearer <access_token>

POST /api/v1/auth/logout
Authorization: Bearer <access_token>

GET /api/v1/auth/check
Authorization: Bearer <access_token>
```

#### **Health Check**
```http
GET /api/health
```

## 👥 **Master Admin Accounts**

### **Pre-configured Admin Credentials**
```
Email: master.admin1@expertNear.com | Password: MasterAdmin@2024!
Email: master.admin2@expertNear.com | Password: MasterAdmin@2024!
Email: master.admin3@expertNear.com | Password: MasterAdmin@2024!
```

**Features:**
- Pre-verified email addresses
- Active status by default
- `is_master_admin: true` flag
- Can create additional admin accounts
- Full system access

## 📧 **Email System Configuration**

### **SMTP Settings**
```javascript
// Email service configuration
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: 'naveen64.n@gmail.com',
        pass: 'kxtj mdiu cdur mlpl'
    }
});
```

### **Email Templates**
- **OTP Verification Email**: Professional HTML template with 6-digit code
- **Welcome Email**: Role-specific welcome messages
- **Password Reset**: Secure reset functionality (future implementation)

## 🗃️ **Database Connection**

### **PostgreSQL Configuration**
```javascript
const AppDataSource = new DataSource({
    type: 'postgres',
    host: 'localhost',
    port: 5432,
    username: 'postgres',
    password: 'password',
    database: 'expert_near_auth',
    entities: [User, OTP],
    synchronize: true,
    logging: true
});
```

### **Database Operations**
```bash
# Create authentication database
PGPASSWORD=password psql -h localhost -U postgres -c "CREATE DATABASE expert_near_auth;"

# Connect to database
PGPASSWORD=password psql -h localhost -U postgres -d expert_near_auth

# Check users
SELECT id, email, role, status, email_verified, is_master_admin FROM users;

# Check OTPs
SELECT id, email, otp_code, type, status, expires_at FROM otps;
```

## 🛡️ **Security Implementation**

### **Password Security**
```javascript
// Password hashing with bcrypt
@BeforeInsert()
@BeforeUpdate()
async hashPassword() {
    if (this.password_hash && !this.password_hash.startsWith('$2b$')) {
        this.password_hash = await bcrypt.hash(this.password_hash, 12);
    }
}

// Password verification
async verifyPassword(plainPassword: string): Promise<boolean> {
    return bcrypt.compare(plainPassword, this.password_hash);
}
```

### **JWT Token Management**
```javascript
// Token generation
static generateTokenPair(user: User): TokenPair {
    return {
        accessToken: this.generateAccessToken(user),   // 1 hour
        refreshToken: this.generateRefreshToken(user)  // 7 days
    };
}

// Token verification middleware
authenticate = async (req: Request, res: Response, next: NextFunction)
authorize = (...allowedRoles: UserRole[])
adminOnly = this.authorize(UserRole.ADMIN)
expertOnly = this.authorize(UserRole.EXPERT)
customerOnly = this.authorize(UserRole.CUSTOMER)
```

## 🧪 **Testing & Validation**

### **Completed Tests**
- ✅ Server startup and database connection
- ✅ User registration flow (Expert/Customer)
- ✅ Email OTP generation and storage
- ✅ Master admin account creation
- ✅ Health check endpoint
- ✅ Database schema creation and validation

### **Test Examples**
```bash
# Health check
curl -X GET http://localhost:5000/api/health

# User registration
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "first_name": "John",
    "last_name": "Expert",
    "email": "john.expert@example.com",
    "mobile": "+1-555-0123",
    "password": "ExpertPass@2024",
    "role": "expert"
  }'

# Master admin login
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "master.admin1@expertNear.com",
    "password": "MasterAdmin@2024!"
  }'
```

## 📁 **Project Structure**

```
backend/
├── src/
│   ├── models/
│   │   ├── User.ts                 # User entity with roles and validation
│   │   └── OTP.ts                  # OTP verification system
│   ├── controllers/
│   │   └── auth-new.controller.ts  # Authentication business logic
│   ├── middleware/
│   │   ├── auth-new.ts             # JWT and role-based auth middleware
│   │   └── auth.ts                 # Alternative auth middleware
│   ├── routes/
│   │   └── auth-new.routes.ts      # Authentication API routes
│   ├── utils/
│   │   ├── jwt-simple.ts           # JWT token management
│   │   └── emailService.ts         # Email and OTP services
│   ├── scripts/
│   │   └── setup-master-admins.ts  # Master admin initialization
│   ├── database/
│   │   └── connection.ts           # Database configuration
│   ├── auth-server.ts              # Main authentication server
│   └── server-simple.ts            # Simple server for testing
├── package.json                    # Dependencies and scripts
├── tsconfig.json                   # TypeScript configuration
└── README.md                       # This file
```

## 🚀 **Next Steps (Priority 3+)**

### **Immediate Next Priorities**
1. **Expert Profile Management**: Complete profile system for experts
2. **Service Catalog**: Service listing and categorization
3. **Booking System**: Appointment scheduling and management
4. **Payment Integration**: Secure payment processing
5. **Review System**: Rating and feedback mechanism
6. **Real-time Communication**: Chat/video call integration

### **Technical Enhancements**
- **API Documentation**: Swagger/OpenAPI integration
- **Logging System**: Structured logging with Winston
- **Monitoring**: Health checks and performance metrics
- **Testing Suite**: Unit and integration tests
- **Docker Containerization**: Production deployment setup
- **CI/CD Pipeline**: Automated testing and deployment

## 🔧 **Development Commands**

```bash
# Install dependencies
npm install

# Start authentication server
npx ts-node src/auth-server.ts

# Start simple test server
npx ts-node src/server-simple.ts

# Database operations
npx ts-node src/scripts/setup-master-admins.ts

# TypeScript compilation
npx tsc --noEmit

# Start frontend (in frontend directory)
cd ../frontend && npm run dev
```

## 📝 **Important Notes**

### **Environment Variables**
```bash
# Database
DATABASE_URL=postgresql://postgres:password@localhost:5432/expert_near_auth

# JWT Secrets
JWT_ACCESS_SECRET=your-access-secret-key
JWT_REFRESH_SECRET=your-refresh-secret-key
JWT_EXPIRES_IN=1h
JWT_REFRESH_EXPIRES_IN=7d

# Email
SMTP_USER=naveen64.n@gmail.com
SMTP_PASS=kxtj mdiu cdur mlpl

# Server
PORT=5000
NODE_ENV=development
```

### **Key Decisions Made**
1. **JWT over Sessions**: Better scalability for microservices
2. **Email-first Verification**: Mobile OTP reserved for future
3. **Master Admin Approach**: Secure admin management system
4. **TypeORM**: Robust ORM with TypeScript support
5. **Express.js**: Proven, lightweight web framework

### **Security Considerations**
- All passwords hashed with bcrypt (12 rounds)
- JWT tokens with reasonable expiration times
- Input validation on all endpoints
- Rate limiting to prevent abuse
- Error messages don't leak sensitive information
- Master admin accounts require strong passwords

---

**Last Updated**: September 3, 2025
**Status**: Priority 2 Complete ✅ 
**Next Phase**: Priority 3 - Expert Profile Management System