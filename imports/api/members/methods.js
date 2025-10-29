import { Meteor } from 'meteor/meteor';
import { Accounts } from 'meteor/accounts-base';
import { check } from 'meteor/check';
import { MembersCollection } from './collection';

Meteor.methods({
  'members.createProfile': async function (userId, userData) {
    await MembersCollection.insertAsync({
      userId: userId,
      name: userData.name,
      email: userData.email,
      contact: userData.contact || '',
      collegeName: userData.collegeName || '',
      year: userData.year || '',
      createdAt: new Date(),
      disabled: false
    });
  },

  'members.updateProfile': async function (profile) {
    if (!this.userId) {
      throw new Meteor.Error('not-authorized', 'You must be logged in to update your profile.');
    }

    try {
      // Get user email for reference
      const user = await Meteor.users.findOneAsync(this.userId);
      if (!user) {
        throw new Meteor.Error('user-not-found', 'User not found.');
      }
      
      const email = user.emails && user.emails[0] ? user.emails[0].address : user.username;

      // Use upsertAsync to either update existing or create new profile
      await MembersCollection.upsertAsync(
        { email: email },
        {
          $set: {
            name: profile.name,
            contact: profile.contact,
            collegeName: profile.collegeName,
            updatedAt: new Date()
          },
          $setOnInsert: {
            userId: this.userId,
            email: email,
            createdAt: new Date(),
            disabled: false
          }
        }
      );

      return { success: true, email: email };
    } catch (error) {
      throw new Meteor.Error('update-failed', 'Failed to update profile: ' + error.message);
    }
  },

  'members.ensureProfile': async function () {
    if (!this.userId) {
      throw new Meteor.Error('not-authorized', 'You must be logged in.');
    }

    const user = await Meteor.users.findOneAsync(this.userId);
    if (!user) {
      throw new Meteor.Error('user-not-found', 'User not found.');
    }
    
    const email = user.emails && user.emails[0] ? user.emails[0].address : user.username;

    // Check if profile exists
    const existingProfile = await MembersCollection.findOneAsync({ email: email });
    
    if (!existingProfile) {
      // Create profile with default values
      await MembersCollection.insertAsync({
        userId: this.userId,
        email: email,
        name: user.profile?.name || user.username || '',
        contact: '',
        collegeName: '',
        year: '',
        createdAt: new Date(),
        disabled: false
      });
    }

    return { success: true, email: email };
  },

  'members.listAll': async function () {
    // Check if user is admin
    const user = await Meteor.users.findOneAsync(this.userId);
    if (!user || !user.profile || user.profile.role !== 'admin') {
      throw new Meteor.Error('not-authorized', 'Only admins can view all members.');
    }

    return MembersCollection.find({}, { sort: { createdAt: -1 } }).fetch();
  },

  'members.disable': async function (memberId) {
    if (!this.userId) {
      throw new Meteor.Error('not-authorized', 'You must be logged in.');
    }

    const user = await Meteor.users.findOneAsync(this.userId);
    if (!user || !user.profile || user.profile.role !== 'admin') {
      throw new Meteor.Error('not-authorized', 'Only admins can disable members.');
    }

    await MembersCollection.updateAsync(memberId, { $set: { disabled: true } });
  },

  'members.enable': async function (memberId) {
    if (!this.userId) {
      throw new Meteor.Error('not-authorized', 'You must be logged in.');
    }

    const user = await Meteor.users.findOneAsync(this.userId);
    if (!user || !user.profile || user.profile.role !== 'admin') {
      throw new Meteor.Error('not-authorized', 'Only admins can enable members.');
    }

    await MembersCollection.updateAsync(memberId, { $set: { disabled: false } });
  },

  'members.remove': async function (memberId) {
    if (!this.userId) {
      throw new Meteor.Error('not-authorized', 'You must be logged in.');
    }

    const user = await Meteor.users.findOneAsync(this.userId);
    if (!user || !user.profile || user.profile.role !== 'admin') {
      throw new Meteor.Error('not-authorized', 'Only admins can remove members.');
    }

    await MembersCollection.removeAsync(memberId);
  },

  'members.makeAdmin': async function (memberId) {
    // Validate input
    check(memberId, String);
    
    if (!this.userId) {
      throw new Meteor.Error('not-authorized', 'You must be logged in.');
    }

    const user = await Meteor.users.findOneAsync(this.userId);
    if (!user || !user.profile || user.profile.role !== 'admin') {
      throw new Meteor.Error('not-authorized', 'Only admins can promote members.');
    }

    // Check if member exists in MembersCollection and get the associated user ID
    const member = await MembersCollection.findOneAsync({ _id: memberId });
    if (!member) {
      throw new Meteor.Error('member-not-found', 'Member not found.');
    }

    // Update the user's profile role to admin
    await Meteor.users.updateAsync(member.userId, { $set: { 'profile.role': 'admin' } });
    
    return { success: true, message: 'Member promoted to admin successfully' };
  },
});
