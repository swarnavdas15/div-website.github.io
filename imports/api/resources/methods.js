import { Meteor } from 'meteor/meteor';
import { check } from 'meteor/check';
import { v2 as cloudinary } from 'cloudinary';
import { Resources } from './collection';
import './collection.js';

// Configure Cloudinary (you'll need to set these environment variables)
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME || 'demo',
  api_key: process.env.CLOUDINARY_API_KEY || 'demo_key',
  api_secret: process.env.CLOUDINARY_API_SECRET || 'demo_secret'
});

Meteor.methods({
  'resources.upload'(resourceData) {
    check(resourceData, {
      title: String,
      description: String,
      category: String,
      fileFile: String,
      tags: Array,
      visibility: String
    });

    if (!Meteor.userId()) {
      throw new Meteor.Error('not-authorized', 'You must be logged in to upload resources.');
    }

    const user = Meteor.user();
    
    // Generate unique public ID for Cloudinary
    const publicId = `resource_${Date.now()}_${user._id}`;
    
    // Upload to Cloudinary using Meteor.wrapAsync
    const uploadResult = Meteor.wrapAsync(cloudinary.uploader.upload.bind(cloudinary.uploader))(
      resourceData.fileFile,
      {
        public_id: publicId,
        folder: 'resources',
        resource_type: 'auto'
      }
    );

    if (!uploadResult.secure_url) {
      throw new Meteor.Error('upload-failed', 'Failed to upload file to Cloudinary');
    }

    const resourceId = Resources.insert({
      title: resourceData.title,
      description: resourceData.description,
      category: resourceData.category,
      fileUrl: uploadResult.secure_url,
      publicId: uploadResult.public_id,
      fileName: uploadResult.original_filename,
      fileSize: uploadResult.bytes,
      fileType: uploadResult.resource_type,
      uploaderId: user._id,
      uploaderName: user.profile?.name || user.username || user.emails?.[0]?.address,
      tags: resourceData.tags || [],
      visibility: resourceData.visibility || 'public',
      approved: false,
      createdAt: new Date()
    });

    return resourceId;
  },

  'resources.approve'(resourceId) {
    check(resourceId, String);

    if (Meteor.user()?.profile?.role !== 'admin') {
      throw new Meteor.Error('not-authorized', 'Only admins can approve resources.');
    }

    Resources.update(resourceId, {
      $set: {
        approved: true,
        approvedBy: Meteor.userId(),
        approvedAt: new Date()
      }
    });

    return true;
  },

  'resources.remove'(resourceId) {
    check(resourceId, String);

    const resource = Resources.findOne(resourceId);
    if (!resource) {
      throw new Meteor.Error('resource-not-found', 'Resource not found.');
    }

    if (resource.uploaderId !== Meteor.userId() && Meteor.user()?.profile?.role !== 'admin') {
      throw new Meteor.Error('not-authorized', 'You can only delete your own resources.');
    }

    // Delete from Cloudinary
    try {
      Meteor.wrapAsync(cloudinary.uploader.destroy.bind(cloudinary.uploader))(resource.publicId, { resource_type: resource.fileType });
    } catch (error) {
      throw error;
    }

    Resources.remove(resourceId);
    return true;
  },

  'resources.download'(resourceId) {
    check(resourceId, String);

    if (!Meteor.userId()) {
      throw new Meteor.Error('not-authorized', 'You must be logged in to download resources.');
    }

    const resource = Resources.findOne(resourceId);
    if (!resource) {
      throw new Meteor.Error('resource-not-found', 'Resource not found.');
    }

    // Check visibility permissions
    if (resource.visibility === 'private' && resource.uploaderId !== Meteor.userId()) {
      throw new Meteor.Error('access-denied', 'This resource is private.');
    }

    if (resource.visibility === 'members' && !Meteor.user()) {
      throw new Meteor.Error('access-denied', 'Members only resource.');
    }

    const userId = Meteor.userId();
    const downloadsBy = resource.downloadsBy || [];

    if (!downloadsBy.includes(userId)) {
      Resources.update(resourceId, {
        $addToSet: { downloadsBy: userId },
        $inc: { downloads: 1 }
      });
    }

    return resource.fileUrl;
  },

  'resources.search'(searchTerm, category) {
    check(searchTerm, String);
    check(category, String);

    const query = {
      $and: [
        { approved: true },
        {
          $or: [
            { title: new RegExp(searchTerm, 'i') },
            { description: new RegExp(searchTerm, 'i') },
            { tags: new RegExp(searchTerm, 'i') }
          ]
        }
      ]
    };

    if (category && category !== 'all') {
      query.$and.push({ category: category });
    }

    return Resources.find(query, {
      sort: { createdAt: -1 },
      limit: 50
    }).fetch();
  },

  // Simple resource creation method for admin panel
  'resources.create'(resourceData) {
    check(resourceData, {
      title: String,
      link: String,
      description: String,
      category: String,
      tags: Array,
      visibility: String
    });

    // Check if user is admin
    if (!this.userId) {
      throw new Meteor.Error('not-authorized', 'You must be logged in.');
    }

    const user = Meteor.user();
    if (!user || !user.profile || user.profile.role !== 'admin') {
      throw new Meteor.Error('not-authorized', 'Only admins can create resources.');
    }

    const resourceId = Resources.insert({
      title: resourceData.title,
      description: resourceData.description,
      category: resourceData.category || 'general',
      fileUrl: resourceData.link,
      fileName: resourceData.title,
      fileSize: 0,
      fileType: 'link',
      uploaderId: user._id,
      uploaderName: user.profile?.name || user.username || user.emails?.[0]?.address,
      tags: resourceData.tags || [],
      visibility: resourceData.visibility || 'public',
      approved: true, // Auto-approve admin-created resources
      downloads: 0,
      downloadsBy: [],
      createdAt: new Date()
    });

    return resourceId;
  }
});