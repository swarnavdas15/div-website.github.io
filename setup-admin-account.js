import { Meteor } from 'meteor/meteor';
import { Accounts } from 'meteor/accounts-base';

console.log('🔧 Setting up Admin Account...\n');

// Method to create admin account
const createAdminAccount = async () => {
  try {
    // Check if admin already exists
    const existingAdmin = await Meteor.users.rawCollection().findOne({
      'emails.address': 'admin@example.com'
    });
    
    if (existingAdmin) {
      console.log('✅ Admin account already exists:', existingAdmin.username);
      console.log('📝 Login credentials:');
      console.log('   Email: admin@example.com');
      console.log('   Password: admin123');
      return existingAdmin._id;
    }
    
    // Create new admin account
    const userId = Accounts.createUser({
      username: 'admin',
      email: 'admin@example.com',
      password: 'admin123',
      profile: { 
        role: 'admin', 
        name: 'System Administrator' 
      },
    });
    
    console.log('✅ Admin account created successfully!');
    console.log('📝 Login credentials:');
    console.log('   Email: admin@example.com');
    console.log('   Password: admin123');
    console.log('   Username: admin');
    
    return userId;
  } catch (error) {
    console.error('❌ Error creating admin account:', error);
    throw error;
  }
};

// Alternative method using the existing auth system
const createAdminViaMethod = async () => {
  try {
    console.log('🔄 Creating admin via auth method...');
    const result = await Meteor.callAsync('users.createDefaultAdmin');
    console.log('✅ Admin created via method:', result);
    return result;
  } catch (error) {
    console.error('❌ Error creating admin via method:', error);
    throw error;
  }
};

// Main function
const setupAdmin = async () => {
  console.log('🚀 Starting admin setup...\n');
  
  try {
    // First try the auth method
    try {
      const result = await createAdminViaMethod();
      console.log('\n🎉 Admin setup completed successfully!');
      console.log('💡 Now you can login with these credentials:');
      console.log('   Email: admin@admin.com');
      console.log('   Password: admin123');
    } catch (methodError) {
      console.log('⚠️ Auth method failed, trying direct creation...');
      const userId = await createAdminAccount();
      console.log('\n🎉 Admin setup completed successfully!');
    }
    
    // Verify the admin was created
    console.log('\n🔍 Verifying admin account...');
    const adminCheck = await Meteor.callAsync('dev.checkAdmin');
    if (adminCheck.admin) {
      console.log('✅ Admin verification successful!');
      console.log('👤 Admin details:', adminCheck.admin);
    } else {
      console.log('❌ Admin verification failed');
    }
    
  } catch (error) {
    console.error('💥 Admin setup failed:', error);
  }
};

// Run the setup
setupAdmin();