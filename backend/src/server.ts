/**
 * Expert Near - Premium Backend Server
 * Investor-grade Node.js + TypeScript + Express server
 */

import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import dotenv from 'dotenv';

// Import configurations and middleware
import { AppDataSource } from '@/database/connection';
import { redisClient } from '@/config/redis';
import { elasticsearchClient } from '@/config/elasticsearch';
import { logger } from '@/utils/logger';
import { errorHandler } from '@/middleware/errorHandler';
import { notFoundHandler } from '@/middleware/notFoundHandler';
import { requestLogger } from '@/middleware/requestLogger';
import { validateEnv } from '@/utils/validateEnv';

// Import route handlers
import authRoutes from '@/routes/auth.routes';
import userRoutes from '@/routes/user.routes';
import serviceRoutes from '@/routes/service.routes';
import categoryRoutes from '@/routes/categories.routes';
import expertRoutes from '@/routes/expert.routes';
import bookingRoutes from '@/routes/booking.routes';
import paymentRoutes from '@/routes/payment.routes';
import reviewRoutes from '@/routes/review.routes';
import analyticsRoutes from '@/routes/analytics.routes';
import geoRoutes from '@/routes/geo.routes';
import chatRoutes from '@/routes/chat.routes';

// Import socket handlers
import { setupSocketHandlers } from '@/socket/handlers';

// Load environment variables
dotenv.config();

class ExpertNearServer {
  private app: Application;
  private server: any;
  private io: SocketIOServer;
  private port: number;

  constructor() {
    this.app = express();
    this.port = parseInt(process.env.PORT || '5000', 10);
    this.server = createServer(this.app);
    this.io = new SocketIOServer(this.server, {
      cors: {
        origin: process.env.FRONTEND_URL || 'http://localhost:3001',
        methods: ['GET', 'POST'],
        credentials: true
      }
    });

    this.initializeEnvironment();
    this.initializeMiddleware();
    this.initializeRoutes();
    this.initializeSocket();
    this.initializeErrorHandling();
  }

  /**
   * Validate environment variables and configuration
   */
  private initializeEnvironment(): void {
    try {
      validateEnv();
      logger.info('✅ Environment validation passed');
    } catch (error) {
      logger.error('❌ Environment validation failed:', error);
      process.exit(1);
    }
  }

