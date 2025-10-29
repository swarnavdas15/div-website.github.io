import { Meteor } from 'meteor/meteor';
import { Accounts } from 'meteor/accounts-base';
import { MembersCollection } from '/imports/api/members/collection';

// Suppress deprecation warnings for meteor-node-stubs
if (typeof process !== 'undefined') {
  process.noDeprecation = true;
}

// Security configurations - disable insecure and autopublish
Meteor.startup(async () => {
  // Ensure insecure package is disabled
  if (Package.insecure) {
    delete Package.insecure;
  }

  // Ensure autopublish package is disabled
  if (Package.autopublish) {
    delete Package.autopublish;
  }

  // Add additional security configurations
  Meteor.settings.public = Meteor.settings.public || {};
  
  // Create admin user if doesn't exist
  await createDefaultAdmin();
  
  // Note: RateLimiter API has changed - commenting out for now
  // const { RateLimiter } = require('meteor/rate-limit');
  
  // Rate limit login attempts
  // RateLimiter.setRules([
  //   {
  //     uniqueId: (userId, ip) => ip,
  //     max: 5,
  //     timeWindow: 60000 // 1 minute
  //   }
  // ]);
});

// Admin creation function
async function createDefaultAdmin() {
  try {
    const adminEmail = 'admin@admin.com';
    const adminPassword = 'admin123';
    
    // Check if admin already exists
    const existingAdmin = await Meteor.users.rawCollection().findOne({ 'emails.address': adminEmail });
    if (existingAdmin) {
      return existingAdmin._id;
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

    return userId;
  } catch (error) {
    throw error;
  }
}

import '/imports/api/auth/methods';
import '/imports/api/members/methods';
import '/imports/api/members/publications';
import '/imports/api/users/methods';
import '/imports/api/events/methods';
import '/imports/api/events/publications';
import '/imports/api/memories/methods';
import '/imports/api/blogs/methods';
import '/imports/api/blogs/publications';
import '/imports/api/photos/methods';
import '/imports/api/photos/publications';
import '/imports/api/resources/methods';
import '/imports/api/projects/methods';
import '/imports/api/projects/publications';
import '/imports/api/resources/publications';

// Import admin creation for development methods
import '/imports/startup/server/create-default-admin';
import '/imports/startup/server/test-admin';
