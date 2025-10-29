import { Meteor } from 'meteor/meteor';
import '/imports/api/members/methods';
import '/imports/api/members/publications';
import '/imports/api/users/methods';
import '/imports/api/auth/methods';
import '/imports/api/events/methods';
import '/imports/api/events/publications';
import '/imports/api/memories/methods';
import '/imports/api/blogs/methods';
import '/imports/api/blogs/publications';
import '/imports/api/photos/methods';
import '/imports/api/photos/publications';
// API registrations are handled in index.js to avoid duplicates
import '/imports/startup/server/create-default-admin';
import '/imports/startup/server/test-admin';
import '../../server/admin-diagnosis-fix';
