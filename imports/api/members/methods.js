import { Meteor } from 'meteor/meteor';
import { MembersCollection } from './collection';

Meteor.methods({
  'members.create'(memberData) {
    // Validate input
    if (!memberData.email || !memberData.password || !memberData.name) {
      throw new Meteor.Error('invalid-input', 'All fields are required');
    }

    // Check if user already exists
    const existingUser = Meteor.users.findOne({ 'emails.address': memberData.email });
    if (existingUser) {
      throw new Meteor.Error('user-exists', 'User already exists');
    }

    // Create user account
    const userId = Accounts.createUser({
      email: memberData.email,
      password: memberData.password,
      profile: {
        name: memberData.name,
        role: 'member', // Default role
      },
    });

    // Create member record
    MembersCollection.insert({
      userId,
      name: memberData.name,
      email: memberData.email,
      collegeName: memberData.collegeName || '',
      isActive: true,
      createdAt: new Date(),
    });

    return userId;
  },

  'members.updateProfile'(profileData) {
    if (!this.userId) {
      throw new Meteor.Error('not-authorized', 'You must be logged in');
    }

    MembersCollection.update(
      { userId: this.userId },
      {
        $set: {
          name: profileData.name,
          collegeName: profileData.collegeName,
          updatedAt: new Date(),
        },
      }
    );
  },

  'members.disable'(memberId) {
    if (!this.userId) {
      throw new Meteor.Error('not-authorized', 'You must be logged in');
    }

    const currentUser = Meteor.users.findOne(this.userId);
    if (!currentUser || !currentUser.profile || currentUser.profile.role !== 'admin') {
      throw new Meteor.Error('not-authorized', 'Admin access required');
    }

    MembersCollection.update(memberId, { $set: { isActive: false } });
  },

  'members.remove'(memberId) {
    if (!this.userId) {
      throw new Meteor.Error('not-authorized', 'You must be logged in');
    }

    const currentUser = Meteor.users.findOne(this.userId);
    if (!currentUser || !currentUser.profile || currentUser.profile.role !== 'admin') {
      throw new Meteor.Error('not-authorized', 'Admin access required');
    }

    MembersCollection.remove(memberId);
  },

  'members.makeAdmin'(memberId) {
    if (!this.userId) {
      throw new Meteor.Error('not-authorized', 'You must be logged in');
    }

    const currentUser = Meteor.users.findOne(this.userId);
    if (!currentUser || !currentUser.profile || currentUser.profile.role !== 'admin') {
      throw new Meteor.Error('not-authorized', 'Admin access required');
    }

    const member = MembersCollection.findOne(memberId);
    if (member) {
      Meteor.users.update(member.userId, {
        $set: { 'profile.role': 'admin' }
      });
    }
  },
});
