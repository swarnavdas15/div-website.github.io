import { Mongo } from 'meteor/mongo';
import SimpleSchema from 'simpl-schema';

export const Resources = new Mongo.Collection('resources');

const resourceSchema = new SimpleSchema({
  title: {
    type: String,
    required: true,
    max: 200
  },
  description: {
    type: String,
    optional: true
  },
  category: {
    type: String,
    required: true,
    allowedValues: ['document', 'image', 'video', 'audio', 'archive', 'other']
  },
  fileUrl: {
    type: String,
    required: true
  },
  publicId: {
    type: String,
    required: true
  },
  fileName: {
    type: String,
    required: true
  },
  fileSize: {
    type: Number,
    required: true
  },
  fileType: {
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
  downloads: {
    type: Number,
    defaultValue: 0
  },
  downloadsBy: {
    type: Array,
    defaultValue: []
  },
  'downloadsBy.$': {
    type: String
  },
  tags: {
    type: Array,
    optional: true
  },
  'tags.$': {
    type: String
  },
  visibility: {
    type: String,
    allowedValues: ['public', 'members', 'private'],
    defaultValue: 'public'
  },
  approved: {
    type: Boolean,
    defaultValue: false
  },
  approvedBy: {
    type: String,
    optional: true
  },
  approvedAt: {
    type: Date,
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
  Resources.deny({
    insert() { return true; },
    update() { return true; },
    remove() { return true; },
  });
}