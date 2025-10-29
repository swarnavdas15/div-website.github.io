import { Meteor } from 'meteor/meteor';
import { Accounts } from 'meteor/accounts-base';
import { MembersCollection } from '/imports/api/members/collection';

async function createDefaultAdmin() {
  try {
    const adminEmail = 'admin@admin.com';
    const adminPassword = 'admin123';
    
    // Check if admin already exists
    const existingAdmin = await Meteor.users.rawCollection().findOne({ 'emails.address': adminEmail });
    if (existingAdmin) {
      return;
    }
    
    // Create admin user
    const userId = Accounts.createUser({
      username: 'admin',
      email: adminEmail,
      password: adminPassword,
      profile: { role: 'admin', name: 'System Administrator' },
    });

    // Create member profile
    await MembersCollection.insertAsync({
      userId: userId,
      name: 'System Administrator',
      email: adminEmail,
      contact: '',
      collegeName: 'System',
      year: '',
      createdAt: new Date(),
      disabled: false
    });
    
  } catch (error) {
    throw error;
  }
}

// This runs on server startup to create a default admin if none exists
Meteor.startup(async () => {
  try {
    await createDefaultAdmin();
  } catch (error) {
    throw error;
  }
});

// Allow manual admin creation via method
Meteor.methods({
  'dev.createAdmin': async function() {
    try {
      await createDefaultAdmin();
      return { success: true, message: 'Admin created successfully' };
    } catch (error) {
      throw error;
    }
  },
  
  'dev.checkAdmin': async function() {
    try {
      const adminEmail = 'admin@admin.com';
      const admin = await Meteor.users.rawCollection().findOne({ 'emails.address': adminEmail });
      return {
        admin: admin ? {
          _id: admin._id,
          username: admin.username,
          email: admin.emails?.[0]?.address,
          role: admin.profile?.role
        } : null
      };
    } catch (error) {
      throw error;
    }
  }
});