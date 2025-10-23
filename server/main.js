import { Meteor } from 'meteor/meteor';
import { MembersCollection } from '/imports/api/members/collection';
import '/imports/startup/server/register-api';

// This code only runs on the server

Meteor.startup(() => {
  // Publish members collection for authentication
  Meteor.publish("members", function () {
    return Meteor.users.find({}, { fields: { profile: 1, emails: 1 } });
  });

  // Publish members data from MembersCollection
  Meteor.publish("membersData", function () {
    return MembersCollection.find();
  });
});
