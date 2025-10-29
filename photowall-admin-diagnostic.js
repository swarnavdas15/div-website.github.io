// Simple diagnostic script for Photowall Clear Wall Issue
// Run this in the browser console when logged in as admin

console.log('🔍 Starting Photowall Clear Wall Diagnostic...');

// Test 1: Check if user is logged in and has admin role
console.log('\n=== Test 1: User Authentication ===');
const currentUser = Meteor.user();
console.log('Current user:', currentUser ? {
  _id: currentUser._id,
  username: currentUser.username,
  email: currentUser.emails?.[0]?.address,
  role: currentUser.profile?.role,
  profile: currentUser.profile
} : 'Not logged in');

const isAdmin = currentUser && currentUser.profile?.role === "admin";
console.log('Is Admin?', isAdmin ? '✅ YES' : '❌ NO');

// Test 2: Check if admin button is visible in UI
console.log('\n=== Test 2: UI Admin Button Check ===');
const adminButton = document.querySelector('button.control-btn:last-child');
if (adminButton) {
  console.log('✅ Clear Wall button found in DOM');
  console.log('Button text:', adminButton.textContent);
  console.log('Button style:', adminButton.style.cssText);
} else {
  console.log('❌ Clear Wall button not found in DOM');
}

// Test 3: Check if photos.clearWall method exists
console.log('\n=== Test 3: Method Existence Check ===');
const clearWallMethodExists = typeof Meteor.callAsync === 'function' || typeof Meteor.call === 'function';
console.log('Meteor.call exists:', clearWallMethodExists ? '✅ YES' : '❌ NO');

// Test 4: Try calling the clear wall method manually (DANGEROUS - for testing only)
console.log('\n=== Test 4: Method Call Test (SIMULATED) ===');
if (isAdmin) {
  console.log('✅ User has admin role - method should work');
  console.log('If clear wall still fails, the issue is in the server method execution');
  
  // Simulate what the UI does
  console.log('UI would call: Meteor.callAsync("photos.clearWall", "confirm")');
  
  // Optional: Actually test the method (uncomment if you want to test)
  /*
  try {
    console.log('🧪 Testing actual clear wall method call...');
    Meteor.callAsync('photos.clearWall', 'confirm', (error, result) => {
      if (error) {
        console.error('❌ Clear wall method failed:', error);
      } else {
        console.log('✅ Clear wall method succeeded:', result);
      }
    });
  } catch (err) {
    console.error('❌ Error calling clear wall method:', err);
  }
  */
} else {
  console.log('❌ User does not have admin role - method would fail');
}

// Test 5: Check console for any existing errors
console.log('\n=== Test 5: Console Error Check ===');
console.log('Check browser console above for any error messages');

// Summary
console.log('\n=== DIAGNOSTIC SUMMARY ===');
console.log('1. User logged in:', currentUser ? '✅ YES' : '❌ NO');
console.log('2. User is admin:', isAdmin ? '✅ YES' : '❌ NO');
console.log('3. Clear Wall button visible:', adminButton ? '✅ YES' : '❌ NO');
console.log('4. Meteor.call available:', clearWallMethodExists ? '✅ YES' : '❌ NO');

if (isAdmin) {
  console.log('\n✅ User has admin privileges');
  console.log('💡 If clear wall still fails, the issue is likely:');
  console.log('   - Server method execution error');
  console.log('   - Database operation failure');
  console.log('   - Method authorization check logic');
} else {
  console.log('\n❌ User does not have admin privileges');
  console.log('💡 Solutions:');
  console.log('   1. Log out and log in as admin (admin@admin.com / admin123)');
  console.log('   2. Ensure admin account exists in database');
  console.log('   3. Check if user profile has correct role');
}

console.log('\n🔍 Diagnostic complete!');