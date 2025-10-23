import { Meteor } from 'meteor/meteor';
import { EventsCollection } from './collection';

Meteor.methods({
  'events.create'(eventData) {
    if (!this.userId) {
      throw new Meteor.Error('not-authorized', 'You must be logged in');
    }

    const currentUser = Meteor.users.findOne(this.userId);
    if (!currentUser || !currentUser.profile || currentUser.profile.role !== 'admin') {
      throw new Meteor.Error('not-authorized', 'Admin access required');
    }

    // Validate input
    if (!eventData.title || !eventData.description || !eventData.date || !eventData.location) {
      throw new Meteor.Error('invalid-input', 'All fields are required');
    }

    EventsCollection.insert({
      title: eventData.title,
      description: eventData.description,
      date: new Date(eventData.date),
      location: eventData.location,
      createdBy: this.userId,
      createdAt: new Date(),
    });
  },
});
