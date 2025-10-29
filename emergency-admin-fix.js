// 🚨 URGENT: Fix Admin Access Script
// Run this in browser console when you see "not admin" message

console.log('🚨 EMERGENCY ADMIN FIX SCRIPT 🚨\n');

// Step 1: Check current user status
console.log('📊 STEP 1: Current User Analysis');
const currentUser = Meteor.user();
if (!currentUser) {
  console.log('❌ NO USER LOGGED IN!');
  console.log('💡 SOLUTION: Please login first');
  return;
}

console.log('✅ User found:', {
  id: currentUser._id,
  username: currentUser.username,
  email: currentUser.emails?.[0]?.address,
  profile: currentUser.profile,
  profileRole: currentUser.profile?.role,
  hasAdminRole: currentUser.profile?.role === 'admin'
});

// Step 2: Create admin role for current user
console.log('\n🔧 STEP 2: Granting Admin Role');

try {
  // Method 1: Direct profile update
  const result1 = Meteor.call('dev.createAdmin', (error, result) => {
    if (error) {
      console.log('❌ Method 1 failed:', error);
      attemptMethod2();
    } else {
      console.log('✅ Method 1 SUCCESS: Admin created/checked');
      verifyAdminAccess();
    }
  });
} catch (error) {
  console.log('❌ Method 1 error:', error);
  attemptMethod2();
}

function attemptMethod2() {
  console.log('\n🔄 Attempting Method 2...');
  
  // Method 2: Manual profile update
  try {
    Meteor.users.update(currentUser._id, {
      $set: {
        'profile.role': 'admin',
        'profile.admin': true,
        'profile.name': currentUser.profile?.name || currentUser.username || 'Admin'
      }
    });
    
    console.log('✅ Method 2 SUCCESS: Profile updated manually');
    verifyAdminAccess();
  } catch (error) {
    console.log('❌ Method 2 failed:', error);
    attemptMethod3();
  }
}

function attemptMethod3() {
  console.log('\n🔄 Attempting Method 3...');
  
  // Method 3: Force reload and recreate admin
  try {
    Meteor.call('users.createDefaultAdmin', (error, result) => {
      if (error) {
        console.log('❌ Method 3 failed:', error);
        console.log('\n💥 ALL METHODS FAILED - MANUAL INTERVENTION REQUIRED');
        showManualInstructions();
      } else {
        console.log('✅ Method 3 SUCCESS: Default admin created');
        console.log('📝 Login with: admin@admin.com / admin123');
        verifyAdminAccess();
      }
    });
  } catch (error) {
    console.log('❌ Method 3 error:', error);
    showManualInstructions();
  }
}

function verifyAdminAccess() {
  console.log('\n✅ VERIFICATION: Checking admin access...');
  
  setTimeout(() => {
    const updatedUser = Meteor.user();
    console.log('👤 Updated user profile:', updatedUser?.profile);
    console.log('🎯 Admin check result:', updatedUser?.profile?.role === 'admin');
    
    if (updatedUser?.profile?.role === 'admin') {
      console.log('\n🎉 SUCCESS! You are now admin!');
      console.log('🔄 Please refresh the events page to see changes');
      
      // Auto-refresh the page after 2 seconds
      setTimeout(() => {
        console.log('🔄 Auto-refreshing page...');
        window.location.reload();
      }, 2000);
    } else {
      console.log('\n⚠️ Still not admin. Profile:', updatedUser?.profile);
      showManualInstructions();
    }
  }, 1000);
}

function showManualInstructions() {
  console.log('\n📋 MANUAL INSTRUCTIONS:');
  console.log('1. Go to MongoDB console or admin panel');
  console.log('2. Find your user in the users collection');
  console.log('3. Set profile.role = "admin"');
  console.log('4. Refresh the page');
  console.log('\n🔍 Alternative: Login with existing admin account:');
  console.log('   Email: admin@admin.com');
  console.log('   Password: admin123');
}

console.log('\n🎯 This script will automatically attempt to fix your admin access.');
console.log('📊 Watch the console for detailed progress updates.');
console.log('⏱️ Process will take about 5-10 seconds...');