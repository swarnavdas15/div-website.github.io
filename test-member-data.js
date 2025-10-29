// Test script to verify member data loading in admin panel
// You can run this in the browser console to test member subscription

console.log('Testing member data loading...');

// Test 1: Check if members publication is available
Meteor.call('members.listAll', (error, result) => {
  if (error) {
    console.error('Error fetching all members:', error);
    console.log('This might be because you are not logged in as admin');
  } else {
    console.log('✅ All members:', result);
    console.log('Total members found:', result ? result.length : 0);
  }
});

// Test 2: Check current user admin status
if (Meteor.user()) {
  console.log('Current user:', Meteor.user());
  console.log('Is admin?', Meteor.user().profile?.role === 'admin');
} else {
  console.log('No user logged in');
}

// Test 3: Check subscription status
console.log('Testing subscription...');
const subscription = Meteor.subscribe('members.admin');
console.log('Subscription created, ready status:', subscription.ready());

// Test 4: Direct database query test (for verification)
if (Meteor.user()?.profile?.role === 'admin') {
  console.log('Admin user detected, checking members collection...');
  
  // This will work once subscription is ready
  setTimeout(() => {
    const { MembersCollection } = require('/imports/api/members/collection');
    const members = MembersCollection.find().fetch();
    console.log('Direct query result:', members.length, 'members found');
  }, 2000);
}

console.log('Member data test completed. Check console for results.');