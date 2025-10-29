import { Meteor } from 'meteor/meteor';
import { Events } from './collection';

// Public publications - available to everyone including non-logged-in users
Meteor.publish('events.upcoming', function() {
  const now = new Date();
  return Events.find(
    {
      date: { $gte: now },
      status: { $in: ['upcoming', 'ongoing'] }
    },
    { sort: { date: 1 } }
  );
});

Meteor.publish('events.past', function() {
  const now = new Date();
  return Events.find(
    {
      $or: [
        { date: { $lt: now } },
        { status: { $in: ['completed', 'cancelled'] } }
      ]
    },
    { sort: { date: -1 } }
  );
});

// Admin-only publication for managing all events
Meteor.publish('events.all', function() {
  // Check if user is admin
  if (!this.userId) {
    return this.ready();
  }

  const user = Meteor.users.findOne(this.userId);
  if (!user || !user.profile || user.profile.role !== 'admin') {
    return this.ready();
  }

  return Events.find({}, { sort: { date: -1 } });
});