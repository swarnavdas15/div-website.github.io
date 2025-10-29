import { Meteor } from 'meteor/meteor';
import { check } from 'meteor/check';
import { v2 as cloudinary } from 'cloudinary';
import { Events } from './collection';
// import './collection.js'; // This line is redundant

// Configure Cloudinary (reusing the same configuration as photos)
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
  'events.create': async function(eventData) {
    check(eventData, {
      title: String,
      description: String,
      date: String,
      time: String,
      location: String,
      category: String,
      imageFile: String,
      registrationRequired: Boolean,
      registrationLink: String,
      maxAttendees: Number
    });

    // Check if user is logged in (removed admin requirement)
    if (!this.userId) {
      throw new Meteor.Error('not-authorized', 'You must be logged in to create events.');
    }

    const user = Meteor.user();
    if (!user) {
      throw new Meteor.Error('not-authorized', 'User not found.');
    }

    try {
      // Generate unique public ID for Cloudinary
      const publicId = `event_${Date.now()}_${this.userId}`;
      
      let imageUrl, uploadedVia;
      
      if (!hasRealCredentials) {
        // Store base64 data directly (for demo purposes)
        imageUrl = eventData.imageFile;
        uploadedVia = 'base64';
      } else {
        // Real Cloudinary upload
        const uploadResult = Meteor.wrapAsync(cloudinary.uploader.upload.bind(cloudinary.uploader))(
          eventData.imageFile,
          {
            public_id: publicId,
            folder: 'events',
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

        imageUrl = uploadResult.secure_url;
        uploadedVia = 'cloudinary';
      }

      const eventId = await Events.insertAsync({
        title: eventData.title,
        description: eventData.description,
        date: new Date(eventData.date),
        time: eventData.time,
        location: eventData.location,
        category: eventData.category,
        imageUrl: imageUrl,
        imagePublicId: publicId,
        createdBy: this.userId,
        createdByName: user.profile?.name || user.username || user.emails?.[0]?.address,
        registrationRequired: eventData.registrationRequired || false,
        maxAttendees: eventData.maxAttendees || null,
        registrationLink: eventData.registrationLink || null,
        currentAttendees: 0,
        status: new Date(eventData.date) < new Date() ? 'completed' : 'upcoming',
        createdAt: new Date(),
        updatedAt: new Date(),
        uploadedVia: uploadedVia
      });

      return eventId;
    } catch (error) {
      throw new Meteor.Error('event-creation-failed', `Failed to create event: ${error.message}`);
    }
  },

  'events.update': async function(eventId, eventData) {
    check(eventId, String);
    check(eventData, {
      title: String,
      description: String,
      date: String,
      time: String,
      location: String,
      category: String,
      imageFile: String, // optional
      registrationRequired: Boolean,
      registrationLink: String,
      maxAttendees: Number
    });

    // Check if user is logged in and is admin
    if (!this.userId) {
      throw new Meteor.Error('not-authorized', 'You must be logged in to update events.');
    }

    const user = Meteor.user();
    if (!user || !user.profile || user.profile.role !== 'admin') {
      throw new Meteor.Error('not-authorized', 'Only admins can update events.');
    }

    const event = await Events.findOneAsync(eventId);
    if (!event) {
      throw new Meteor.Error('event-not-found', 'Event not found.');
    }

    try {
      const updateData = {
        title: eventData.title,
        description: eventData.description,
        date: new Date(eventData.date),
        time: eventData.time,
        location: eventData.location,
        category: eventData.category,
        registrationRequired: eventData.registrationRequired || false,
        registrationLink: eventData.registrationLink || null,
        maxAttendees: eventData.maxAttendees || null,
        updatedAt: new Date()
      };

      // If new image provided, upload it
      if (eventData.imageFile) {
        const publicId = `event_${Date.now()}_${this.userId}`;
        let imageUrl, uploadedVia;
        
        if (!hasRealCredentials) {
          imageUrl = eventData.imageFile;
          uploadedVia = 'base64';
        } else {
          const uploadResult = Meteor.wrapAsync(cloudinary.uploader.upload.bind(cloudinary.uploader))(
            eventData.imageFile,
            {
              public_id: publicId,
              folder: 'events',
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

          imageUrl = uploadResult.secure_url;
          uploadedVia = 'cloudinary';

          // Delete old image from Cloudinary
          if (event.imagePublicId && hasRealCredentials) {
            try {
              Meteor.wrapAsync(cloudinary.uploader.destroy.bind(cloudinary.uploader))(event.imagePublicId);
            } catch (error) {
              console.error('Failed to delete old image:', error);
            }
          }
        }

        updateData.imageUrl = imageUrl;
        updateData.imagePublicId = publicId;
        updateData.uploadedVia = uploadedVia;
      }

      await Events.updateAsync(eventId, { $set: updateData });
      return true;
    } catch (error) {
      throw new Meteor.Error('event-update-failed', `Failed to update event: ${error.message}`);
    }
  },

  'events.delete': async function(eventId) {
    check(eventId, String);

    // Check if user is logged in (removed admin requirement)
    if (!this.userId) {
      throw new Meteor.Error('not-authorized', 'You must be logged in to delete events.');
    }

    const user = Meteor.user();
    if (!user) {
      throw new Meteor.Error('not-authorized', 'User not found.');
    }

    try {
      const event = await Events.findOneAsync(eventId);
      if (!event) {
        throw new Meteor.Error('event-not-found', 'Event not found.');
      }

      // Delete image from Cloudinary (if exists and credentials are available)
      if (event.imagePublicId && hasRealCredentials && event.imagePublicId !== 'base64') {
        try {
          const deleteResult = await Meteor.wrapAsync(cloudinary.uploader.destroy.bind(cloudinary.uploader))(event.imagePublicId);
          console.log('Cloudinary image deleted:', deleteResult);
        } catch (error) {
          console.error('Failed to delete image from Cloudinary:', error);
          // Continue with deletion even if image deletion fails
        }
      }

      // Delete the event from database
      const deleteResult = await Events.removeAsync(eventId);
      
      if (deleteResult === 0) {
        throw new Meteor.Error('event-not-found', 'Event was not found or already deleted.');
      }

      return true;
    } catch (error) {
      console.error('Delete event error:', error);
      if (error.error) {
        // Re-throw Meteor errors
        throw error;
      }
      throw new Meteor.Error('event-deletion-failed', `Failed to delete event: ${error.message}`);
    }
  },

  'events.getUpcoming': async function() {
    const now = new Date();
    return await Events.find(
      {
        date: { $gte: now },
        status: { $in: ['upcoming', 'ongoing'] }
      },
      { sort: { date: 1 } }
    ).fetchAsync();
  },

  'events.getPast': async function() {
    const now = new Date();
    return await Events.find(
      {
        date: { $lt: now },
        status: { $in: ['completed', 'cancelled'] }
      },
      { sort: { date: -1 } }
    ).fetchAsync();
  },

  'events.getAll': async function() {
    // Only allow admins to get all events
    if (!this.userId) {
      throw new Meteor.Error('not-authorized', 'You must be logged in to view all events.');
    }

    const user = Meteor.user();
    if (!user || !user.profile || user.profile.role !== 'admin') {
      throw new Meteor.Error('not-authorized', 'Only admins can view all events.');
    }

    return await Events.find({}, { sort: { date: -1 } }).fetchAsync();
  },

  'events.updateStatus': async function(eventId, status) {
    check(eventId, String);
    check(status, String);

    // Check if user is logged in and is admin
    if (!this.userId) {
      throw new Meteor.Error('not-authorized', 'You must be logged in to update event status.');
    }

    const user = Meteor.user();
    if (!user || !user.profile || user.profile.role !== 'admin') {
      throw new Meteor.Error('not-authorized', 'Only admins can update event status.');
    }

    const event = await Events.findOneAsync(eventId);
    if (!event) {
      throw new Meteor.Error('event-not-found', 'Event not found.');
    }

    const allowedStatuses = ['upcoming', 'ongoing', 'completed', 'cancelled'];
    if (!allowedStatuses.includes(status)) {
      throw new Meteor.Error('invalid-status', 'Invalid status value.');
    }

    await Events.updateAsync(eventId, {
      $set: {
        status: status,
        updatedAt: new Date()
      }
    });

    return true;
  }
});
