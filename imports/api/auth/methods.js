import { Meteor } from 'meteor/meteor';
import { Accounts } from 'meteor/accounts-base';
import { check } from 'meteor/check';

Meteor.methods({
  // Registration
 async 'users.register'({ username, email, password, name, contact, collegeName, year }) {
    check(username, String);
    check(email, String);
    check(password, String);

    // Check if username OR email exists
    const existingUserByUsername = await Meteor.users.rawCollection().findOne({ username });
    const existingUserByEmail = await Meteor.users.rawCollection().findOne({ 'emails.address': email });

    if (existingUserByUsername || existingUserByEmail) {
      throw new Meteor.Error('user-exists', 'Username or email already exists');
    }

    const userId = Accounts.createUser({
      username,
      email,
      password,
      profile: { role: 'member', name }, // Include name in profile
    });

    // Create member profile with all data
    Meteor.call('members.createProfile', userId, {
      name: name || username,
      email,
      contact: contact || '',
      collegeName: collegeName || '',
      year: year || ''
    });

    return { userId };
  },

  // Optional: exposed login info
 async 'users.login'({ email, password }) {
    check(email, String);
    check(password, String);

    const user = await Meteor.users.rawCollection().findOne({ 'emails.address': email });
    if (!user) throw new Meteor.Error('user-not-found', 'User does not exist');

    return { userId: user._id, username: user.username, role: user.profile.role };
  },

  // Create admin account
  async 'users.createAdmin'({ username, email, password, name }) {
    check(username, String);
    check(email, String);
    check(password, String);
    check(name, String);

    // Check if admin account already exists
    const existingAdmin = await Meteor.users.rawCollection().findOne({ 'emails.address': email });
    if (existingAdmin) {
      throw new Meteor.Error('admin-exists', 'Admin account already exists');
    }

    const userId = Accounts.createUser({
      username,
      email,
      password,
      profile: { role: 'admin', name },
    });

    // Create member profile with admin data
    Meteor.call('members.createProfile', userId, {
      name: name,
      email,
      contact: '',
      collegeName: 'Admin',
      year: ''
    });

    return { userId };
  },

  // Create default admin for development
  async 'users.createDefaultAdmin'() {
    try {
      const adminEmail = 'admin@admin.com';
      const adminPassword = 'admin123';
      
      const existingAdmin = await Meteor.users.rawCollection().findOne({ 'emails.address': adminEmail });
      if (existingAdmin) {
        console.log('✅ Default admin already exists:', existingAdmin.username);
        
        // Ensure the admin has the correct role
        if (existingAdmin.profile?.role !== 'admin') {
          console.log('🔧 Fixing admin role...');
          await Meteor.users.rawCollection().updateOne(
            { _id: existingAdmin._id },
            { $set: {
              'profile.role': 'admin',
              'profile.name': existingAdmin.profile?.name || 'System Administrator'
            } }
          );
        }
        
        return { userId: existingAdmin._id, email: adminEmail, password: adminPassword };
      }

      console.log('🚀 Creating new default admin...');
      
      const userId = Accounts.createUser({
        username: 'admin',
        email: adminEmail,
        password: adminPassword,
        profile: {
          role: 'admin',
          name: 'System Administrator',
          isAdmin: true // Additional flag for compatibility
        },
      });

      Meteor.call('members.createProfile', userId, {
        name: 'System Administrator',
        email: adminEmail,
        contact: '',
        collegeName: 'System',
        year: ''
      });
      
      console.log('✅ Default admin created successfully:', adminEmail);
      return { userId, email: adminEmail, password: adminPassword };
    } catch (error) {
      console.error('❌ Error creating default admin:', error);
      throw error;
    }
  },

  // Utility method to verify and fix admin roles
  async 'users.verifyAndFixAdminRoles'() {
    try {
      console.log('🔍 Verifying admin roles...');
      
      const allUsers = await Meteor.users.rawCollection().find({}).toArray();
      const adminUsers = allUsers.filter(user =>
        user.profile?.role === 'admin' ||
        user.profile?.isAdmin === true ||
        user.username === 'admin'
      );
      
      console.log(`Found ${adminUsers.length} admin users:`, adminUsers.map(u => ({
        username: u.username,
        email: u.emails?.[0]?.address,
        role: u.profile?.role,
        isAdmin: u.profile?.isAdmin
      })));
      
      // Fix any admin users missing the 'admin' role
      for (const admin of adminUsers) {
        if (admin.profile?.role !== 'admin') {
          console.log(`🔧 Fixing admin role for ${admin.username}...`);
          await Meteor.users.rawCollection().updateOne(
            { _id: admin._id },
            { $set: {
              'profile.role': 'admin',
              'profile.isAdmin': true
            } }
          );
        }
      }
      
      return {
        success: true,
        totalUsers: allUsers.length,
        adminUsers: adminUsers.length,
        fixedRoles: adminUsers.filter(u => u.profile?.role !== 'admin').length
      };
    } catch (error) {
      console.error('❌ Error verifying admin roles:', error);
      throw error;
    }
  },
});
