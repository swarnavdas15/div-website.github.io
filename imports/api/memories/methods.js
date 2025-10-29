import { Meteor } from 'meteor/meteor';

Meteor.methods({
  'memories.create'(memoryData) {
    if (!this.userId) {
      throw new Meteor.Error('not-authorized', 'You must be logged in.');
    }

    const user = Meteor.users.findOne(this.userId);
    if (!user || !user.profile || user.profile.role !== 'admin') {
      throw new Meteor.Error('not-authorized', 'Only admins can create memories.');
    }

    // Insert memory into collection (assuming MemoriesCollection exists)
    // For now, just return success
    return 'Memory created successfully';
  }
});
