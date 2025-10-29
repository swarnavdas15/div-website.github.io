import { Mongo } from 'meteor/mongo';
import { Meteor } from 'meteor/meteor';

// Define the Projects collection
export const ProjectsCollection = new Mongo.Collection('projects');

// Define schema validation (optional, for structure validation)
if (Meteor.isServer) {
  // Server-side schema validation
  ProjectsCollection.schema = {
    title: String,
    description: String,
    techStack: [String],
    developer: String,
    gitLink: String,
    gmailLink: String,
    createdBy: String, // User ID who created the project
    createdByName: String, // Name of creator for display
    createdAt: Date,
    updatedAt: Date,
    featured: Boolean, // For marking featured projects
    status: {
      type: String,
      allowedValues: ['active', 'archived', 'featured']
    }
  };

  // Add simple validation before inserting/updating
  ProjectsCollection.simpleSchema = function(doc) {
    const required = ['title', 'description', 'developer'];
    const missing = required.filter(field => !doc[field]);
    if (missing.length > 0) {
      throw new Meteor.Error('validation-failed', `Missing required fields: ${missing.join(', ')}`);
    }
    
    if (doc.title && doc.title.length < 3) {
      throw new Meteor.Error('validation-failed', 'Title must be at least 3 characters');
    }
    
    if (doc.description && doc.description.length < 10) {
      throw new Meteor.Error('validation-failed', 'Description must be at least 10 characters');
    }
  };
}