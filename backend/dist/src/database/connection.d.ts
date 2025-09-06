/**
 * Expert Near - Premium Database Connection Configuration
 * PostgreSQL + TypeORM setup for scalable, investor-grade architecture
 */
import { DataSource } from 'typeorm';
/**
 * Premium PostgreSQL Data Source Configuration
 */
export declare const AppDataSource: DataSource;
/**
 * Initialize database connection with premium error handling
 */
export declare const initializeDatabase: () => Promise<void>;
/**
 * Close database connection gracefully
 */
export declare const closeDatabase: () => Promise<void>;
/**
 * Health check for database connection
 */
export declare const checkDatabaseHealth: () => Promise<{
    status: "healthy" | "unhealthy";
    details: any;
}>;
/**
 * Get database statistics for monitoring
 */
export declare const getDatabaseStats: () => Promise<{
    connections: any;
    database_size: any;
    top_tables: any;
    timestamp: string;
}>;
