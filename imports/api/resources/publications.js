import { Meteor } from 'meteor/meteor';
import { Resources } from './collection';

Meteor.publish('resources.list', function() {
  return Resources.find(
    { approved: true },
    {
      fields: {
        title: 1,
        description: 1,
        category: 1,
        fileUrl: 1,
        fileName: 1,
        fileSize: 1,
        fileType: 1,
        uploaderId: 1,
        uploaderName: 1,
        downloads: 1,
        tags: 1,
        visibility: 1,
        createdAt: 1
      },
      sort: { createdAt: -1 },
      limit: 50
    }
  );
});

Meteor.publish('resources.admin', async function() {
  const user = await Meteor.userAsync();
  if (!user || !user.profile || user.profile.role !== 'admin') {
    return this.ready();
  }

  return Resources.find(
    {},
    {
      sort: { createdAt: -1 }
    }
  );
});

Meteor.publish('resources.all', async function() {
  const user = await Meteor.userAsync();
  if (!user || !user.profile || user.profile.role !== 'admin') {
    return this.ready();
  }

  return Resources.find(
    {},
    {
      sort: { createdAt: -1 }
    }
  );
});

Meteor.publish('resources.userUploads', function() {
  if (!this.userId) {
    return this.ready();
  }

  return Resources.find(
    { uploaderId: this.userId },
    {
      sort: { createdAt: -1 }
    }
  );
});