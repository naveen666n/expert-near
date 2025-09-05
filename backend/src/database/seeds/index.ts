/**
 * Expert Near - Database Seeding Coordinator
 * Manages all database seeding operations
 */

import { AppDataSource, initializeDatabase } from '../connection';
import { seedCategories, clearCategories } from './categories.seed';
import { seedServices, clearServices } from './services.seed';

export class DatabaseSeeder {
  static async seedAll(): Promise<void> {
    try {
      console.log('🌱 Starting database seeding process...');
      console.log('='.repeat(50));
      
      // Initialize database connection
      if (!AppDataSource.isInitialized) {
        await initializeDatabase();
      }
      
      // Seed in dependency order
      await seedCategories();
      await seedServices();
      
      console.log('='.repeat(50));
      console.log('🎉 All database seeding completed successfully!');
      
    } catch (error) {
      console.error('❌ Database seeding failed:', error);
      throw error;
    }
  }
  
  static async clearAll(): Promise<void> {
    try {
      console.log('🗑️  Starting database clearing process...');
      console.log('='.repeat(50));
      
      // Initialize database connection
      if (!AppDataSource.isInitialized) {
        await initializeDatabase();
      }
      
      // Clear in reverse dependency order
      await clearServices();
      await clearCategories();
      
      console.log('='.repeat(50));
      console.log('✅ All database data cleared successfully!');
      
    } catch (error) {
      console.error('❌ Database clearing failed:', error);
      throw error;
    }
  }
  
  static async reseed(): Promise<void> {
    try {
      console.log('🔄 Reseeding database...');
      
      await this.clearAll();
      await this.seedAll();
      
      console.log('🎉 Database reseeding completed!');
      
    } catch (error) {
      console.error('❌ Database reseeding failed:', error);
      throw error;
    }
  }
}

// CLI interface
const command = process.argv[2];

async function runSeeder() {
  try {
    switch (command) {
      case 'seed':
        await DatabaseSeeder.seedAll();
        break;
        
      case 'clear':
        await DatabaseSeeder.clearAll();
        break;
        
      case 'reseed':
        await DatabaseSeeder.reseed();
        break;
        
      case 'categories':
        if (!AppDataSource.isInitialized) {
          await initializeDatabase();
        }
        await seedCategories();
        break;
        
      case 'services':
        if (!AppDataSource.isInitialized) {
          await initializeDatabase();
        }
        await seedServices();
        break;
        
      default:
        console.log(`
🌱 Expert Near Database Seeder

Usage: npm run seed [command]

Commands:
  seed      - Seed all data (categories + services)
  clear     - Clear all data
  reseed    - Clear and reseed all data
  categories - Seed only categories
  services   - Seed only services

Examples:
  npm run seed
  npm run seed clear
  npm run seed reseed
  npm run seed categories
        `);
        return;
    }
    
    // Close database connection
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
      console.log('🔌 Database connection closed');
    }
    
    process.exit(0);
    
  } catch (error) {
    console.error('💥 Seeder error:', error);
    
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
    }
    
    process.exit(1);
  }
}

// Run seeder if this file is executed directly
if (require.main === module) {
  runSeeder();
}

export { seedCategories, seedServices, clearCategories, clearServices };