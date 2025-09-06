/**
 * Expert Near - Database Seeding Coordinator
 * Manages all database seeding operations
 */
import { seedCategories, clearCategories } from './categories.seed';
export declare class DatabaseSeeder {
    static seedAll(): Promise<void>;
    static clearAll(): Promise<void>;
    static reseed(): Promise<void>;
}
export { seedCategories, clearCategories };
