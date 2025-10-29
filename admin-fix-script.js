// Admin Fix and Verification Script
// Run this in the browser console to fix admin authentication issues

console.log('🔧 Starting Admin Authentication Fix...');
console.log('=====================================');

async function fixAdminAuthentication() {
  try {
    console.log('\n=== Step 1: Verify Default Admin Exists ===');
    
    // Check if dev.checkAdmin method is available
    if (typeof Meteor.callAsync === 'function') {
      const adminCheck = await Meteor.callAsync('dev.checkAdmin');
      console.log('Admin check result:', adminCheck);
    }
    
    console.log('\n=== Step 2: Verify Admin Roles ===');
    
    // Check if verifyAndFixAdminRoles method is available
    if (typeof Meteor.callAsync === 'function') {
      const roleCheck = await Meteor.callAsync('users.verifyAndFixAdminRoles');
      console.log('Role verification result:', roleCheck);
    }
    
    console.log('\n=== Step 3: Create Default Admin if Needed ===');
    
    // Try to create default admin
    if (typeof Meteor.callAsync === 'function') {
      try {
        const adminCreation = await Meteor.callAsync('users.createDefaultAdmin');
        console.log('✅ Default admin created/found:', adminCreation);
      } catch (error) {
        console.log('ℹ️ Default admin creation info:', error.message);
      }
    }
    
    console.log('\n=== Step 4: Check Current User ===');
    
    // Check current user status
    const currentUser = Meteor.user();
    console.log('Current user:', currentUser ? {
      _id: currentUser._id,
      username: currentUser.username,
      email: currentUser.emails?.[0]?.address,
      role: currentUser.profile?.role,
      isAdmin: currentUser.profile?.isAdmin
    } : 'Not logged in');
    
    console.log('\n=== Step 5: Admin Detection Test ===');
    
    // Test the admin detection logic from Photowall
    const isAdmin = currentUser && (
      currentUser.profile?.role === "admin" ||
      currentUser.profile?.role === true ||
      currentUser.profile?.isAdmin === true ||
      currentUser.profile?.permissions?.admin === true
    );
    
    console.log('Admin detection result:', isAdmin ? '✅ PASSED' : '❌ FAILED');
    console.log('Clear Wall button should be:', isAdmin ? 'visible ✅' : 'hidden ❌');
    
    console.log('\n=== Summary ===');
    console.log(`👤 Current user logged in: ${currentUser ? '✅ YES' : '❌ NO'}`);
    console.log(`🔐 User is admin: ${isAdmin ? '✅ YES' : '❌ NO'}`);
    console.log(`🖥️ Clear Wall button visible: ${isAdmin ? '✅ YES' : '❌ NO'}`);
    
    if (!isAdmin) {
      console.log('\n💡 Fixes to try:');
      if (!currentUser) {
        console.log('1. Log out and log in as admin@admin.com / admin123');
      } else {
        console.log('1. Contact administrator to fix your user role');
        console.log('2. Check if your profile is properly loaded');
        console.log('3. Refresh the page and try again');
      }
    } else {
      console.log('\n✅ Admin authentication looks correct!');
      console.log('If Clear Wall still doesn\'t work, try:');
      console.log('1. Refresh the page');
      console.log('2. Check browser console for server errors');
      console.log('3. Ensure you\'re on the Photo Wall page');
    }
    
  } catch (error) {
    console.error('❌ Error during admin fix:', error);
    console.log('\n🔧 Manual Fix Steps:');
    console.log('1. Go to browser console (F12)');
    console.log('2. Run: Meteor.callAsync("users.createDefaultAdmin")');
    console.log('3. Log out and log in as: admin@admin.com / admin123');
    console.log('4. Try the Clear Wall function again');
  }
}

// Run the fix function
fixAdminAuthentication();

// Quick test function for testing Clear Wall
window.testClearWall = async function() {
  console.log('🧪 Testing Clear Wall Method...');
  
  try {
    const result = await Meteor.callAsync('photos.clearWall', 'confirm');
    console.log('✅ Clear Wall SUCCESS:', result);
  } catch (error) {
    console.error('❌ Clear Wall FAILED:', {
      message: error.message,
      error: error.error,
      details: error.details
    });
  }
};

console.log('\n🎯 Additional Commands Available:');
console.log('- testClearWall() - Test the clear wall method directly');
console.log('- fixAdminAuthentication() - Re-run the fix process');