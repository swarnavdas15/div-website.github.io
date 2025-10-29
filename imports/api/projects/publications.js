import { Meteor } from 'meteor/meteor';
import { ProjectsCollection } from './collection';

// Publications for Projects
Meteor.publish('projects.list', function() {
  return ProjectsCollection.find({}, {
    fields: {
      title: 1,
      description: 1,
      techStack: 1,
      developer: 1,
      gitLink: 1,
      gmailLink: 1,
      featured: 1,
      status: 1,
      createdByName: 1,
      createdAt: 1,
      updatedAt: 1
    },
    sort: { createdAt: -1 }
  });
});

// Admin publication for project management (not strictly needed for this implementation)
// but useful for future enhancements
Meteor.publish('projects.admin', function() {
  // Check if user is admin
  const user = Meteor.users.findOne(this.userId);
  if (user && user.profile?.role === 'admin') {
    return ProjectsCollection.find({}, {
      fields: {
        title: 1,
        description: 1,
        techStack: 1,
        developer: 1,
        gitLink: 1,
        gmailLink: 1,
        featured: 1,
        status: 1,
        createdBy: 1,
        createdByName: 1,
        createdAt: 1,
        updatedAt: 1
      },
      sort: { createdAt: -1 }
    });
  }
  
  // If not admin, return nothing
  return [];
});