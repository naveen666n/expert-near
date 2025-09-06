"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const typeorm_1 = require("typeorm");
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const AppDataSource = new typeorm_1.DataSource({
    type: 'postgres',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    username: process.env.DB_USERNAME || 'postgres',
    password: process.env.DB_PASSWORD || 'password',
    database: process.env.DB_DATABASE || 'expert_near_dev',
    synchronize: false,
    logging: true,
    entities: [] // No entities for now
});
async function testDatabase() {
    try {
        console.log('🔄 Testing database connection...');
        await AppDataSource.initialize();
        console.log('✅ Database connection successful!');
        const result = await AppDataSource.query('SELECT version()');
        console.log('📊 PostgreSQL version:', result[0].version);
        const tables = await AppDataSource.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      ORDER BY table_name
    `);
        console.log('📋 Existing tables:', tables.map((t) => t.table_name));
        await AppDataSource.destroy();
        console.log('✅ Database test completed successfully!');
    }
    catch (error) {
        console.error('❌ Database test failed:', error);
        process.exit(1);
    }
}
testDatabase();
//# sourceMappingURL=test-db.js.map