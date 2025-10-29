// Admin Authorization Fix - Browser Console Script
// Run this in your browser's developer console when you're logged in as admin

console.log('🔧 ADMIN AUTHORIZATION DIAGNOSTIC & FIX TOOL');
console.log('==========================================');

// Check current user
function checkCurrentUser() {
  if (typeof Meteor === 'undefined') {
    console.log('❌ Meteor not available - are you on the website?');
    return;
  }

  const user = Meteor.user();
  if (!user) {
    console.log('❌ No user logged in');
    return;
  }

  console.log('👤 Current User Info:');
  console.log('  User ID:', user._id);
  console.log('  Username:', user.username);
  console.log('  Email:', user.emails?.[0]?.address);
  console.log('  Profile:', user.profile);
  console.log('  Role:', user.profile?.role);
  console.log('  Is Admin?:', user.profile?.role === 'admin');
  console.log('  Role Type:', typeof user.profile?.role);
  console.log('');

  return user;
}

// Test admin diagnosis method
async function testAdminDiagnosis() {
  console.log('🔍 Testing admin.diagnoseUser method...');
  
  try {
    const result = await Meteor.callAsync('admin.diagnoseUser');
    console.log('✅ Admin Diagnosis Result:', result);
    return result;
  } catch (error) {
    console.log('❌ Admin Diagnosis Error:', error);
    return null;
  }
}

// Test list all users method
async function testListUsers() {
  console.log('👥 Testing admin.listAllUsers method...');
  
  try {
    const result = await Meteor.callAsync('admin.listAllUsers');
    console.log('✅ Users List:', result);
    return result;
  } catch (error) {
    console.log('❌ List Users Error:', error);
    return null;
  }
}

// Fix admin role for current user
async function fixMyAdminRole() {
  console.log('🛠️ Fixing admin role for current user...');
  
  try {
    const result = await Meteor.callAsync('admin.ensureAdminRole');
    console.log('✅ Admin Role Fix Result:', result);
    return result;
  } catch (error) {
    console.log('❌ Admin Role Fix Error:', error);
    return null;
  }
}

// Test photos.clearWall method directly
async function testClearWallMethod() {
  console.log('🧹 Testing photos.clearWall method...');
  
  try {
    const result = await Meteor.callAsync('photos.clearWall', 'confirm');
    console.log('✅ Clear Wall Result:', result);
    return result;
  } catch (error) {
    console.log('❌ Clear Wall Error:', error);
    console.log('  Error Code:', error.error);
    console.log('  Error Message:', error.message);
    return null;
  }
}

// Complete diagnostic and fix workflow
async function runCompleteDiagnostic() {
  console.log('🚀 RUNNING COMPLETE ADMIN DIAGNOSTIC');
  console.log('====================================');
  
  // Step 1: Check current user
  const user = checkCurrentUser();
  if (!user) return;
  
  // Step 2: Test admin methods
  const diagnosis = await testAdminDiagnosis();
  const users = await testListUsers();
  
  // Step 3: If user is not admin, try to fix
  if (user.profile?.role !== 'admin') {
    console.log('🔄 User is not admin, attempting to fix...');
    await fixMyAdminRole();
    
    // Refresh user data
    const refreshedUser = Meteor.user();
    console.log('🔄 Refreshed User Info:', {
      role: refreshedUser.profile?.role,
      isAdmin: refreshedUser.profile?.role === 'admin'
    });
    
    if (refreshedUser.profile?.role === 'admin') {
      console.log('✅ SUCCESS: Admin role has been fixed!');
      console.log('🧹 Testing clear wall method now...');
      await testClearWallMethod();
    } else {
      console.log('❌ FAILED: Could not fix admin role');
    }
  } else {
    console.log('✅ User is already admin');
    console.log('🧹 Testing clear wall method...');
    await testClearWallMethod();
  }
  
  console.log('🎯 DIAGNOSTIC COMPLETE');
}

// Quick test for clear wall
async function quickClearWallTest() {
  console.log('🧹 QUICK CLEAR WALL TEST');
  console.log('=======================');
  
  const user = Meteor.user();
  if (!user) {
    console.log('❌ No user logged in');
    return;
  }
  
  console.log('👤 Current user role:', user.profile?.role);
  console.log('👤 Is admin?:', user.profile?.role === 'admin');
  
  if (user.profile?.role !== 'admin') {
    console.log('🔄 Attempting to fix admin role first...');
    await fixMyAdminRole();
    
    const refreshedUser = Meteor.user();
    console.log('🔄 Updated role:', refreshedUser.profile?.role);
  }
  
  console.log('🧹 Testing clear wall...');
  await testClearWallMethod();
}

// Auto-run if user is available
if (typeof Meteor !== 'undefined') {
  console.log('💡 Available commands:');
  console.log('  runCompleteDiagnostic() - Full diagnostic and fix');
  console.log('  quickClearWallTest() - Quick clear wall test');
  console.log('  checkCurrentUser() - Check current user info');
  console.log('  fixMyAdminRole() - Fix admin role for current user');
  console.log('  testClearWallMethod() - Test clear wall directly');
  console.log('');
  
  // Auto-run if user is logged in
  if (Meteor.user()) {
    console.log('🔄 User detected, running diagnostic...');
    setTimeout(() => {
      runCompleteDiagnostic();
    }, 1000);
  } else {
    console.log('⚠️ No user logged in. Please login first.');
  }
} else {
  console.log('❌ Meteor not available');
}