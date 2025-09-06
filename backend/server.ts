/**
 * Expert Near - Unified Backend Server
 * Single server with PostgreSQL connection and all essential routes
 */

import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';

// Database and core imports
import { AppDataSource } from './src/database/connection';
import { logger } from './src/utils/logger';
import { errorHandler } from './src/middleware/errorHandler';
import { notFoundHandler } from './src/middleware/notFoundHandler';

// Route imports - Essential routes only
import authRoutes from './src/routes/auth.routes';
import serviceRoutes from './src/routes/service.routes';
import categoryRoutes from './src/routes/categories.routes';
import userRoutes from './src/routes/user.routes';

// Load environment variables
dotenv.config();

class ExpertNearServer {
  private app: Application;
  private port: number;

  constructor() {
    this.app = express();
    this.port = parseInt(process.env.PORT || '5000', 10);
    
    this.initializeMiddleware();
    this.initializeRoutes();
    this.initializeErrorHandling();
  }

  /**
   * Initialize Express middleware for security and performance
   */
  private initializeMiddleware(): void {
    // Trust proxy for accurate client IPs
    this.app.set('trust proxy', 1);

    // Security middleware
    this.app.use(helmet({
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
    this.app.use(cors({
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
    this.app.use(compression({
      level: 6,
      threshold: 1024,
      filter: (req, res) => {
        if (req.headers['x-no-compression']) {
          return false;
        }
        return compression.filter(req, res);
      }
    }));

    // Rate limiting
    const limiter = rateLimit({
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
    this.app.use(express.json({ limit: '10mb' }));
    this.app.use(express.urlencoded({ extended: true, limit: '10mb' }));

    // Logging middleware
    if (process.env.NODE_ENV !== 'test') {
      this.app.use(morgan('combined', {
        stream: { write: (message: string) => logger.info(message.trim()) }
      }));
    }

    logger.info('✅ Middleware initialized successfully');
  }

  /**
   * Initialize API routes
   */
  private initializeRoutes(): void {
    const apiPrefix = '/api/v1';

    // Health check endpoint
    this.app.get('/health', async (_req: Request, res: Response) => {
      try {
        // Test database connection
        const dbHealthy = AppDataSource.isInitialized;
        const result = dbHealthy ? await AppDataSource.query('SELECT NOW()') : null;
        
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
      } catch (error) {
        res.status(500).json({
          status: 'unhealthy',
          error: error instanceof Error ? error.message : 'Unknown error',
          timestamp: new Date().toISOString()
        });
      }
    });

    // API status endpoint
    this.app.get(`${apiPrefix}/status`, (_req: Request, res: Response) => {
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
    this.app.use(`${apiPrefix}/auth`, authRoutes);           // Login & Registration
    this.app.use(`${apiPrefix}/services`, serviceRoutes);    // Services management
    this.app.use(`${apiPrefix}/categories`, categoryRoutes); // Categories management
    this.app.use(`${apiPrefix}/users`, userRoutes);         // User management

    logger.info('✅ Essential API routes initialized successfully');
  }

  /**
   * Initialize error handling middleware
   */
  private initializeErrorHandling(): void {
    // 404 handler
    this.app.use(notFoundHandler);

    // Global error handler
    this.app.use(errorHandler);

    // Unhandled promise rejections
    process.on('unhandledRejection', (reason: any, _promise: Promise<any>) => {
      logger.error('Unhandled Promise Rejection:', reason);
      if (process.env.NODE_ENV === 'development') {
        process.exit(1);
      }
    });

    // Uncaught exceptions
    process.on('uncaughtException', (error: Error) => {
      logger.error('Uncaught Exception:', error);
      process.exit(1);
    });

    logger.info('✅ Error handling initialized successfully');
  }

  /**
   * Initialize database connection
   */
  private async initializeDatabase(): Promise<void> {
    logger.info('🔄 Starting database initialization...');
    
    try {
      // Initialize PostgreSQL connection
      if (!AppDataSource.isInitialized) {
        await AppDataSource.initialize();
        logger.info('✅ PostgreSQL database connected successfully');
      }

      // Run migrations if needed
      if (process.env.NODE_ENV === 'production') {
        await AppDataSource.runMigrations();
        logger.info('✅ Database migrations completed');
      }

    } catch (error) {
      logger.error('❌ Database initialization failed:', error);
      if (process.env.NODE_ENV === 'production') {
        throw error;
      } else {
        logger.warn('⚠️  Continuing without database in development mode');
      }
    }
  }

  /**
   * Start the server
   */
  public async start(): Promise<void> {
    try {
      // Initialize database connection
      await this.initializeDatabase();

      // Start HTTP server
      this.app.listen(this.port, () => {
        logger.info(`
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

    } catch (error) {
      logger.error('❌ Failed to start server:', error);
      process.exit(1);
    }
  }

  /**
   * Graceful shutdown
   */
  private async shutdown(signal: string): Promise<void> {
    logger.info(`${signal} received. Starting graceful shutdown...`);

    try {
      // Close database connections
      if (AppDataSource.isInitialized) {
        await AppDataSource.destroy();
        logger.info('Database connections closed');
      }

      logger.info('Graceful shutdown completed');
      process.exit(0);
    } catch (error) {
      logger.error('Error during graceful shutdown:', error);
      process.exit(1);
    }
  }

  /**
   * Get the Express app instance (for testing)
   */
  public getApp(): Application {
    return this.app;
  }
}

// Start the server if this file is run directly
if (require.main === module) {
  const server = new ExpertNearServer();
  server.start().catch((error) => {
    logger.error('Failed to start Expert Near server:', error);
    process.exit(1);
  });
}

export default ExpertNearServer;
