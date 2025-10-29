import { Mongo } from 'meteor/mongo';
import SimpleSchema from 'simpl-schema';

export const Events = new Mongo.Collection('events');

const eventSchema = new SimpleSchema({
  title: {
    type: String,
    required: true,
    max: 200
  },
  description: {
    type: String,
    required: true
  },
  date: {
    type: Date,
    required: true
  },
  time: {
    type: String,
    required: true
  },
  location: {
    type: String,
    required: true
  },
  category: {
    type: String,
    required: true,
    allowedValues: ['Technology', 'Arts', 'Music', 'Business', 'Wellness', 'Food', 'Education', 'Sports', 'Networking', 'Conference', 'Workshop', 'Other']
  },
  imageUrl: {
    type: String,
    required: true
  },
  imagePublicId: {
    type: String,
    required: true
  },
  createdBy: {
    type: String,
    required: true
  },
  createdByName: {
    type: String,
    required: true
  },
  registrationRequired: {
    type: Boolean,
    defaultValue: false
  },
  maxAttendees: {
    type: Number,
    optional: true
  },
  registrationLink: {
    type: String,
    optional: true,
    regEx: SimpleSchema.RegEx.Url
  },
  currentAttendees: {
    type: Number,
    defaultValue: 0
  },
  status: {
    type: String,
    allowedValues: ['upcoming', 'ongoing', 'completed', 'cancelled'],
    defaultValue: 'upcoming'
  },
  createdAt: {
    type: Date,
    defaultValue: new Date()
  },
  updatedAt: {
    type: Date,
    defaultValue: new Date()
  }
});

if (Meteor.isServer) {
  Events.deny({
    insert() { return true; },
    update() { return true; },
    remove() { return true; },
  });
}