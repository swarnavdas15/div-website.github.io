import { Meteor } from 'meteor/meteor';
import { Mongo } from 'meteor/mongo';

// Diagnostic script to check and fix admin authorization issues
Meteor.methods({
  // Check current user profile and role
  'admin.diagnoseUser': async function() {
    const user = this.userId ? await Meteor.users.findOneAsync(this.userId) : null;
    
    if (!user) {
      return {
        loggedIn: false,
        message: 'No user logged in'
      };
    }

    return {
      loggedIn: true,
      userId: user._id,
      username: user.username,
      email: user.emails?.[0]?.address,
      profile: user.profile,
      hasProfile: !!user.profile,
      role: user.profile?.role,
      roleType: typeof user.profile?.role,
      isAdmin: user.profile?.role === 'admin'
    };
  },

  // List all users and their roles
  'admin.listAllUsers': async function() {
    const users = await Meteor.users.rawCollection().find({}).toArray();
    
    return users.map(user => ({
      userId: user._id,
      username: user.username,
      email: user.emails?.[0]?.address,
      role: user.profile?.role || 'no-role',
      hasProfile: !!user.profile,
      createdAt: user.createdAt
    }));
  },

  // Fix admin role for a specific user
  'admin.fixUserRole': async function(userId, role = 'admin') {
    if (!this.userId) {
      throw new Meteor.Error('not-authorized', 'You must be logged in');
    }

    // Check if current user is admin
    const currentUser = await Meteor.users.findOneAsync(this.userId);
    if (currentUser?.profile?.role !== 'admin') {
      throw new Meteor.Error('not-authorized', 'Only admins can fix user roles');
    }

    // Update the target user's role
    const result = await Meteor.users.updateAsync(userId, {
      $set: { 'profile.role': role }
    });

    return {
      success: true,
      modifiedCount: result,
      message: `User role updated to ${role}`
    };
  },

  // Create or ensure admin role for current user
  'admin.ensureAdminRole': async function() {
    if (!this.userId) {
      throw new Meteor.Error('not-authorized', 'You must be logged in');
    }

    const currentUser = await Meteor.users.findOneAsync(this.userId);
    const currentRole = currentUser?.profile?.role;

    if (currentRole === 'admin') {
      return {
        success: true,
        message: 'You are already an admin'
      };
    }

    // Update current user to admin
    const result = await Meteor.users.updateAsync(this.userId, {
      $set: { 'profile.role': 'admin' }
    });

    return {
      success: true,
      modifiedCount: result,
      message: 'Your role has been updated to admin'
    };
  }
});

// Run on startup to log admin status
Meteor.startup(async () => {
  console.log('=== ADMIN DIAGNOSIS STARTUP ===');
  
  // Check for default admin
  const adminEmail = 'admin@admin.com';
  const defaultAdmin = await Meteor.users.rawCollection().findOne({ 'emails.address': adminEmail });
  
  if (defaultAdmin) {
    console.log('✅ Default admin found:', {
      userId: defaultAdmin._id,
      username: defaultAdmin.username,
      email: adminEmail,
      role: defaultAdmin.profile?.role,
      hasProfile: !!defaultAdmin.profile
    });
  } else {
    console.log('❌ Default admin not found');
  }
  
  // Count total users by role
  const totalUsers = await Meteor.users.rawCollection().countDocuments();
  const adminUsers = await Meteor.users.rawCollection().countDocuments({ 'profile.role': 'admin' });
  const memberUsers = await Meteor.users.rawCollection().countDocuments({ 'profile.role': 'member' });
  
  console.log('User statistics:', {
    total: totalUsers,
    admins: adminUsers,
    members: memberUsers,
    others: totalUsers - adminUsers - memberUsers
  });
  
  console.log('=== ADMIN DIAGNOSIS COMPLETE ===');
});

// Helper function to check if user is admin
export function isAdmin(user) {
  return user?.profile?.role === 'admin';
}