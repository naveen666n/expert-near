/**
 * Expert Near Backend Server with Database Integration
 */
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { AppDataSource, initializeDatabase } from './database/simple-connection';
import { User } from './models/User';
import { ServiceCategory } from './models/ServiceCategory';

// Load environment variables
dotenv.config();

const app = express();
const port = parseInt(process.env.PORT || '5000', 10);

// Basic middleware
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3001',
  credentials: true
}));

app.use(express.json());

// Health check endpoint
app.get('/health', async (_req, res) => {
  try {
    // Test database connection
    const dbHealthy = AppDataSource.isInitialized;
    const result = dbHealthy ? await AppDataSource.query('SELECT NOW()') : null;
    
    res.json({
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
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// API status endpoint
app.get('/api/v1/status', async (_req, res) => {
  try {
    // Get database stats
    const userCount = AppDataSource.isInitialized ? 
      await AppDataSource.getRepository(User).count() : 0;
    const categoryCount = AppDataSource.isInitialized ? 
      await AppDataSource.getRepository(ServiceCategory).count() : 0;

    res.json({
      message: 'Expert Near Premium API is running! 🚀',
      version: '1.0.0',
      environment: process.env.NODE_ENV || 'development',
      database: {
        connected: AppDataSource.isInitialized,
        users: userCount,
        categories: categoryCount
      },
      features: {
        authentication: '✅ Database Models Ready',
        database: '✅ PostgreSQL Connected', 
        services: '✅ Service Models Ready',
        experts: '✅ Expert Models Ready',
        bookings: '✅ Booking Models Ready'
      }
    });
  } catch (error) {
    res.status(500).json({
      error: 'Database not available',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Database info endpoint
app.get('/api/v1/database/info', async (_req, res) => {
  try {
    if (!AppDataSource.isInitialized) {
      res.status(503).json({ error: 'Database not initialized' });
      return;
    }

    const result = await AppDataSource.query('SELECT version()');
    const tables = await AppDataSource.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      ORDER BY table_name
    `);

    res.json({
      version: result[0].version,
      tables: tables.map((t: any) => t.table_name),
      connection: {
        host: (AppDataSource.options as any).host || 'localhost',
        port: (AppDataSource.options as any).port || 5432,
        database: AppDataSource.options.database,
        username: (AppDataSource.options as any).username || 'postgres'
      }
    });
  } catch (error) {
    res.status(500).json({
      error: 'Database query failed',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Simple user endpoints for testing
app.get('/api/v1/users/count', async (_req, res) => {
  try {
    const count = await AppDataSource.getRepository(User).count();
    res.json({ count });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Unknown error' });
  }
});

app.get('/api/v1/categories/count', async (_req, res) => {
  try {
    const count = await AppDataSource.getRepository(ServiceCategory).count();
    res.json({ count });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Unknown error' });
  }
});

// Initialize database and start server
async function startServer() {
  try {
    console.log('🔄 Initializing database connection...');
    await initializeDatabase();
    
    // Start HTTP server
    app.listen(port, () => {
      console.log(`
🚀 Expert Near Backend (With Database) is running!

📊 Environment: ${process.env.NODE_ENV || 'development'}  
🌐 Server: http://localhost:${port}
💎 Status: http://localhost:${port}/api/v1/status
🏥 Health: http://localhost:${port}/health
🗄️  Database: http://localhost:${port}/api/v1/database/info

✅ Database models loaded and ready!
      `);
    });

  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

startServer();

export default app;