import { Meteor } from 'meteor/meteor';
import { check } from 'meteor/check';
import { Photos } from './collection';

Meteor.publish('photos.list', function() {
  return Photos.find(
    {},
    {
      fields: {
        title: 1,
        description: 1,
        imageUrl: 1,
        uploaderId: 1,
        uploaderName: 1,
        tags: 1,
        likes: 1,
        views: 1,
        size: 1,
        rotation: 1,
        position: 1,
        zIndex: 1,
        createdAt: 1
      },
      sort: { createdAt: -1 }
    }
  );
});

Meteor.publish('photos.single', function(photoId) {
  check(photoId, String);
  return Photos.find(
    { _id: photoId },
    {
      fields: {
        title: 1,
        description: 1,
        imageUrl: 1,
        uploaderId: 1,
        uploaderName: 1,
        tags: 1,
        likes: 1,
        views: 1,
        createdAt: 1
      }
    }
  );
});

Meteor.publish('photos.userUploads', function() {
  if (!this.userId) {
    return this.ready();
  }

  return Photos.find(
    { uploaderId: this.userId },
    {
      fields: {
        title: 1,
        description: 1,
        imageUrl: 1,
        uploaderId: 1,
        uploaderName: 1,
        tags: 1,
        likes: 1,
        views: 1,
        size: 1,
        rotation: 1,
        position: 1,
        zIndex: 1,
        createdAt: 1
      },
      sort: { createdAt: -1 }
    }
  );
});

Meteor.publish('photos.admin', function() {
  if (!Meteor.user()?.profile?.role === 'admin') {
    return this.ready();
  }

  return Photos.find(
    {},
    {
      sort: { createdAt: -1 }
    }
  );
});