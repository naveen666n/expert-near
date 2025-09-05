import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { DataSource } from 'typeorm';
import { SimpleUser } from './models/SimpleUser';

dotenv.config();

const app = express();
const port = parseInt(process.env.PORT || '5000', 10);

// Database connection
const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432', 10),
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || 'password',
  database: process.env.DB_DATABASE || 'expert_near_dev',
  synchronize: true, // This will create/update tables
  logging: true,
  entities: [SimpleUser]
});

// Middleware
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3001',
  credentials: true
}));

app.use(express.json());

// Health check endpoint
app.get('/health', async (_req, res) => {
  try {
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
    const userCount = AppDataSource.isInitialized ? 
      await AppDataSource.getRepository(SimpleUser).count() : 0;

    res.json({
      message: 'Expert Near API with Database Models! 🚀',
      version: '1.0.0',
      environment: process.env.NODE_ENV || 'development',
      database: {
        connected: AppDataSource.isInitialized,
        users: userCount
      },
      features: {
        authentication: '✅ User Model Ready',
        database: '✅ PostgreSQL Connected', 
        models: '✅ SimpleUser Model Active'
      }
    });
  } catch (error) {
    res.status(500).json({
      error: 'Database not available',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// User endpoints
app.get('/api/v1/users/count', async (_req, res) => {
  try {
    const count = await AppDataSource.getRepository(SimpleUser).count();
    res.json({ count });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Unknown error' });
  }
});

app.get('/api/v1/users', async (_req, res) => {
  try {
    const users = await AppDataSource.getRepository(SimpleUser)
      .find({ 
        select: ['id', 'first_name', 'last_name', 'email', 'role', 'status', 'created_at']
      });
    res.json({ users });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Unknown error' });
  }
});

// Create a test user endpoint
app.post('/api/v1/users/test', async (_req, res) => {
  try {
    const userRepo = AppDataSource.getRepository(SimpleUser);
    
    const testUser = userRepo.create({
      first_name: 'Test',
      last_name: 'User',
      email: `test-${Date.now()}@example.com`,
      password_hash: 'hashed_password_here',
      role: 'customer' as any,
      status: 'active' as any
    });
    
    await userRepo.save(testUser);
    
    res.json({
      message: 'Test user created successfully!',
      user: {
        id: testUser.id,
        name: `${testUser.first_name} ${testUser.last_name}`,
        email: testUser.email,
        role: testUser.role
      }
    });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Unknown error' });
  }
});

// Initialize and start server
async function startServer() {
  try {
    console.log('🔄 Initializing database connection...');
    await AppDataSource.initialize();
    console.log('✅ Database connected and models synchronized!');
    
    app.listen(port, () => {
      console.log(`
🚀 Expert Near Backend (With Models) is running!

📊 Environment: ${process.env.NODE_ENV || 'development'}  
🌐 Server: http://localhost:${port}
💎 Status: http://localhost:${port}/api/v1/status
🏥 Health: http://localhost:${port}/health
👥 Users: http://localhost:${port}/api/v1/users
🧪 Create Test User: POST http://localhost:${port}/api/v1/users/test

✅ Database models loaded and synchronized!
      `);
    });

  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

startServer();