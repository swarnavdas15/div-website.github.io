// Simple test script for admin functionality
// Run this in the browser console after logging in

console.log('🧪 Testing Admin Functionality...\n');

// Test 1: Check current user
console.log('1. Current User Info:');
if (Meteor.user()) {
  console.log('✅ User logged in:', Meteor.user().username);
  console.log('   Profile:', Meteor.user().profile);
  console.log('   Is Admin?', Meteor.user()?.profile?.role === 'admin');
} else {
  console.log('❌ No user logged in');
}

// Test 2: Check if admin exists
console.log('\n2. Admin Account Check:');
Meteor.call('dev.checkAdmin', (error, result) => {
  if (error) {
    console.log('❌ Error checking admin:', error);
  } else {
    console.log('Admin check result:', result);
    if (!result.admin) {
      console.log('⚠️ No admin found, will attempt to create one...');
    }
  }
});

// Test 3: Test event creation (if admin)
console.log('\n3. Event Creation Test:');
const testEventData = {
  title: 'Test Event - ' + new Date().toLocaleTimeString(),
  description: 'This is a test event created via console.',
  date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 7 days from now
  time: '14:00',
  location: 'Test Location',
  category: 'Technology',
  registrationRequired: false,
  maxAttendees: 50,
  imageFile: 'data:image/svg+xml;base64,' + btoa('<svg width="400" height="300" xmlns="http://www.w3.org/2000/svg"><rect width="400" height="300" fill="#667eea"/><text x="200" y="150" text-anchor="middle" fill="white" font-size="24">Test Event Image</text></svg>')
};

// Wait a bit for admin check, then try event creation
setTimeout(() => {
  console.log('Attempting to create test event...');
  Meteor.call('events.create', testEventData, (error, result) => {
    if (error) {
      console.log('❌ Event creation failed:', error.error, error.message);
      if (error.error === 'not-authorized') {
        console.log('💡 Solution: You need admin privileges to create events.');
      }
    } else {
      console.log('✅ Test event created successfully!');
      console.log('Event ID:', result);
    }
  });
}, 3000);

console.log('\n📝 Instructions:');
console.log('- Login as admin user');
console.log('- Check the debug indicator in top-left of events page');
console.log('- Look for the green "Admin" badge');
console.log('- The + button should appear for admin users only');