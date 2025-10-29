// Enhanced diagnostic script to test both client and server-side admin authentication
// Run this in the browser console when logged in as admin

console.log('🔍 Starting Enhanced Photowall Admin Diagnostic...');
console.log('===========================================');

// Test 1: Detailed user authentication check
console.log('\n=== Test 1: User Authentication Details ===');
const currentUser = Meteor.user();
console.log('Meteor.user() result:', currentUser);

if (currentUser) {
  console.log('User object structure:');
  console.log('  - _id:', currentUser._id);
  console.log('  - username:', currentUser.username);
  console.log('  - emails:', currentUser.emails);
  console.log('  - profile:', currentUser.profile);
  console.log('  - profile.role:', currentUser.profile?.role);
  
  // Detailed profile check
  if (currentUser.profile) {
    console.log('\nProfile details:');
    Object.keys(currentUser.profile).forEach(key => {
      console.log(`  - ${key}: "${currentUser.profile[key]}"`);
    });
  } else {
    console.log('❌ No profile found on user object');
  }
} else {
  console.log('❌ No user logged in');
}

// Test 2: Admin role detection
console.log('\n=== Test 2: Admin Role Detection ===');
const isAdmin = currentUser && currentUser.profile?.role === "admin";
const isAdminLoose = currentUser && currentUser.profile && currentUser.profile.role === "admin";

console.log('Strict admin check (currentUser && currentUser.profile?.role === "admin"):', isAdmin);
console.log('Loose admin check (currentUser && currentUser.profile && currentUser.profile.role === "admin"):', isAdminLoose);

console.log('Client-side isAdmin variable would be:', isAdmin ? '✅ true' : '❌ false');

// Test 3: Check server-side admin verification method
console.log('\n=== Test 3: Server Admin Verification ===');

// Create a simple test method to check what the server sees
try {
  console.log('Testing server admin verification...');
  
  // Test if we can call a simple method that returns user info
  if (typeof Meteor.callAsync === 'function') {
    Meteor.callAsync('dev.checkAdmin', (error, result) => {
      if (error) {
        console.log('❌ Method call failed:', error);
      } else {
        console.log('✅ dev.checkAdmin result:', result);
      }
    });
  }
} catch (err) {
  console.error('Error testing server admin verification:', err);
}

// Test 4: UI Button Visibility Check
console.log('\n=== Test 4: UI Button Visibility ===');
const clearWallButtons = Array.from(document.querySelectorAll('button')).filter(btn => 
  btn.textContent.includes('Clear') || btn.textContent.includes('🗑️')
);

console.log('Clear Wall buttons found:', clearWallButtons.length);
clearWallButtons.forEach((btn, index) => {
  console.log(`Button ${index + 1}:`, {
    text: btn.textContent,
    visible: btn.offsetParent !== null,
    computedStyle: window.getComputedStyle(btn).display
  });
});

// Test 5: Check console for any client-side errors
console.log('\n=== Test 5: Check for Client Errors ===');
console.log('📝 Look for any red errors in the console above');

// Test 6: Test method existence and parameters
console.log('\n=== Test 6: Method Existence Check ===');
console.log('Meteor.callAsync available:', typeof Meteor.callAsync === 'function');
console.log('Meteor.call available:', typeof Meteor.call === 'function');

// Test 7: Simulate the clear wall authorization check
console.log('\n=== Test 7: Simulate Server Authorization Check ===');
try {
  const simulatedServerCheck = currentUser?.profile?.role === 'admin';
  console.log('Server-side check simulation:', simulatedServerCheck);
  
  if (simulatedServerCheck) {
    console.log('✅ Server would accept the clear wall request');
  } else {
    console.log('❌ Server would reject with "not-authorized" error');
    console.log('Reason:', !currentUser ? 'No user logged in' : 
                      !currentUser.profile ? 'No profile' :
                      currentUser.profile.role !== 'admin' ? `Role is "${currentUser.profile.role}" not "admin"` :
                      'Unknown reason');
  }
} catch (err) {
  console.error('Error in server check simulation:', err);
}

// Test 8: Check for alternative role detection methods
console.log('\n=== Test 8: Alternative Role Detection ===');

// Check if there are other ways roles might be stored
const possibleRolePaths = [
  currentUser?.profile?.role,
  currentUser?.role,
  currentUser?.profile?.permissions?.admin,
  currentUser?.profile?.admin,
  currentUser?.profile?.isAdmin
];

console.log('Possible role detection methods:');
possibleRolePaths.forEach((value, index) => {
  console.log(`  Path ${index + 1}: "${value}"`);
});

// Test 9: Quick fix suggestions
console.log('\n=== Test 9: Recommended Fixes ===');

if (!currentUser) {
  console.log('❌ USER NOT LOGGED IN');
  console.log('💡 Fix: Log in as admin user (admin@admin.com / admin123)');
} else if (!currentUser.profile) {
  console.log('❌ NO PROFILE ON USER');
  console.log('💡 Fix: User profile missing - check user creation process');
} else if (currentUser.profile.role !== 'admin') {
  console.log(`❌ INCORRECT ROLE: "${currentUser.profile.role}"`);
  console.log('💡 Fix: Update user role to "admin"');
  
  // Suggest a quick fix
  console.log('🔧 Quick fix - try this in console:');
  console.log(`Meteor.users.update('${currentUser._id}', {$set: {'profile.role': 'admin'}})`);
} else {
  console.log('✅ ROLE CHECK PASSES');
  console.log('💡 If clear wall still fails, check server method execution');
}

// Final Summary
console.log('\n=== DIAGNOSTIC SUMMARY ===');
console.log(`👤 User logged in: ${currentUser ? '✅ YES' : '❌ NO'}`);
console.log(`🔐 Profile exists: ${currentUser?.profile ? '✅ YES' : '❌ NO'}`);
console.log(`👑 Role is admin: ${currentUser?.profile?.role === 'admin' ? '✅ YES' : '❌ NO'}`);
console.log(`🖥️ Client sees admin: ${isAdmin ? '✅ YES' : '❌ NO'}`);
console.log(`📡 Server would accept: ${currentUser?.profile?.role === 'admin' ? '✅ YES' : '❌ NO'}`);
console.log(`🎯 UI button visible: ${isAdmin ? '✅ YES' : '❌ NO (due to client check)'}`);

console.log('\n🔍 Enhanced diagnostic complete!');
console.log('Copy any relevant console output and check the recommended fixes.');