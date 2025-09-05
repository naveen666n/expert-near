import { DataSource } from 'typeorm';
import { User, UserRole, UserStatus } from '../models/User';

export const setupMasterAdmins = async (dataSource: DataSource): Promise<void> => {
  try {
    const userRepo = dataSource.getRepository(User);

    // Master admin accounts configuration
    const masterAdmins = [
      {
        first_name: 'Master',
        last_name: 'Admin One',
        email: 'master.admin1@expertNear.com',
        mobile: '+1-555-0001',
        password: 'MasterAdmin@2024!',
        role: UserRole.ADMIN
      },
      {
        first_name: 'Master',
        last_name: 'Admin Two', 
        email: 'master.admin2@expertNear.com',
        mobile: '+1-555-0002',
        password: 'MasterAdmin@2024!',
        role: UserRole.ADMIN
      },
      {
        first_name: 'Master',
        last_name: 'Admin Three',
        email: 'master.admin3@expertNear.com',
        mobile: '+1-555-0003',
        password: 'MasterAdmin@2024!',
        role: UserRole.ADMIN
      }
    ];

    console.log('Setting up master admin accounts...');

    for (const adminData of masterAdmins) {
      // Check if admin already exists
      const existingAdmin = await userRepo.findOne({
        where: { email: adminData.email }
      });

      if (!existingAdmin) {
        // Create new master admin
        const admin = userRepo.create({
          ...adminData,
          password_hash: adminData.password, // This will be hashed by @BeforeInsert hook
          email_verified: true, // Master admins are pre-verified
          status: UserStatus.ACTIVE,
          is_master_admin: true // Flag to identify master admins
        });
        
        // Remove the plain password before saving
        delete (admin as any).password;

        await userRepo.save(admin);
        console.log(`✅ Created master admin: ${adminData.email}`);
      } else {
        console.log(`⚠️  Master admin already exists: ${adminData.email}`);
      }
    }

    console.log('Master admin setup completed successfully!');
    console.log('\n📋 Master Admin Credentials:');
    console.log('Email: master.admin1@expertNear.com | Password: MasterAdmin@2024!');
    console.log('Email: master.admin2@expertNear.com | Password: MasterAdmin@2024!');
    console.log('Email: master.admin3@expertNear.com | Password: MasterAdmin@2024!');

  } catch (error) {
    console.error('❌ Failed to setup master admins:', error);
    throw error;
  }
};

// Standalone script execution
if (require.main === module) {
  const setupMasterAdminsScript = async () => {
    const { AppDataSource } = require('../database/connection');
    
    try {
      await AppDataSource.initialize();
      console.log('Database connected successfully');
      
      await setupMasterAdmins(AppDataSource);
      
      await AppDataSource.destroy();
      console.log('Database connection closed');
      
    } catch (error) {
      console.error('Script execution failed:', error);
      process.exit(1);
    }
  };
  
  setupMasterAdminsScript();
}