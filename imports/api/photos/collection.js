import { Mongo } from 'meteor/mongo';
import SimpleSchema from 'simpl-schema';

export const Photos = new Mongo.Collection('photos');

const photoSchema = new SimpleSchema({
  title: {
    type: String,
    required: true,
    max: 200
  },
  description: {
    type: String,
    optional: true
  },
  imageUrl: {
    type: String,
    required: true
  },
  publicId: {
    type: String,
    required: true
  },
  uploaderId: {
    type: String,
    required: true
  },
  uploaderName: {
    type: String,
    required: true
  },
  tags: {
    type: Array,
    optional: true
  },
  'tags.$': {
    type: String
  },
  likes: {
    type: Number,
    defaultValue: 0
  },
  likedBy: {
    type: Array,
    defaultValue: []
  },
  'likedBy.$': {
    type: String
  },
  views: {
    type: Number,
    defaultValue: 0
  },
  size: {
    type: String,
    allowedValues: ['small', 'medium', 'large'],
    defaultValue: 'medium'
  },
  rotation: {
    type: Number,
    defaultValue: 0
  },
  zIndex: {
    type: Number,
    defaultValue: 1
  },
  uploadedVia: {
    type: String,
    allowedValues: ['cloudinary', 'base64'],
    optional: true
  },
  createdAt: {
    type: Date,
    defaultValue: new Date()
  }
});

// Note: attachSchema requires aldeed:collection2 package
// For now, we'll use the schema directly in methods for validation

if (Meteor.isServer) {
  Photos.deny({
    insert() { return true; },
    update() { return true; },
    remove() { return true; },
  });
}