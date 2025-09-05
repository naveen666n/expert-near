/**
 * Expert Near - Premium Database Connection Configuration
 * PostgreSQL + TypeORM setup for scalable, investor-grade architecture
 */

import { DataSource } from 'typeorm';
// import { logger } from '../utils/logger';

// Import entities
import { User } from '../models/User';
import { Service } from '../models/Service';
import { ServiceCategory } from '../models/ServiceCategory';
import { ExpertProfile } from '../models/ExpertProfile';
import { Booking } from '../models/Booking';
import { Review } from '../models/Review';
import { Payment } from '../models/Payment';
import { Notification } from '../models/Notification';
import { OTP } from '../models/OTP';
import { FileUpload } from '../models/FileUpload';
import { AnalyticsEvent } from '../models/AnalyticsEvent';
import { SimpleUser } from '../models/SimpleUser';

/**
 * Premium PostgreSQL Data Source Configuration
 */
export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432', 10),
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || 'password',
  database: process.env.DB_DATABASE || 'expert_near',
  
  // SSL Configuration for production
  ssl: process.env.DB_SSL === 'true' ? {
    rejectUnauthorized: false
  } : false,
  
  // Synchronization (disable in production)
  synchronize: process.env.DB_SYNCHRONIZE === 'true',
  
  // Logging configuration
  logging: process.env.DB_LOGGING === 'true' ? ['error', 'warn'] : false,
  logger: process.env.NODE_ENV === 'development' ? 'advanced-console' : 'simple-console',
  
  // Entity registration
  entities: [
    User,
    Service,
    ServiceCategory,
    ExpertProfile,
    Booking,
    Review,
    Payment,
    Notification,
    OTP,
    FileUpload,
    AnalyticsEvent,
    SimpleUser
  ],
  
  // Migration configuration
  migrations: ['src/database/migrations/*.ts'],
  migrationsTableName: 'migrations_history',
  migrationsRun: false,
  
  // Connection pool settings for high performance
  extra: {
    // Connection pool configuration
    max: parseInt(process.env.DB_POOL_MAX || '20', 10),
    min: parseInt(process.env.DB_POOL_MIN || '2', 10),
    
    // Connection timeout
    connectionTimeoutMillis: parseInt(process.env.DB_CONNECTION_TIMEOUT || '60000', 10),
    idleTimeoutMillis: parseInt(process.env.DB_IDLE_TIMEOUT || '600000', 10),
    
    // Query configuration
    statement_timeout: parseInt(process.env.DB_STATEMENT_TIMEOUT || '30000', 10),
    query_timeout: parseInt(process.env.DB_QUERY_TIMEOUT || '30000', 10),
    
    // Application name for monitoring
    application_name: process.env.APP_NAME || 'expert_near_backend'
  },
  
  // Cache configuration for better performance
  cache: {
    duration: parseInt(process.env.DB_CACHE_DURATION || '30000', 10), // 30 seconds
    type: 'redis',
    options: {
      host: process.env.REDIS_HOST || 'localhost',
      port: parseInt(process.env.REDIS_PORT || '6379', 10),
      password: process.env.REDIS_PASSWORD || undefined,
      db: parseInt(process.env.REDIS_CACHE_DB || '1', 10)
    }
  }
});

/**
 * Initialize database connection with premium error handling
 */
export const initializeDatabase = async (): Promise<void> => {
  try {
    console.log('🔄 Initializing premium database connection...');
    
    if (!AppDataSource.isInitialized) {
      await AppDataSource.initialize();
    }
    
    // Test the connection
    await AppDataSource.query('SELECT 1');
    
    console.log('✅ Premium PostgreSQL database connected successfully');
    console.log(`📊 Database: ${(AppDataSource.options as any).database}`);
    console.log(`🏠 Host: ${(AppDataSource.options as any).host}:${(AppDataSource.options as any).port}`);
    
    // Log connection pool info
    if ((AppDataSource.driver as any).master) {
      console.log(`🔗 Connection pool configured: max=${AppDataSource.options.extra?.max || 20}, min=${AppDataSource.options.extra?.min || 2}`);
    }
    
  } catch (error) {
    console.error('❌ Failed to initialize database connection:', error);
    throw new Error(`Database connection failed: ${error}`);
  }
};

/**
 * Close database connection gracefully
 */
export const closeDatabase = async (): Promise<void> => {
  try {
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
      console.log('✅ Database connection closed gracefully');
    }
  } catch (error) {
    console.error('❌ Error closing database connection:', error);
    throw error;
  }
};

/**
 * Health check for database connection
 */
export const checkDatabaseHealth = async (): Promise<{
  status: 'healthy' | 'unhealthy';
  details: any;
}> => {
  try {
    // Test basic connectivity
    const result = await AppDataSource.query('SELECT NOW() as current_time, version() as postgres_version');
    
    // Get connection pool stats if available
    const poolStats = (AppDataSource.driver as any).master ? {
      totalConnections: ((AppDataSource.driver as any).master as any).totalCount || 0,
      idleConnections: ((AppDataSource.driver as any).master as any).idleCount || 0,
      waitingClients: ((AppDataSource.driver as any).master as any).waitingCount || 0
    } : null;
    
    return {
      status: 'healthy',
      details: {
        connected: true,
        currentTime: result[0]?.current_time,
        postgresVersion: result[0]?.postgres_version,
        poolStats,
        database: (AppDataSource.options as any).database,
        host: (AppDataSource.options as any).host
      }
    };
    
  } catch (error) {
    console.error('Database health check failed:', error);
    return {
      status: 'unhealthy',
      details: {
        connected: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        database: (AppDataSource.options as any).database,
        host: (AppDataSource.options as any).host
      }
    };
  }
};

/**
 * Get database statistics for monitoring
 */
export const getDatabaseStats = async () => {
  try {
    const [
      connectionStats,
      databaseSize,
      tableStats
    ] = await Promise.all([
      // Connection statistics
      AppDataSource.query(`
        SELECT 
          count(*) as total_connections,
          count(*) FILTER (WHERE state = 'active') as active_connections,
          count(*) FILTER (WHERE state = 'idle') as idle_connections
        FROM pg_stat_activity 
        WHERE datname = current_database()
      `),
      
      // Database size
      AppDataSource.query(`
        SELECT pg_size_pretty(pg_database_size(current_database())) as size
      `),
      
      // Table statistics
      AppDataSource.query(`
        SELECT 
          schemaname,
          tablename,
          n_tup_ins as inserts,
          n_tup_upd as updates,
          n_tup_del as deletes,
          n_live_tup as live_tuples,
          n_dead_tup as dead_tuples
        FROM pg_stat_user_tables
        ORDER BY n_live_tup DESC
        LIMIT 10
      `)
    ]);
    
    return {
      connections: connectionStats[0],
      database_size: databaseSize[0]?.size,
      top_tables: tableStats,
      timestamp: new Date().toISOString()
    };
    
  } catch (error) {
    console.error('Failed to get database statistics:', error);
    throw error;
  }
};