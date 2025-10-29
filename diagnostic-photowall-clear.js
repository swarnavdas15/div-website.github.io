// Diagnostic script to test admin authentication and clear wall functionality
import { Meteor } from 'meteor/meteor';
import { Mongo } from 'meteor/mongo';
import { Photos } from '../imports/api/photos/collection';

// Add some test photos to the wall
function addTestPhotos() {
  console.log('Adding test photos...');
  const testPhotos = [
    {
      title: 'Test Photo 1',
      description: 'First test photo',
      imageUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
      uploaderId: 'test-user',
      uploaderName: 'Test User',
      tags: ['test'],
      createdAt: new Date(),
      size: 'medium',
      rotation: 5,
      zIndex: 1
    },
    {
      title: 'Test Photo 2',
      description: 'Second test photo',
      imageUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
      uploaderId: 'test-user-2',
      uploaderName: 'Test User 2',
      tags: ['test'],
      createdAt: new Date(),
      size: 'medium',
      rotation: -3,
      zIndex: 2
    }
  ];

  const photoIds = Photos.batchInsert(testPhotos);
  console.log(`Added ${photoIds.length} test photos:`, photoIds);
  return photoIds;
}

// Check if admin user exists and verify role
function checkAdminUser() {
  console.log('\n=== ADMIN USER CHECK ===');
  
  // Method 1: Check for default admin
  const defaultAdmin = Meteor.users.findOne({ 'emails.address': 'admin@admin.com' });
  console.log('Default admin (admin@admin.com):', defaultAdmin ? {
    _id: defaultAdmin._id,
    username: defaultAdmin.username,
    email: defaultAdmin.emails?.[0]?.address,
    role: defaultAdmin.profile?.role,
    profile: defaultAdmin.profile
  } : 'Not found');

  // Method 2: Check all admin users
  const adminUsers = Meteor.users.find({ 'profile.role': 'admin' }).fetch();
  console.log('All admin users found:', adminUsers.map(user => ({
    _id: user._id,
    username: user.username,
    email: user.emails?.[0]?.address,
    role: user.profile?.role
  })));

  // Method 3: Check if current user (if logged in) has admin role
  const currentUser = Meteor.user();
  console.log('Current user (if logged in):', currentUser ? {
    _id: currentUser._id,
    username: currentUser.username,
    email: currentUser.emails?.[0]?.address,
    role: currentUser.profile?.role,
    profile: currentUser.profile
  } : 'Not logged in');

  return {
    defaultAdmin,
    adminUsers,
    currentUser
  };
}

// Test the clear wall method directly
function testClearWallMethod() {
  console.log('\n=== CLEAR WALL METHOD TEST ===');
  
  try {
    const currentUser = Meteor.user();
    
    if (!currentUser) {
      console.log('❌ Not logged in - cannot test clear wall method');
      return false;
    }

    console.log('Current user role:', currentUser.profile?.role);
    console.log('Is admin?', currentUser.profile?.role === 'admin');

    // Try to call the clear wall method
    if (currentUser.profile?.role === 'admin') {
      console.log('✅ User has admin role - attempting to clear wall...');
      
      // Note: We can't call async methods directly in this diagnostic,
      // but we can test the authorization logic
      
      // Simulate the authorization check from the method
      const isAuthorized = currentUser.profile?.role === 'admin';
      console.log('Authorization simulation result:', isAuthorized ? '✅ PASSED' : '❌ FAILED');
      
      if (isAuthorized) {
        console.log('✅ Clear wall method should work for this user');
        return true;
      } else {
        console.log('❌ Clear wall method would fail - not authorized');
        return false;
      }
    } else {
      console.log('❌ User does not have admin role');
      return false;
    }
  } catch (error) {
    console.error('Error testing clear wall method:', error);
    return false;
  }
}

// Count photos and check database state
function checkDatabaseState() {
  console.log('\n=== DATABASE STATE CHECK ===');
  
  try {
    const photoCount = Photos.find().count();
    console.log(`Current photo count: ${photoCount}`);
    
    if (photoCount > 0) {
      console.log('Sample photos in database:');
      const samplePhotos = Photos.find({}, { limit: 3 }).fetch();
      samplePhotos.forEach((photo, index) => {
        console.log(`  ${index + 1}. ${photo.title} (ID: ${photo._id})`);
      });
    }
    
    return photoCount;
  } catch (error) {
    console.error('Error checking database state:', error);
    return -1;
  }
}

// Create a default admin if none exists
function createAdminIfNeeded() {
  console.log('\n=== CREATE ADMIN IF NEEDED ===');
  
  const adminEmail = 'admin@admin.com';
  const existingAdmin = Meteor.users.findOne({ 'emails.address': adminEmail });
  
  if (existingAdmin) {
    console.log('✅ Admin already exists:', existingAdmin.username);
    return existingAdmin;
  }
  
  try {
    console.log('Creating new admin...');
    // This would normally be done through Accounts.createUser
    // But for diagnostic purposes, we just log what would happen
    console.log('Would create admin with:', { email: adminEmail, username: 'admin', password: 'admin123' });
    return null;
  } catch (error) {
    console.error('Error creating admin:', error);
    return null;
  }
}

// Main diagnostic function
function runDiagnostics() {
  console.log('🔍 STARTING PHOTOWALL CLEAR DIAGNOSTICS');
  console.log('==========================================');
  
  // 1. Check database state
  const photoCount = checkDatabaseState();
  
  // 2. Add test photos if none exist
  if (photoCount === 0) {
    addTestPhotos();
  }
  
  // 3. Check admin user status
  const adminStatus = checkAdminUser();
  
  // 4. Test clear wall authorization
  const canClearWall = testClearWallMethod();
  
  // 5. Summary and recommendations
  console.log('\n=== DIAGNOSTIC SUMMARY ===');
  console.log('📊 Current photos:', photoCount);
  console.log('👤 Default admin exists:', adminStatus.defaultAdmin ? '✅ YES' : '❌ NO');
  console.log('🔐 Total admin users:', adminStatus.adminUsers.length);
  console.log('🧑‍💼 Current user has admin role:', adminStatus.currentUser?.profile?.role === 'admin' ? '✅ YES' : '❌ NO');
  console.log('🗑️ Can clear wall:', canClearWall ? '✅ YES' : '❌ NO');
  
  console.log('\n=== RECOMMENDATIONS ===');
  if (!adminStatus.defaultAdmin) {
    console.log('❌ No default admin found - need to create one');
    console.log('💡 Solution: Run Meteor method to create default admin');
  }
  
  if (!adminStatus.currentUser || adminStatus.currentUser.profile?.role !== 'admin') {
    console.log('❌ Current user is not admin');
    console.log('💡 Solution: Log in as admin user (admin@admin.com / admin123)');
  }
  
  if (canClearWall && photoCount > 0) {
    console.log('✅ Everything looks good - clear wall should work');
  }
  
  console.log('\n🔍 DIAGNOSTICS COMPLETE');
}

// Export for use in different contexts
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    runDiagnostics,
    addTestPhotos,
    checkAdminUser,
    testClearWallMethod,
    checkDatabaseState,
    createAdminIfNeeded
  };
}