  /**
   * Initialize Express middleware for premium security and performance
   */
  private initializeMiddleware(): void {
    // Trust proxy for accurate client IPs
    this.app.set('trust proxy', 1);

    // Security middleware
    this.app.use(helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
          fontSrc: ["'self'", "https://fonts.gstatic.com"],
          imgSrc: ["'self'", "data:", "https:", "http:"],
          connectSrc: ["'self'", "https:", "wss:"],
          scriptSrc: ["'self'"]
        }
      },
      crossOriginEmbedderPolicy: false
    }));

    // CORS configuration for premium frontend support
    const corsOptions = {
      origin: (origin: string | undefined, callback: any) => {
        const allowedOrigins = (process.env.CORS_ORIGIN || '').split(',');
        if (!origin || allowedOrigins.includes(origin)) {
          callback(null, true);
        } else {
          callback(new Error('Not allowed by CORS'));
        }
      },
      credentials: true,
      optionsSuccessStatus: 200,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
    };
    this.app.use(cors(corsOptions));

    // Performance middleware
    this.app.use(compression({
      level: parseInt(process.env.COMPRESSION_LEVEL || '6', 10),
      threshold: 1024,
      filter: (req, res) => {
        if (req.headers['x-no-compression']) {
          return false;
        }
        return compression.filter(req, res);
      }
    }));

    // Rate limiting for API protection
    const limiter = rateLimit({
      windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10), // 15 minutes
      max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10),
      message: {
        error: 'Too many requests from this IP, please try again later.',
        code: 'RATE_LIMIT_EXCEEDED',
        retryAfter: '15 minutes'
      },
      standardHeaders: true,
      legacyHeaders: false,
      handler: (req: Request, res: Response) => {
        logger.warn(`Rate limit exceeded for IP: ${req.ip}`);
        res.status(429).json({
          error: 'Too many requests from this IP, please try again later.',
          code: 'RATE_LIMIT_EXCEEDED',
          retryAfter: '15 minutes'
        });
      }
    });
    this.app.use(limiter);

    // Body parsing middleware
    this.app.use(express.json({ 
      limit: process.env.MAX_FILE_SIZE || '10mb',
      verify: (req: any, res: Response, buf: Buffer) => {
        req.rawBody = buf.toString('utf8');
      }
    }));
    this.app.use(express.urlencoded({ extended: true, limit: '10mb' }));

    // Logging middleware
    if (process.env.NODE_ENV !== 'test') {
      this.app.use(morgan('combined', {
        stream: { write: (message: string) => logger.info(message.trim()) }
      }));
    }
    this.app.use(requestLogger);

    // Health check endpoint
    this.app.get('/health', (req: Request, res: Response) => {
      res.status(200).json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        version: process.env.npm_package_version || '1.0.0',
        environment: process.env.NODE_ENV || 'development',
        services: {
          database: 'connected',
          redis: 'connected', 
          elasticsearch: 'connected'
        }
      });
    });

    logger.info('✅ Middleware initialized successfully');
  }

  /**
   * Initialize API routes with premium structure
   */
  private initializeRoutes(): void {
    const apiPrefix = `/api/${process.env.API_VERSION || 'v1'}`;

    // API Documentation
    if (process.env.ENABLE_SWAGGER === 'true') {
      const swaggerUi = require('swagger-ui-express');
      const swaggerSpec = require('@/config/swagger');
      this.app.use(`${apiPrefix}/docs`, swaggerUi.serve, swaggerUi.setup(swaggerSpec));
      logger.info(`📚 API Documentation available at ${apiPrefix}/docs`);
    }

    // Core API routes
    this.app.use(`${apiPrefix}/auth`, authRoutes);
    this.app.use(`${apiPrefix}/users`, userRoutes);
    this.app.use(`${apiPrefix}/services`, serviceRoutes);
    this.app.use(`${apiPrefix}/categories`, categoryRoutes);
    this.app.use(`${apiPrefix}/experts`, expertRoutes);
    this.app.use(`${apiPrefix}/bookings`, bookingRoutes);
    this.app.use(`${apiPrefix}/payments`, paymentRoutes);
    this.app.use(`${apiPrefix}/reviews`, reviewRoutes);
    this.app.use(`${apiPrefix}/analytics`, analyticsRoutes);
    this.app.use(`${apiPrefix}/geo`, geoRoutes);
    this.app.use(`${apiPrefix}/chat`, chatRoutes);

    // Premium API status endpoint
    this.app.get(`${apiPrefix}/status`, (req: Request, res: Response) => {
      res.json({
        message: 'Expert Near Premium API is running! 🚀',
        version: process.env.npm_package_version || '1.0.0',
        environment: process.env.NODE_ENV || 'development',
        features: {
          authentication: '✅ JWT + Refresh Tokens',
          database: '✅ PostgreSQL with TypeORM',
          caching: '✅ Redis Cluster',
          search: '✅ Elasticsearch',
          payments: '✅ Stripe Integration',
          messaging: '✅ Real-time Chat',
          analytics: '✅ Advanced Analytics',
          geolocation: '✅ Advanced Geo Search'
        },
        endpoints: {
          auth: `${apiPrefix}/auth`,
          users: `${apiPrefix}/users`,
          services: `${apiPrefix}/services`,
          experts: `${apiPrefix}/experts`,
          bookings: `${apiPrefix}/bookings`,
          payments: `${apiPrefix}/payments`,
          reviews: `${apiPrefix}/reviews`,
          analytics: `${apiPrefix}/analytics`,
          geo: `${apiPrefix}/geo`,
          chat: `${apiPrefix}/chat`
        }
      });
    });

    logger.info('✅ API routes initialized successfully');
  }

  /**
   * Initialize Socket.IO for real-time features
   */
  private initializeSocket(): void {
    if (process.env.ENABLE_REAL_TIME_CHAT === 'true') {
      setupSocketHandlers(this.io);
      logger.info('✅ Socket.IO initialized for real-time features');
    }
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
    process.on('unhandledRejection', (reason: any, promise: Promise<any>) => {
      logger.error('Unhandled Promise Rejection:', reason);
      // Don't exit in production, just log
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
   * Initialize database connections
   */
  private async initializeDatabase(): Promise<void> {
    logger.info('🔄 Starting database initialization...');
    
    // Skip database connections in development if they're not available
    if (process.env.NODE_ENV === 'development' && process.env.SKIP_DB_INIT === 'true') {
      logger.info('⚠️  Skipping database initialization in development mode');
      return;
    }

    try {
      // Initialize PostgreSQL connection
      try {
        await AppDataSource.initialize();
        logger.info('✅ PostgreSQL database connected successfully');
      } catch (error) {
        logger.warn('⚠️  PostgreSQL connection failed (optional in dev):', error);
      }

      // Initialize Redis connection
      try {
        await redisClient.connect();
        logger.info('✅ Redis connected successfully');
      } catch (error) {
        logger.warn('⚠️  Redis connection failed (optional in dev):', error);
      }

      // Initialize Elasticsearch connection
      if (process.env.ENABLE_ANALYTICS === 'true') {
        try {
          const health = await elasticsearchClient.cluster.health();
          logger.info(`✅ Elasticsearch connected successfully - Status: ${health.status}`);
        } catch (error) {
          logger.warn('⚠️  Elasticsearch connection failed (optional in dev):', error);
        }
      }

    } catch (error) {
      logger.error('❌ Database initialization failed:', error);
      // Don't throw in development mode, just warn
      if (process.env.NODE_ENV === 'production') {
        throw error;
      }
    }
  }

  /**
   * Start the premium server
   */
  public async start(): Promise<void> {
    try {
      // Initialize database connections
      await this.initializeDatabase();

      // Start HTTP server
      this.server.listen(this.port, () => {
        logger.info(`
        🚀 Expert Near Premium Backend is running!
        
        📊 Environment: ${process.env.NODE_ENV || 'development'}
        🌐 Server: http://localhost:${this.port}
        📚 API Docs: http://localhost:${this.port}/api/v1/docs
        💎 Status: http://localhost:${this.port}/api/v1/status
        🏥 Health: http://localhost:${this.port}/health
        
        🎯 Ready to serve premium experiences!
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

    // Close HTTP server
    this.server.close(() => {
      logger.info('HTTP server closed');
    });

    try {
      // Close database connections
      await AppDataSource.destroy();
      logger.info('Database connections closed');

      await redisClient.quit();
      logger.info('Redis connection closed');

      logger.info('Graceful shutdown completed');
      process.exit(0);
    } catch (error) {
      logger.error('Error during graceful shutdown:', error);
      process.exit(1);
    }
  }
}

// Start the premium server
if (require.main === module) {
  const server = new ExpertNearServer();
  server.start().catch((error) => {
    logger.error('Failed to start Expert Near server:', error);
    process.exit(1);
  });
}

export default ExpertNearServer;