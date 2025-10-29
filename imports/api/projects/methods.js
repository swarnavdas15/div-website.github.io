import { Meteor } from 'meteor/meteor';
import { check } from 'meteor/check';
import { ProjectsCollection } from './collection';

Meteor.methods({
  'projects.create': async (projectData) => {
    check(projectData, {
      title: String,
      description: String,
      techStack: [String],
      developer: String,
      gitLink: String,
      gmailLink: String,
      featured: Boolean
    });

    // Verify user is logged in
    if (!Meteor.userId()) {
      throw new Meteor.Error('not-authorized', 'You must be logged in to create projects.');
    }

    // Get current user for project creation
    const user = Meteor.user();
    if (!user) {
      throw new Meteor.Error('not-authorized', 'User information not found.');
    }

    try {
      // Validate project data
      if (projectData.title.length < 3) {
        throw new Meteor.Error('validation-failed', 'Title must be at least 3 characters long.');
      }

      if (projectData.description.length < 10) {
        throw new Meteor.Error('validation-failed', 'Description must be at least 10 characters long.');
      }

      if (!projectData.developer.trim()) {
        throw new Meteor.Error('validation-failed', 'Developer name is required.');
      }

      // Create the project
      const projectId = await ProjectsCollection.insertAsync({
        ...projectData,
        createdBy: Meteor.userId(),
        createdByName: user.profile?.name || user.username || user.emails?.[0]?.address,
        createdAt: new Date(),
        updatedAt: new Date(),
        status: projectData.featured ? 'featured' : 'active'
      });

      console.log(`✅ Project created by user ${user.emails?.[0]?.address || user.username}: ${projectData.title}`);
      
      return {
        success: true,
        projectId,
        message: 'Project created successfully'
      };
    } catch (error) {
      console.error('❌ Project creation error:', error);
      if (error.error === 'not-authorized' || error.error === 'validation-failed') {
        throw error;
      }
      throw new Meteor.Error('project-creation-failed', `Failed to create project: ${error.message}`);
    }
  },

  'projects.update': async (projectId, projectData) => {
    check(projectId, String);
    check(projectData, {
      title: String,
      description: String,
      techStack: [String],
      developer: String,
      gitLink: String,
      gmailLink: String,
      featured: Boolean
    });

    // Verify user is logged in and is admin
    if (!Meteor.userId()) {
      throw new Meteor.Error('not-authorized', 'You must be logged in to update projects.');
    }

    const user = Meteor.user();
    if (user.profile?.role !== 'admin') {
      throw new Meteor.Error('not-authorized', 'Only admins can update projects.');
    }

    try {
      const project = await ProjectsCollection.findOneAsync(projectId);
      if (!project) {
        throw new Meteor.Error('project-not-found', 'Project not found.');
      }

      // Validate updated data
      if (projectData.title.length < 3) {
        throw new Meteor.Error('validation-failed', 'Title must be at least 3 characters long.');
      }

      if (projectData.description.length < 10) {
        throw new Meteor.Error('validation-failed', 'Description must be at least 10 characters long.');
      }

      // Update the project
      const result = await ProjectsCollection.updateAsync(projectId, {
        $set: {
          ...projectData,
          updatedAt: new Date(),
          status: projectData.featured ? 'featured' : 'active'
        }
      });

      if (result === 0) {
        throw new Meteor.Error('update-failed', 'Failed to update project.');
      }

      console.log(`✅ Project updated by admin ${user.emails?.[0]?.address}: ${projectData.title}`);
      
      return {
        success: true,
        message: 'Project updated successfully'
      };
    } catch (error) {
      console.error('❌ Project update error:', error);
      if (error.error === 'not-authorized' || error.error === 'validation-failed' || 
          error.error === 'project-not-found' || error.error === 'update-failed') {
        throw error;
      }
      throw new Meteor.Error('project-update-failed', `Failed to update project: ${error.message}`);
    }
  },

  'projects.delete': async (projectId) => {
    check(projectId, String);

    // Verify user is logged in
    if (!Meteor.userId()) {
      throw new Meteor.Error('not-authorized', 'You must be logged in to delete projects.');
    }

    const user = Meteor.user();

    try {
      const project = await ProjectsCollection.findOneAsync(projectId);
      if (!project) {
        throw new Meteor.Error('project-not-found', 'Project not found.');
      }

      const result = await ProjectsCollection.removeAsync(projectId);
      if (result === 0) {
        throw new Meteor.Error('delete-failed', 'Failed to delete project.');
      }

      console.log(`✅ Project deleted by user ${user.emails?.[0]?.address || user.username}: ${project.title}`);
      
      return {
        success: true,
        message: 'Project deleted successfully'
      };
    } catch (error) {
      console.error('❌ Project deletion error:', error);
      if (error.error === 'not-authorized' || error.error === 'project-not-found' || error.error === 'delete-failed') {
        throw error;
      }
      throw new Meteor.Error('project-deletion-failed', `Failed to delete project: ${error.message}`);
    }
  },

  'projects.list': function() {
    // Public method to list all projects
    return ProjectsCollection.find({}, {
      sort: { createdAt: -1 },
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
      }
    }).fetch();
  }
});