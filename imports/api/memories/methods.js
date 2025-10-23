import { Meteor } from 'meteor/meteor';
import { MemoriesCollection } from './collection';

Meteor.methods({
  'memories.create'(memoryData) {
    if (!this.userId) {
      throw new Meteor.Error('not-authorized', 'You must be logged in');
    }

    const currentUser = Meteor.users.findOne(this.userId);
    if (!currentUser || !currentUser.profile || currentUser.profile.role !== 'admin') {
      throw new Meteor.Error('not-authorized', 'Admin access required');
    }

    // Validate input
    if (!memoryData.title || !memoryData.description || !memoryData.imageUrl) {
      throw new Meteor.Error('invalid-input', 'All fields are required');
    }

    MemoriesCollection.insert({
      title: memoryData.title,
      description: memoryData.description,
      imageUrl: memoryData.imageUrl,
      createdBy: this.userId,
      createdAt: new Date(),
    });
  },
});
