import { Mongo } from 'meteor/mongo';
import SimpleSchema from 'simpl-schema';

export const Blogs = new Mongo.Collection('blogs');

const blogSchema = new SimpleSchema({
  title: {
    type: String,
    required: true,
    max: 200
  },
  content: {
    type: String,
    required: true
  },
  excerpt: {
    type: String,
    optional: true
  },
  authorId: {
    type: String,
    required: true
  },
  authorName: {
    type: String,
    required: true
  },
  authorEmail: {
    type: String,
    required: true
  },
  featuredImage: {
    type: String,
    optional: true
  },
  tags: {
    type: Array,
    optional: true
  },
  'tags.$': {
    type: String
  },
  status: {
    type: String,
    allowedValues: ['draft', 'published', 'archived'],
    defaultValue: 'draft'
  },
  views: {
    type: Number,
    defaultValue: 0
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
  shares: {
    type: Number,
    defaultValue: 0
  },
  createdAt: {
    type: Date,
    defaultValue: new Date()
  },
  updatedAt: {
    type: Date,
    defaultValue: new Date()
  },
  publishedAt: {
    type: Date,
    optional: true
  }
});

// Note: attachSchema requires aldeed:collection2 package
// For now, we'll use the schema directly in methods for validation

if (Meteor.isServer) {
  Blogs.deny({
    insert() { return true; },
    update() { return true; },
    remove() { return true; },
  });
}