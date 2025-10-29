import React, { useState, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Meteor } from 'meteor/meteor';

const EventForm = ({ 
  event, 
  onClose, 
  onSubmit, 
  isEditing = false 
}) => {
  const [formData, setFormData] = useState({
    title: event?.title || '',
    description: event?.description || '',
    date: event?.date ? new Date(event.date).toISOString().split('T')[0] : '',
    time: event?.time || '',
    location: event?.location || '',
    category: event?.category || '',
    registrationRequired: event?.registrationRequired || false,
    registrationLink: event?.registrationLink || '',
    maxAttendees: event?.maxAttendees || ''
  });

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(event?.imageUrl || '');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const fileInputRef = useRef(null);

  const categories = [
    'Technology',
    'Arts', 
    'Music',
    'Business',
    'Wellness',
    'Food',
    'Education',
    'Sports',
    'Networking',
    'Conference',
    'Workshop',
    'Other'
  ];

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        setErrors(prev => ({ ...prev, image: 'Please select a valid image file.' }));
        return;
      }

      // Validate file size (5MB limit)
      if (file.size > 5 * 1024 * 1024) {
        setErrors(prev => ({ ...prev, image: 'Image file size must be less than 5MB.' }));
        return;
      }

      setImageFile(file);
      setErrors(prev => ({ ...prev, image: '' }));

      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const convertFileToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = error => reject(error);
    });
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Event title is required';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Event description is required';
    }

    if (!formData.date) {
      newErrors.date = 'Event date is required';
    }
    // Removed past date validation - users can now create events for past dates

    if (!formData.time.trim()) {
      newErrors.time = 'Event time is required';
    }

    if (!formData.location.trim()) {
      newErrors.location = 'Event location is required';
    }

    if (!formData.category) {
      newErrors.category = 'Event category is required';
    }

    if (formData.registrationRequired && (!formData.maxAttendees || formData.maxAttendees <= 0)) {
      newErrors.maxAttendees = 'Maximum attendees is required for registration-required events';
    }
    
    // Validate registration link if provided
    if (formData.registrationLink && !isValidUrl(formData.registrationLink)) {
      newErrors.registrationLink = 'Please enter a valid URL';
    }

    // Only require image for new events or when updating image
    if (!isEditing || imageFile) {
      if (!imageFile && !imagePreview) {
        newErrors.image = 'Event image is required';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const isValidUrl = (string) => {
    try {
      new URL(string);
      return true;
    } catch (_) {
      return false;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      let imageFileData = imagePreview;
      
      // Convert image file to base64 if new image selected
      if (imageFile) {
        imageFileData = await convertFileToBase64(imageFile);
      }

      const submitData = {
        ...formData,
        maxAttendees: formData.maxAttendees ? parseInt(formData.maxAttendees) : null,
        imageFile: imageFileData
      };

      if (onSubmit) {
        await onSubmit(submitData);
      }
    } catch (error) {
      console.error('Form submission error:', error);
      setErrors(prev => ({ 
        ...prev, 
        submit: 'Failed to submit form. Please try again.' 
      }));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      onClose();
    }
  };

  // Add keyboard event listener
  React.useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, []);

  const modalContent = (
    <div className="event-modal-overlay" onClick={handleBackdropClick}>
      <div className="event-form-modal">
        {/* Header */}
        <div className="event-modal-header">
          <h2>{isEditing ? 'Edit Event' : 'Create New Event'}</h2>
          <button 
            className="event-modal-close" 
            onClick={onClose}
            aria-label="Close modal"
            disabled={isSubmitting}
          >
            ✕
          </button>
        </div>

        {/* Form */}
        <form className="event-form" onSubmit={handleSubmit}>
          {/* Title */}
          <div className="event-form-group">
            <label htmlFor="title">Event Title *</label>
            <input
              type="text"
              id="title"
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              placeholder="Enter event title"
              disabled={isSubmitting}
            />
            {errors.title && <span style={{ color: '#dc3545', fontSize: '0.875rem' }}>{errors.title}</span>}
          </div>

          {/* Date and Time Row */}
          <div className="event-form-row">
            <div className="event-form-group">
              <label htmlFor="date">Date *</label>
              <input
                type="date"
                id="date"
                name="date"
                value={formData.date}
                onChange={handleInputChange}
                disabled={isSubmitting}
              />
              {errors.date && <span style={{ color: '#dc3545', fontSize: '0.875rem' }}>{errors.date}</span>}
            </div>

            <div className="event-form-group">
              <label htmlFor="time">Time *</label>
              <input
                type="time"
                id="time"
                name="time"
                value={formData.time}
                onChange={handleInputChange}
                disabled={isSubmitting}
              />
              {errors.time && <span style={{ color: '#dc3545', fontSize: '0.875rem' }}>{errors.time}</span>}
            </div>
          </div>

          {/* Location */}
          <div className="event-form-group">
            <label htmlFor="location">Location *</label>
            <input
              type="text"
              id="location"
              name="location"
              value={formData.location}
              onChange={handleInputChange}
              placeholder="Enter event location"
              disabled={isSubmitting}
            />
            {errors.location && <span style={{ color: '#dc3545', fontSize: '0.875rem' }}>{errors.location}</span>}
          </div>

          {/* Category */}
          <div className="event-form-group">
            <label htmlFor="category">Category *</label>
            <select
              id="category"
              name="category"
              value={formData.category}
              onChange={handleInputChange}
              disabled={isSubmitting}
            >
              <option value="">Select a category</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
            {errors.category && <span style={{ color: '#dc3545', fontSize: '0.875rem' }}>{errors.category}</span>}
          </div>

          {/* Image Upload */}
          <div className="event-form-group">
            <label htmlFor="image">Event Image *</label>
            <input
              type="file"
              id="image"
              ref={fileInputRef}
              accept="image/*"
              onChange={handleImageChange}
              disabled={isSubmitting}
              style={{ display: 'none' }}
            />
            <button
              type="button"
              className="event-btn-cancel"
              onClick={() => fileInputRef.current?.click()}
              disabled={isSubmitting}
              style={{ marginBottom: '10px' }}
            >
              {imageFile || imagePreview ? '📷 Change Image' : '📷 Upload Image'}
            </button>
            {errors.image && <span style={{ color: '#dc3545', fontSize: '0.875rem' }}>{errors.image}</span>}
            
            {/* Image Preview */}
            {(imagePreview || imageFile) && (
              <div className="event-image-preview">
                <img src={imagePreview} alt="Preview" />
                <p style={{ margin: '10px 0 0 0', fontSize: '0.875rem', color: '#6c757d' }}>
                  {imageFile?.name || 'Current image'}
                </p>
              </div>
            )}
          </div>

          {/* Description */}
          <div className="event-form-group">
            <label htmlFor="description">Description *</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Enter event description"
              rows="4"
              disabled={isSubmitting}
            />
            {errors.description && <span style={{ color: '#dc3545', fontSize: '0.875rem' }}>{errors.description}</span>}
          </div>

          {/* Registration Settings */}
          <div className="event-form-group">
            <label className="event-checkbox-label">
              <input
                type="checkbox"
                name="registrationRequired"
                checked={formData.registrationRequired}
                onChange={handleInputChange}
                disabled={isSubmitting}
              />
              Registration Required
            </label>
            <p style={{ margin: '5px 0 0 0', fontSize: '0.875rem', color: '#6c757d' }}>
              Check this if attendees need to register for the event
            </p>
          </div>

          {/* Max Attendees */}
          {formData.registrationRequired && (
            <div className="event-form-group">
              <label htmlFor="maxAttendees">Maximum Attendees *</label>
              <input
                type="number"
                id="maxAttendees"
                name="maxAttendees"
                value={formData.maxAttendees}
                onChange={handleInputChange}
                placeholder="Enter maximum number of attendees"
                min="1"
                disabled={isSubmitting}
              />
              {errors.maxAttendees && <span style={{ color: '#dc3545', fontSize: '0.875rem' }}>{errors.maxAttendees}</span>}
            </div>
          )}

          {/* Registration Link */}
          <div className="event-form-group">
            <label htmlFor="registrationLink">Registration Link</label>
            <input
              type="url"
              id="registrationLink"
              name="registrationLink"
              value={formData.registrationLink}
              onChange={handleInputChange}
              placeholder="https://example.com/register"
              disabled={isSubmitting}
            />
            <p style={{ margin: '5px 0 0 0', fontSize: '0.875rem', color: '#6c757d' }}>
              Optional link for event registration (e.g., Google Forms, Eventbrite)
            </p>
            {errors.registrationLink && <span style={{ color: '#dc3545', fontSize: '0.875rem' }}>{errors.registrationLink}</span>}
          </div>

          {/* Submit Error */}
          {errors.submit && (
            <div style={{ 
              background: '#f8d7da', 
              color: '#721c24', 
              padding: '10px', 
              borderRadius: '5px', 
              marginBottom: '15px' 
            }}>
              {errors.submit}
            </div>
          )}

          {/* Form Actions */}
          <div className="event-form-actions">
            <button
              type="button"
              className="event-btn-cancel"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="event-btn-submit"
              disabled={isSubmitting}
            >
              {isSubmitting 
                ? (isEditing ? 'Updating...' : 'Creating...') 
                : (isEditing ? 'Update Event' : 'Create Event')
              }
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  // Render modal using React Portal
  return createPortal(modalContent, document.body);
};

export default EventForm;