import { Meteor } from 'meteor/meteor';
import { Accounts } from 'meteor/accounts-base';

Meteor.methods({
  'users.register'({ email, password }) {
    if (!email || !password) {
      throw new Meteor.Error('missing-fields', 'Email and password are required');
    }

    // Check if user already exists
    const existingUser = Accounts.findUserByEmail(email);
    if (existingUser) {
      throw new Meteor.Error('user-exists', 'User already exists with this email');
    }

    // Create user account
    const userId = Accounts.createUser({
      email: email,
      password: password,
    });

    return userId;
  },

  'users.login'({ email, password }) {
    if (!email || !password) {
      throw new Meteor.Error('missing-fields', 'Email and password are required');
    }

    // Find user by email
    const user = Accounts.findUserByEmail(email);
    if (!user) {
      throw new Meteor.Error('user-not-found', 'No account found with this email');
    }

    // Attempt login
    const loginResult = Accounts._checkPassword(user, password);
    if (loginResult.error) {
      throw new Meteor.Error('invalid-password', 'Incorrect password');
    }

    // Set user as logged in
    this.setUserId(user._id);
    return user._id;
  },
});
