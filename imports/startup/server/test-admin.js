// Test script to manually create admin account
// You can run this in the browser console:
// Meteor.call('dev.createAdmin')

import { Meteor } from 'meteor/meteor';

// Add a test for immediate admin creation
if (Meteor.isServer) {
  // Check if we need to create admin immediately
  setTimeout(() => {
    Meteor.call('dev.checkAdmin', (error, result) => {
      if (error) {
        throw error;
      } else {
        if (!result.admin) {
          Meteor.call('dev.createAdmin', (error, result) => {
            if (error) {
              throw error;
            }
          });
        }
      }
    });
  }, 2000);
}