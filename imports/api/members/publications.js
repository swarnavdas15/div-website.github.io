import { Meteor } from 'meteor/meteor';
import { MembersCollection } from './collection';

Meteor.publish('members.current', function () {
  if (!this.userId) return this.ready();
  
  // Use synchronous findOne for publications (this is acceptable here)
  const user = Meteor.users.findOne(this.userId);
  if (!user) return this.ready();
  
  const email = user.emails && user.emails[0] ? user.emails[0].address : user.username;
  
  return MembersCollection.find({ email: email }, {
    fields: {
      userId: 1,
      name: 1,
      email: 1,
      contact: 1,
      collegeName: 1,
      year: 1,
      createdAt: 1,
      updatedAt: 1,
      disabled: 1
    }
  });
});

Meteor.publish('members.admin', function () {
  if (!this.userId) return this.ready();
  
  // Check if user is admin - use synchronous approach for publications
  const user = Meteor.users.findOne(this.userId);
  
  if (!user || !user.profile || user.profile.role !== 'admin') {
    return this.ready();
  }
  
  // Return all members for admin view
  return MembersCollection.find({}, {
    sort: { createdAt: -1 },
    fields: {
      userId: 1,
      name: 1,
      email: 1,
      contact: 1,
      collegeName: 1,
      year: 1,
      createdAt: 1,
      updatedAt: 1,
      disabled: 1
    }
  });
});
