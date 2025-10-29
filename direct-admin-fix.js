// 🚑 DIRECT ADMIN FIX - Run this to instantly become admin
// This script will directly update your user profile to admin role

console.log('🚑 DIRECT ADMIN FIX - Emergency Intervention');

if (!Meteor.user()) {
  console.log('❌ ERROR: You must be logged in first!');
  console.log('💡 Solution: Login to your account, then run this script again');
  return;
}

console.log('✅ User detected, starting direct admin fix...');

// Method 1: Direct MongoDB update via Meteor.call
const directFix = async () => {
  console.log('🔧 Attempting direct profile update...');
  
  try {
    // Call the makeAdmin method with the current user's member ID
    const result = await new Promise((resolve, reject) => {
      Meteor.call('members.makeAdmin', Meteor.userId(), (error, result) => {
        if (error) reject(error);
        else resolve(result);
      });
    });
    
    console.log('✅ SUCCESS: Admin role granted!');
    console.log('📋 Result:', result);
    
    // Verify the change
    setTimeout(() => {
      const updatedUser = Meteor.user();
      console.log('🔍 Verification:', {
        userId: updatedUser._id,
        profile: updatedUser.profile,
        isAdmin: updatedUser.profile?.role === 'admin'
      });
      
      if (updatedUser.profile?.role === 'admin') {
        console.log('🎉 COMPLETE SUCCESS! You are now admin!');
        console.log('🔄 Refreshing page in 3 seconds...');
        
        setTimeout(() => {
          window.location.reload();
        }, 3000);
      } else {
        console.log('⚠️ Profile update may have failed');
        showFallbackInstructions();
      }
    }, 1000);
    
  } catch (error) {
    console.log('❌ Direct method failed:', error);
    attemptFallbackFix();
  }
};

// Method 2: Direct MongoDB manipulation (server-side only)
const attemptFallbackFix = () => {
  console.log('🔄 Attempting fallback fix...');
  
  try {
    // Use direct database update (this works if called from server context)
    Meteor.call('members.ensureProfile', (error, result) => {
      if (error) {
        console.log('❌ Fallback failed:', error);
        showManualDatabaseInstructions();
      } else {
        console.log('✅ Fallback method completed');
        console.log('📋 You may need to manually set profile.role = "admin"');
        showManualDatabaseInstructions();
      }
    });
  } catch (error) {
    console.log('❌ Fallback error:', error);
    showManualDatabaseInstructions();
  }
};

const showManualDatabaseInstructions = () => {
  console.log('\n📋 MANUAL DATABASE FIX REQUIRED:');
  console.log('1. Open MongoDB console or MongoDB Compass');
  console.log('2. Connect to your Meteor MongoDB');
  console.log('3. Run this command:');
  console.log('');
  console.log('   db.users.updateOne(');
  console.log('     { _id: "' + Meteor.userId() + '" },');
  console.log('     { $set: { "profile.role": "admin" } }');
  console.log('   )');
  console.log('');
  console.log('4. Refresh the page after running the command');
  console.log('\n🔍 To check your current user ID:');
  console.log('   console.log(Meteor.userId())');
};

const showFallbackInstructions = () => {
  console.log('\n🔧 FALLBACK INSTRUCTIONS:');
  console.log('1. Try logging out and logging back in');
  console.log('2. Or login with the default admin account:');
  console.log('   📧 Email: admin@admin.com');
  console.log('   🔑 Password: admin123');
  console.log('\n🎯 Default admin account should already exist');
};

// Start the fix process
console.log('🚀 Starting admin fix process...');
directFix();

console.log('\n⏳ Please wait for the fix to complete...');
console.log('🔍 Watch the console for progress updates');