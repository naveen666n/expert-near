"use strict";
/**
 * Expert Near - Database Seeding Coordinator
 * Manages all database seeding operations
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.clearCategories = exports.seedCategories = exports.DatabaseSeeder = void 0;
const connection_1 = require("../connection");
const categories_seed_1 = require("./categories.seed");
Object.defineProperty(exports, "seedCategories", { enumerable: true, get: function () { return categories_seed_1.seedCategories; } });
Object.defineProperty(exports, "clearCategories", { enumerable: true, get: function () { return categories_seed_1.clearCategories; } });
class DatabaseSeeder {
    static async seedAll() {
        try {
            console.log('🌱 Starting database seeding process...');
            console.log('='.repeat(50));
            // Initialize database connection
            if (!connection_1.AppDataSource.isInitialized) {
                await (0, connection_1.initializeDatabase)();
            }
            // Seed in dependency order
            await (0, categories_seed_1.seedCategories)();
            console.log('='.repeat(50));
            console.log('🎉 All database seeding completed successfully!');
        }
        catch (error) {
            console.error('❌ Database seeding failed:', error);
            throw error;
        }
    }
    static async clearAll() {
        try {
            console.log('🗑️  Starting database clearing process...');
            console.log('='.repeat(50));
            // Initialize database connection
            if (!connection_1.AppDataSource.isInitialized) {
                await (0, connection_1.initializeDatabase)();
            }
            // Clear in reverse dependency order
            await (0, categories_seed_1.clearCategories)();
            console.log('='.repeat(50));
            console.log('✅ All database data cleared successfully!');
        }
        catch (error) {
            console.error('❌ Database clearing failed:', error);
            throw error;
        }
    }
    static async reseed() {
        try {
            console.log('🔄 Reseeding database...');
            await this.clearAll();
            await this.seedAll();
            console.log('🎉 Database reseeding completed!');
        }
        catch (error) {
            console.error('❌ Database reseeding failed:', error);
            throw error;
        }
    }
}
exports.DatabaseSeeder = DatabaseSeeder;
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
                if (!connection_1.AppDataSource.isInitialized) {
                    await (0, connection_1.initializeDatabase)();
                }
                await (0, categories_seed_1.seedCategories)();
                break;
            case 'services':
                console.log('⚠️ Services seeding not available - implement as needed');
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
        if (connection_1.AppDataSource.isInitialized) {
            await connection_1.AppDataSource.destroy();
            console.log('🔌 Database connection closed');
        }
        process.exit(0);
    }
    catch (error) {
        console.error('💥 Seeder error:', error);
        if (connection_1.AppDataSource.isInitialized) {
            await connection_1.AppDataSource.destroy();
        }
        process.exit(1);
    }
}
// Run seeder if this file is executed directly
if (require.main === module) {
    runSeeder();
}
//# sourceMappingURL=index.js.map