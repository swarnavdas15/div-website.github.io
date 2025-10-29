import { Meteor } from 'meteor/meteor';
import { check } from 'meteor/check';
import { v2 as cloudinary } from 'cloudinary';
import { Photos } from './collection';
import './collection.js';

// Configure Cloudinary (you'll need to set these environment variables)
// Only configure if real credentials are provided
const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
const apiKey = process.env.CLOUDINARY_API_KEY;
const apiSecret = process.env.CLOUDINARY_API_SECRET;

const hasRealCredentials = cloudName && apiKey && apiSecret &&
                          cloudName !== 'demo' &&
                          apiKey !== 'demo_key' &&
                          apiSecret !== 'demo_secret';

if (hasRealCredentials) {
  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret
  });
}

Meteor.methods({
  'photos.upload': async (photoData) => {
    check(photoData, {
      title: String,
      description: String,
      imageFile: String,
      tags: Array
    });

    // Allow any logged-in user to upload photos (admin or regular user)
    if (!Meteor.userId()) {
      throw new Meteor.Error('not-authorized', 'You must be logged in to upload photos.');
    }

    const user = Meteor.user();
      
    try {
      // Generate unique public ID for Cloudinary
      const publicId = `photowall_${Date.now()}_${user._id}`;
      
      // For demo purposes, if no real Cloudinary credentials, store base64
      if (!hasRealCredentials) {
        // Store base64 data directly (for demo purposes)
        const base64Data = photoData.imageFile;
          
        const photoId = await Photos.insertAsync({
          title: photoData.title,
          description: photoData.description,
          imageUrl: base64Data, // Store base64 directly for demo
          publicId: publicId,
          uploaderId: user._id,
          uploaderName: user.profile?.name || user.username || user.emails?.[0]?.address,
          tags: photoData.tags || [],
          size: 'medium',
          rotation: (Math.random() - 0.5) * 20,
          zIndex: Math.floor(Math.random() * 10) + 1,
          createdAt: new Date(),
          uploadedVia: 'base64' // Mark as base64 upload
        });

        return photoId;
      } else {
        // Real Cloudinary upload
        const uploadResult = Meteor.wrapAsync(cloudinary.uploader.upload.bind(cloudinary.uploader))(
          photoData.imageFile,
          {
            public_id: publicId,
            folder: 'photowall',
            transformation: [
              { width: 800, height: 600, crop: 'limit' },
              { quality: 'auto' },
              { fetch_format: 'auto' }
            ]
          }
        );

        if (!uploadResult.secure_url) {
          throw new Meteor.Error('upload-failed', 'Failed to upload image to Cloudinary');
        }

        const photoId = await Photos.insertAsync({
          title: photoData.title,
          description: photoData.description,
          imageUrl: uploadResult.secure_url,
          publicId: uploadResult.public_id,
          uploaderId: user._id,
          uploaderName: user.profile?.name || user.username || user.emails?.[0]?.address,
          tags: photoData.tags || [],
          size: 'medium',
          rotation: (Math.random() - 0.5) * 20,
          zIndex: Math.floor(Math.random() * 10) + 1,
          createdAt: new Date(),
          uploadedVia: 'cloudinary' // Mark as Cloudinary upload
        });

        return photoId;
      }
    } catch (error) {
      throw new Meteor.Error('upload-failed', `Failed to upload photo: ${error.message}`);
    }
  },

  'photos.clearWall': async (password) => {
    check(password, String);
    
    try {
      const currentUser = Meteor.user();
      console.log('🧹 Clear wall method called by:', {
        userId: currentUser?._id,
        username: currentUser?.username,
        email: currentUser?.emails?.[0]?.address,
        profile: currentUser?.profile
      });
      
      if (!currentUser) {
        console.error('❌ Clear wall failed: User not logged in');
        throw new Meteor.Error('not-authorized', 'You must be logged in to clear the wall.');
      }

      // Delete all photos using async operation
      const result = await Photos.removeAsync({});
      
      console.log(`✅ User ${currentUser.emails?.[0]?.address || currentUser.username} cleared wall: ${result} photos deleted`);
      
      return {
        success: true,
        deletedCount: result,
        clearedBy: currentUser.emails?.[0]?.address || currentUser.username
      };
    } catch (error) {
      console.error('🗑️ Clear wall error:', {
        message: error.message,
        error: error.error,
        stack: error.stack,
        user: Meteor.user() ? {
          id: Meteor.user()._id,
          role: Meteor.user().profile?.role
        } : 'not logged in'
      });
      
      throw new Meteor.Error('clear-wall-failed', `Failed to clear wall: ${error.message}`);
    }
  },

  'photos.updatePosition'(photoId, position, rotation) {
    check(photoId, String);
    check(position, {
      x: Number,
      y: Number
    });
    check(rotation, Number);

    // This method is deprecated - position is now handled client-side
    // Return success to maintain backward compatibility
    return {
      success: true,
      message: 'Position update handled client-side'
    };
  },

  'photos.delete': async (photoId) => {
    check(photoId, String);

    try {
      const photo = await Photos.findOneAsync(photoId);
      if (!photo) {
        throw new Meteor.Error('photo-not-found', 'Photo not found.');
      }

      if (photo.uploaderId !== Meteor.userId()) {
        throw new Meteor.Error('not-authorized', 'You can only delete your own photos.');
      }

      // Delete from Cloudinary only if we have real credentials
      if (hasRealCredentials) {
        try {
          await Meteor.wrapAsync(cloudinary.uploader.destroy.bind(cloudinary.uploader))(photo.publicId);
        } catch (error) {
          console.warn('Cloudinary deletion failed, continuing with database deletion:', error.message);
          // Don't throw error - continue with database deletion even if Cloudinary fails
        }
      }

      const result = await Photos.removeAsync(photoId);
      if (result === 0) {
        throw new Meteor.Error('deletion-failed', 'Failed to delete photo from database.');
      }

      return true;
    } catch (error) {
      console.error('Delete photo error:', error);
      if (error.error === 'photo-not-found' || error.error === 'not-authorized' || error.error === 'deletion-failed') {
        throw error; // Re-throw known errors as-is
      }
      throw new Meteor.Error('delete-operation-failed', `Failed to delete photo: ${error.message}`);
    }
  },

  'photos.toggleLike': async (photoId, userId) => {
    check(photoId, String);
    check(userId, String);

    try {
      // For logged-in users, verify the userId matches the authenticated user
      const currentUserId = Meteor.userId();
      if (currentUserId && currentUserId !== userId) {
        throw new Meteor.Error('not-authorized', 'User ID mismatch.');
      }

      // If userId is provided but user is not logged in, reject
      if (!currentUserId && !userId.startsWith('anon_')) {
        throw new Meteor.Error('not-authorized', 'Invalid user identification.');
      }

      const photo = await Photos.findOneAsync(photoId);
      if (!photo) {
        throw new Meteor.Error('photo-not-found', 'Photo not found.');
      }
      
      // Ensure likedBy field exists and is an array
      const likedBy = Array.isArray(photo.likedBy) ? photo.likedBy : [];
      
      let updateOperation;
      if (likedBy.includes(userId)) {
        // Unlike
        updateOperation = {
          $pull: { likedBy: userId },
          $inc: { likes: -1 }
        };
      } else {
        // Like
        updateOperation = {
          $addToSet: { likedBy: userId },
          $inc: { likes: 1 }
        };
      }

      await Photos.updateAsync(photoId, updateOperation);
      return true;
    } catch (error) {
      console.error('Toggle like error:', error);
      if (error.error === 'photo-not-found' || error.error === 'not-authorized') {
        throw error; // Re-throw known errors as-is
      }
      throw new Meteor.Error('like-operation-failed', `Failed to toggle like: ${error.message}`);
    }
  },

  'photos.incrementView'(photoId) {
    check(photoId, String);
    Photos.update(photoId, {
      $inc: { views: 1 }
    });
  },

  'photos.shuffleWall'() {
    // This method is now handled client-side with localStorage
    // Return success to maintain backward compatibility
    return {
      success: true,
      message: 'Shuffle handled client-side'
    };
  },

  'photos.organizeWall'() {
    // This method is now handled client-side with localStorage
    // Return success to maintain backward compatibility
    return {
      success: true,
      message: 'Organize handled client-side'
    };
  }
});