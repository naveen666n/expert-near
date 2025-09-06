/**
 * Expert Near - Unified Backend Server
 * Single server with PostgreSQL connection and all essential routes
 */
import { Application } from 'express';
declare class ExpertNearServer {
    private app;
    private port;
    constructor();
    /**
     * Initialize Express middleware for security and performance
     */
    private initializeMiddleware;
    /**
     * Initialize API routes
     */
    private initializeRoutes;
    /**
     * Initialize error handling middleware
     */
    private initializeErrorHandling;
    /**
     * Initialize database connection
     */
    private initializeDatabase;
    /**
     * Start the server
     */
    start(): Promise<void>;
    /**
     * Graceful shutdown
     */
    private shutdown;
    /**
     * Get the Express app instance (for testing)
     */
    getApp(): Application;
}
export default ExpertNearServer;
