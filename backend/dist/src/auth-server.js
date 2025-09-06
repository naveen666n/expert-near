"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const typeorm_1 = require("typeorm");
const User_1 = require("./models/User");
const OTP_1 = require("./models/OTP");
const auth_new_routes_1 = require("./routes/auth-new.routes");
const setup_master_admins_1 = require("./scripts/setup-master-admins");
const app = (0, express_1.default)();
const PORT = process.env.PORT || 5000;
// Middleware
app.use((0, cors_1.default)());
app.use(express_1.default.json());
app.use(express_1.default.urlencoded({ extended: true }));
// Database configuration
const AppDataSource = new typeorm_1.DataSource({
    type: 'postgres',
    host: 'localhost',
    port: 5432,
    username: 'postgres',
    password: 'password',
    database: 'expert_near_auth',
    entities: [User_1.User, OTP_1.OTP],
    synchronize: true,
    logging: true,
});
// Initialize database and start server
const startServer = async () => {
    try {
        console.log('🔄 Initializing database connection...');
        await AppDataSource.initialize();
        console.log('✅ Database connected successfully');
        // Setup master admins on first run
        console.log('🔄 Setting up master admins...');
        await (0, setup_master_admins_1.setupMasterAdmins)(AppDataSource);
        // Setup routes
        app.use('/api/v1/auth', (0, auth_new_routes_1.createAuthRoutes)(AppDataSource));
        // Health check endpoint
        app.get('/api/health', (_req, res) => {
            res.json({
                success: true,
                message: 'Expert Near Authentication Server is running',
                timestamp: new Date().toISOString(),
                database: 'Connected'
            });
        });
        // Root endpoint
        app.get('/', (_req, res) => {
            res.json({
                success: true,
                message: 'Expert Near Authentication API',
                version: '1.0.0',
                endpoints: {
                    auth: '/api/v1/auth',
                    health: '/api/health'
                },
                documentation: {
                    register: 'POST /api/v1/auth/register',
                    verify_email: 'POST /api/v1/auth/verify-email',
                    resend_otp: 'POST /api/v1/auth/resend-otp',
                    login: 'POST /api/v1/auth/login',
                    profile: 'GET /api/v1/auth/profile',
                    refresh: 'POST /api/v1/auth/refresh',
                    logout: 'POST /api/v1/auth/logout',
                    check: 'GET /api/v1/auth/check'
                }
            });
        });
        // Error handling middleware
        app.use((error, _req, res, _next) => {
            console.error('Server error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error',
                error: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
            });
        });
        // 404 handler
        app.use((_req, res) => {
            res.status(404).json({
                success: false,
                message: 'Endpoint not found',
                available_endpoints: [
                    'GET /',
                    'GET /api/health',
                    'POST /api/v1/auth/register',
                    'POST /api/v1/auth/verify-email',
                    'POST /api/v1/auth/resend-otp',
                    'POST /api/v1/auth/login',
                    'GET /api/v1/auth/profile',
                    'POST /api/v1/auth/refresh',
                    'POST /api/v1/auth/logout',
                    'GET /api/v1/auth/check'
                ]
            });
        });
        app.listen(PORT, () => {
            console.log('');
            console.log('🚀 Expert Near Authentication Server Started Successfully!');
            console.log('');
            console.log(`📡 Server running on: http://localhost:${PORT}`);
            console.log(`🏥 Health check: http://localhost:${PORT}/api/health`);
            console.log(`🔐 Auth API: http://localhost:${PORT}/api/v1/auth`);
            console.log('');
            console.log('📋 Available Endpoints:');
            console.log('  POST /api/v1/auth/register     - Register new user');
            console.log('  POST /api/v1/auth/verify-email - Verify email with OTP');
            console.log('  POST /api/v1/auth/resend-otp   - Resend verification OTP');
            console.log('  POST /api/v1/auth/login        - User login');
            console.log('  GET  /api/v1/auth/profile      - Get user profile');
            console.log('  POST /api/v1/auth/refresh      - Refresh access token');
            console.log('  POST /api/v1/auth/logout       - User logout');
            console.log('  GET  /api/v1/auth/check        - Check token validity');
            console.log('');
            console.log('👥 Master Admin Accounts:');
            console.log('  Email: master.admin1@expertNear.com | Password: MasterAdmin@2024!');
            console.log('  Email: master.admin2@expertNear.com | Password: MasterAdmin@2024!');
            console.log('  Email: master.admin3@expertNear.com | Password: MasterAdmin@2024!');
            console.log('');
            console.log('🎯 User Roles: Expert | Customer | Admin');
            console.log('📧 Email OTP verification enabled');
            console.log('🔑 JWT authentication with refresh tokens');
            console.log('');
        });
    }
    catch (error) {
        console.error('❌ Failed to start server:', error);
        process.exit(1);
    }
};
// Graceful shutdown
process.on('SIGINT', async () => {
    console.log('\n🔄 Shutting down server...');
    if (AppDataSource.isInitialized) {
        await AppDataSource.destroy();
        console.log('✅ Database connection closed');
    }
    console.log('👋 Server stopped gracefully');
    process.exit(0);
});
process.on('SIGTERM', async () => {
    console.log('\n🔄 Received SIGTERM, shutting down...');
    if (AppDataSource.isInitialized) {
        await AppDataSource.destroy();
    }
    process.exit(0);
});
startServer();
//# sourceMappingURL=auth-server.js.map