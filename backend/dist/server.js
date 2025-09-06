"use strict";
/**
 * Expert Near - Unified Backend Server
 * Single server with PostgreSQL connection and all essential routes
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const compression_1 = __importDefault(require("compression"));
const morgan_1 = __importDefault(require("morgan"));
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const dotenv_1 = __importDefault(require("dotenv"));
// Database and core imports
const connection_1 = require("./src/database/connection");
const logger_1 = require("./src/utils/logger");
const errorHandler_1 = require("./src/middleware/errorHandler");
const notFoundHandler_1 = require("./src/middleware/notFoundHandler");
// Route imports - Essential routes only
const auth_routes_1 = __importDefault(require("./src/routes/auth.routes"));
const service_routes_1 = __importDefault(require("./src/routes/service.routes"));
const categories_routes_1 = __importDefault(require("./src/routes/categories.routes"));
const user_routes_1 = __importDefault(require("./src/routes/user.routes"));
// Load environment variables
dotenv_1.default.config();
class ExpertNearServer {
    app;
    port;
    constructor() {
        this.app = (0, express_1.default)();
        this.port = parseInt(process.env.PORT || '5000', 10);
        this.initializeMiddleware();
        this.initializeRoutes();
        this.initializeErrorHandling();
    }
    /**
     * Initialize Express middleware for security and performance
     */
    initializeMiddleware() {
        // Trust proxy for accurate client IPs
        this.app.set('trust proxy', 1);
        // Security middleware
        this.app.use((0, helmet_1.default)({
            contentSecurityPolicy: {
                directives: {
                    defaultSrc: ["'self'"],
                    styleSrc: ["'self'", "'unsafe-inline'"],
                    imgSrc: ["'self'", "data:", "https:", "http:"],
                    connectSrc: ["'self'", "https:", "wss:"],
                    scriptSrc: ["'self'"]
                }
            },
            crossOriginEmbedderPolicy: false
        }));
        // CORS configuration
        this.app.use((0, cors_1.default)({
            origin: [
                'http://localhost:3001',
                'http://localhost:3004',
                process.env.FRONTEND_URL || 'http://localhost:3001'
            ].filter(Boolean),
            credentials: true,
            methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
            allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
        }));
        // Performance middleware
        this.app.use((0, compression_1.default)({
            level: 6,
            threshold: 1024,
            filter: (req, res) => {
                if (req.headers['x-no-compression']) {
                    return false;
                }
                return compression_1.default.filter(req, res);
            }
        }));
        // Rate limiting
        const limiter = (0, express_rate_limit_1.default)({
            windowMs: 15 * 60 * 1000, // 15 minutes
            max: 100, // limit each IP to 100 requests per windowMs
            message: {
                error: 'Too many requests from this IP, please try again later.',
                code: 'RATE_LIMIT_EXCEEDED',
                retryAfter: '15 minutes'
            },
            standardHeaders: true,
            legacyHeaders: false
        });
        this.app.use(limiter);
        // Body parsing middleware
        this.app.use(express_1.default.json({ limit: '10mb' }));
        this.app.use(express_1.default.urlencoded({ extended: true, limit: '10mb' }));
        // Logging middleware
        if (process.env.NODE_ENV !== 'test') {
            this.app.use((0, morgan_1.default)('combined', {
                stream: { write: (message) => logger_1.logger.info(message.trim()) }
            }));
        }
        logger_1.logger.info('✅ Middleware initialized successfully');
    }
    /**
     * Initialize API routes
     */
    initializeRoutes() {
        const apiPrefix = '/api/v1';
        // Health check endpoint
        this.app.get('/health', async (_req, res) => {
            try {
                // Test database connection
                const dbHealthy = connection_1.AppDataSource.isInitialized;
                const result = dbHealthy ? await connection_1.AppDataSource.query('SELECT NOW()') : null;
                res.status(200).json({
                    status: 'healthy',
                    timestamp: new Date().toISOString(),
                    version: '1.0.0',
                    environment: process.env.NODE_ENV || 'development',
                    database: {
                        connected: dbHealthy,
                        timestamp: result ? result[0].now : null
                    }
                });
            }
            catch (error) {
                res.status(500).json({
                    status: 'unhealthy',
                    error: error instanceof Error ? error.message : 'Unknown error',
                    timestamp: new Date().toISOString()
                });
            }
        });
        // API status endpoint
        this.app.get(`${apiPrefix}/status`, (_req, res) => {
            res.json({
                message: 'Expert Near API is running! 🚀',
                version: '1.0.0',
                environment: process.env.NODE_ENV || 'development',
                features: {
                    authentication: '✅ JWT Authentication',
                    database: '✅ PostgreSQL Connected',
                    services: '✅ Service Management',
                    categories: '✅ Category Management',
                    users: '✅ User Management'
                },
                endpoints: {
                    auth: `${apiPrefix}/auth`,
                    services: `${apiPrefix}/services`,
                    categories: `${apiPrefix}/categories`,
                    users: `${apiPrefix}/users`,
                    health: '/health'
                }
            });
        });
        // Essential API routes
        this.app.use(`${apiPrefix}/auth`, auth_routes_1.default); // Login & Registration
        this.app.use(`${apiPrefix}/services`, service_routes_1.default); // Services management
        this.app.use(`${apiPrefix}/categories`, categories_routes_1.default); // Categories management
        this.app.use(`${apiPrefix}/users`, user_routes_1.default); // User management
        logger_1.logger.info('✅ Essential API routes initialized successfully');
    }
    /**
     * Initialize error handling middleware
     */
    initializeErrorHandling() {
        // 404 handler
        this.app.use(notFoundHandler_1.notFoundHandler);
        // Global error handler
        this.app.use(errorHandler_1.errorHandler);
        // Unhandled promise rejections
        process.on('unhandledRejection', (reason, _promise) => {
            logger_1.logger.error('Unhandled Promise Rejection:', reason);
            if (process.env.NODE_ENV === 'development') {
                process.exit(1);
            }
        });
        // Uncaught exceptions
        process.on('uncaughtException', (error) => {
            logger_1.logger.error('Uncaught Exception:', error);
            process.exit(1);
        });
        logger_1.logger.info('✅ Error handling initialized successfully');
    }
    /**
     * Initialize database connection
     */
    async initializeDatabase() {
        logger_1.logger.info('🔄 Starting database initialization...');
        try {
            // Initialize PostgreSQL connection
            if (!connection_1.AppDataSource.isInitialized) {
                await connection_1.AppDataSource.initialize();
                logger_1.logger.info('✅ PostgreSQL database connected successfully');
            }
            // Run migrations if needed
            if (process.env.NODE_ENV === 'production') {
                await connection_1.AppDataSource.runMigrations();
                logger_1.logger.info('✅ Database migrations completed');
            }
        }
        catch (error) {
            logger_1.logger.error('❌ Database initialization failed:', error);
            if (process.env.NODE_ENV === 'production') {
                throw error;
            }
            else {
                logger_1.logger.warn('⚠️  Continuing without database in development mode');
            }
        }
    }
    /**
     * Start the server
     */
    async start() {
        try {
            // Initialize database connection
            await this.initializeDatabase();
            // Start HTTP server
            this.app.listen(this.port, () => {
                logger_1.logger.info(`
🚀 Expert Near Backend is running!

📊 Environment: ${process.env.NODE_ENV || 'development'}
🌐 Server: http://localhost:${this.port}
🏥 Health: http://localhost:${this.port}/health
💎 Status: http://localhost:${this.port}/api/v1/status

📡 Available Endpoints:
├── 🔐 Authentication: /api/v1/auth
├── 🛠️  Services: /api/v1/services  
├── 📂 Categories: /api/v1/categories
└── 👥 Users: /api/v1/users

✅ Ready to serve requests!
        `);
            });
            // Graceful shutdown handling
            process.on('SIGTERM', () => this.shutdown('SIGTERM'));
            process.on('SIGINT', () => this.shutdown('SIGINT'));
        }
        catch (error) {
            logger_1.logger.error('❌ Failed to start server:', error);
            process.exit(1);
        }
    }
    /**
     * Graceful shutdown
     */
    async shutdown(signal) {
        logger_1.logger.info(`${signal} received. Starting graceful shutdown...`);
        try {
            // Close database connections
            if (connection_1.AppDataSource.isInitialized) {
                await connection_1.AppDataSource.destroy();
                logger_1.logger.info('Database connections closed');
            }
            logger_1.logger.info('Graceful shutdown completed');
            process.exit(0);
        }
        catch (error) {
            logger_1.logger.error('Error during graceful shutdown:', error);
            process.exit(1);
        }
    }
    /**
     * Get the Express app instance (for testing)
     */
    getApp() {
        return this.app;
    }
}
// Start the server if this file is run directly
if (require.main === module) {
    const server = new ExpertNearServer();
    server.start().catch((error) => {
        logger_1.logger.error('Failed to start Expert Near server:', error);
        process.exit(1);
    });
}
exports.default = ExpertNearServer;
//# sourceMappingURL=server.js.map