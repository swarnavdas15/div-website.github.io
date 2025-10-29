import React, { useState, useEffect, useMemo } from "react";
import { Meteor } from "meteor/meteor";
import { useTracker } from "meteor/react-meteor-data";
import { Photos } from '/imports/api/photos/collection';
import "../styles/pages/photowall.css";
import ProtectedRoute from "../components/ProtectedRoute";

const PhotoWall = () => {
  const [modalPhoto, setModalPhoto] = useState(null);
  const [uploadModal, setUploadModal] = useState(false);
  const [photoPositions, setPhotoPositions] = useState({});
  const [uploadForm, setUploadForm] = useState({
    title: '',
    description: '',
    tags: '',
    imageFile: null
  });
  const [uploading, setUploading] = useState(false);

  // 🌟 Enhanced user and admin detection with fallback methods
  const user = useTracker(() => Meteor.user());
  
  // Multiple ways to detect admin status for robustness
  const isAdmin = useMemo(() => {
    if (!user) return false;
    
    // Primary method: Check profile.role
    const primaryAdmin = user.profile?.role === "admin";
    
    // Fallback methods in case role is stored differently
    const fallbackAdmin1 = user.profile?.role === true;
    const fallbackAdmin2 = user.profile?.isAdmin === true;
    const fallbackAdmin3 = user.profile?.permissions?.admin === true;
    
    const result = primaryAdmin || fallbackAdmin1 || fallbackAdmin2 || fallbackAdmin3;
    
    // Debug logging for admin detection
    if (user && result) {
      console.log('✅ Admin detected via:', {
        primary: user.profile?.role === "admin",
        fallback1: fallbackAdmin1,
        fallback2: fallbackAdmin2,
        fallback3: fallbackAdmin3,
        userProfile: user.profile
      });
    }
    
    return result;
  }, [user]);

  // 🌟 Subscribe to photos publication - this will be reactive
  const photoList = useTracker(() => {
    const handle = Meteor.subscribe('photos.list');
    if (!handle.ready()) {
      return [];
    }
    return Photos.find({}).fetch();
  });

  // Load photo positions from localStorage and sync with photos
  useEffect(() => {
    const savedPositions = localStorage.getItem('photoWallPositions');
    if (savedPositions) {
      try {
        const parsed = JSON.parse(savedPositions);
        setPhotoPositions(parsed);
      } catch (error) {
        console.error('Error parsing saved photo positions:', error);
        setPhotoPositions({});
      }
    } else {
      setPhotoPositions({});
    }
  }, []);

  // Combine photos with their positions (from localStorage or defaults)
  const photos = useMemo(() => {
    return photoList.map(photo => {
      const savedPosition = photoPositions[photo._id];
      if (savedPosition) {
        return {
          ...photo,
          position: savedPosition.position,
          rotation: savedPosition.rotation,
          zIndex: savedPosition.zIndex
        };
      } else {
        // Default position for new photos
        return {
          ...photo,
          position: { x: Math.random() * 70, y: Math.random() * 70 },
          rotation: (Math.random() - 0.5) * 20,
          zIndex: Math.floor(Math.random() * 10) + 1
        };
      }
    });
  }, [photoList, photoPositions]);

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        alert('Please select a valid image file.');
        return;
      }

      // Validate file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        alert('File size must be less than 10MB.');
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        setUploadForm(prev => ({
          ...prev,
          imageFile: e.target.result
        }));
      };
      reader.onerror = () => {
        alert('Error reading file. Please try again.');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUpload = async () => {
    if (!uploadForm.title.trim()) {
      alert('Please provide a title for your photo.');
      return;
    }

    if (!uploadForm.imageFile) {
      alert('Please select an image to upload.');
      return;
    }

    setUploading(true);
    try {
      const tags = uploadForm.tags.split(',').map(tag => tag.trim()).filter(tag => tag);
      
      const result = await Meteor.callAsync('photos.upload', {
        title: uploadForm.title.trim(),
        description: uploadForm.description.trim(),
        imageFile: uploadForm.imageFile,
        tags: tags
      });

      // Reset form
      setUploadForm({
        title: '',
        description: '',
        tags: '',
        imageFile: null
      });
      setUploadModal(false);
      
      // Refresh the page to show the new photo
      window.location.reload();
      
    } catch (error) {
      console.error('Upload error:', error);
      alert(`Failed to upload photo: ${error.message}`);
    } finally {
      setUploading(false);
    }
  };

  const shufflePhotos = async () => {
    try {
      const newPositions = {};
      photoList.forEach((photo) => {
        newPositions[photo._id] = {
          position: {
            x: Math.random() * 70,
            y: Math.random() * 70
          },
          rotation: (Math.random() - 0.5) * 20,
          zIndex: Math.floor(Math.random() * 10) + 1
        };
      });
      
      setPhotoPositions(newPositions);
      localStorage.setItem('photoWallPositions', JSON.stringify(newPositions));
      console.log('Photos shuffled successfully:', Object.keys(newPositions).length, 'photos');
    } catch (error) {
      console.error('Shuffle error:', error);
      alert('Failed to shuffle photos. Please try again.');
    }
  };

  const organizePhotos = async () => {
    try {
      const newPositions = {};
      const cols = 4;
      const spacing = 15;
      
      photoList.forEach((photo, index) => {
        const row = Math.floor(index / cols);
        const col = index % cols;
        
        newPositions[photo._id] = {
          position: {
            x: col * (100 / cols) + spacing,
            y: row * 25 + 10
          },
          rotation: 0,
          zIndex: Math.floor(Math.random() * 10) + 1
        };
      });
      
      setPhotoPositions(newPositions);
      localStorage.setItem('photoWallPositions', JSON.stringify(newPositions));
      console.log('Photos organized successfully:', Object.keys(newPositions).length, 'photos');
    } catch (error) {
      console.error('Organize error:', error);
      alert('Failed to organize photos. Please try again.');
    }
  };

  // Get or create anonymous user ID for likes
  const getAnonymousUserId = () => {
    let anonymousId = localStorage.getItem('anonymousUserId');
    if (!anonymousId) {
      anonymousId = `anon_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      localStorage.setItem('anonymousUserId', anonymousId);
    }
    return anonymousId;
  };

  const handleLike = async (photoId) => {
    try {
      // For anonymous users, include their ID in the method call
      const userId = user?._id || getAnonymousUserId();
      const result = await Meteor.callAsync('photos.toggleLike', photoId, userId);
      console.log('Like successful:', result);
    } catch (error) {
      // Show user-friendly error messages for known issues
      if (error.error === 'photo-not-found') {
        console.warn('Photo not found - it may have been deleted');
      } else if (error.error === 'like-operation-failed') {
        console.error('Failed to update like:', error.message);
        // Optionally show a toast notification here
      } else if (error.error === 'not-authorized') {
        console.error('Like authorization failed:', error.message);
      } else {
        console.error('Like action failed:', error.message || error);
      }
    }
  };

  const handleDelete = async (photoId) => {
    if (confirm('Are you sure you want to delete this photo? This action cannot be undone.')) {
      try {
        const result = await Meteor.callAsync('photos.delete', photoId);
        console.log('Delete successful:', result);
        
        // Close modal if deleting from modal
        if (modalPhoto && modalPhoto._id === photoId) {
          closeModal();
        }
        
        // The photos list will automatically update due to reactive subscription
        // No need to manually refresh
        
      } catch (error) {
        console.error('Delete error:', error);
        
        // Show specific error messages for different failure types
        if (error.error === 'photo-not-found') {
          alert('Photo not found. It may have already been deleted.');
        }else if (error.error === 'delete-operation-failed') {
          alert('Failed to delete photo. Please try again.');
        } else {
          alert(`Failed to delete photo: ${error.message || 'Unknown error'}`);
        }
      }
    }
  };

  const openModal = (photo) => {
    console.log('Opening modal for photo:', photo.title);
    setModalPhoto(photo);
    // Temporarily comment out incrementView to isolate modal issue
    // Meteor.callAsync('photos.incrementView', photo._id);
  };

  const closeModal = () => {
    setModalPhoto(null);
  };

  const closeUploadModal = () => {
    setUploadModal(false);
    setUploadForm({
      title: '',
      description: '',
      tags: '',
      imageFile: null
    });
  };

  return ( 
    <main className="photo-wall-container">
      <header className="wall-header">
        <h1 className="wall-title">Community Photo Wall</h1>
        <p className="wall-subtitle">Share your memories through beautiful photographs</p>
      </header>

      <div className="controls">
        <button className="control-btn" onClick={shufflePhotos}>🔀 Shuffle Wall</button>
        <button className="control-btn" onClick={organizePhotos}>📐 Organize</button>
        
        <ProtectedRoute>
          <button className="control-btn upload-btn" onClick={() => setUploadModal(true)}>
            📸 Upload Photo
          </button>
          
          {/* 👇 Available to all logged-in users */}
          <button className="control-btn" onClick={async () => {
            if (confirm('Are you sure you want to clear the entire photowall? This action cannot be undone.')) {
              try {
                const result = await Meteor.callAsync('photos.clearWall', 'confirm');
                console.log('Clear wall successful:', result);
                localStorage.removeItem('photoWallPositions'); // Clear localStorage
                window.location.reload(); // Refresh to show empty wall
              } catch (error) {
                console.error('Clear wall error:', error);
                
                // Show specific error messages
                if (error.error === 'clear-wall-failed') {
                  alert(`Failed to clear wall: ${error.message}`);
                } else {
                  alert(`Failed to clear wall: ${error.message || 'Unknown error'}`);
                }
              }
            }
          }}>
            🗑️ Clear Wall
          </button>
        </ProtectedRoute>
      </div>
          
      <div className="photo-wall">
        <div className="photo-count">{photos.length} photo{photos.length !== 1 ? "s" : ""}</div>
        {photos.map(photo => (
          <div
            key={photo._id}
            className={`photo-item polaroid size-${photo.size}`}
            style={{
              left: `${photo.position?.x || 10}%`,
              top: `${photo.position?.y || 10}%`,
              transform: `rotate(${photo.rotation || 0}deg)`,
              zIndex: photo.zIndex || 1,
            }}
            onClick={() => openModal(photo)}
          >
            <div className="photo-content">
              <img src={photo.imageUrl} alt={photo.title} />
            </div>
            <div className="photo-caption">{photo.title}</div>
            <div className="photo-likes">❤️ {photo.likes || 0}</div>
            {user && photo.uploaderId === user._id && (
              <button className="photo-delete-btn" onClick={(e) => {
                e.stopPropagation();
                handleDelete(photo._id);
              }}>
                🗑️
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Photo Modal with unique class names */}
      {modalPhoto && (
        <div className="photowall-modal-overlay" onClick={(e) => e.target.classList.contains("photowall-modal-overlay") && closeModal()}>
          <div className="photowall-modal-container" onClick={(e) => e.stopPropagation()}>
            <div className="photowall-modal-header">
              <div className="photowall-modal-image-section">
                <img src={modalPhoto.imageUrl} alt={modalPhoto.title} className="photowall-modal-image" />
              </div>
              <div className="photowall-modal-content-section">
                <button className="photowall-modal-close" onClick={closeModal}>✕</button>
                <div className="photowall-modal-info">
                  <h2 className="photowall-modal-title">{modalPhoto.title}</h2>
                  <p className="photowall-modal-photographer">By {modalPhoto.uploaderName}</p>
                  {modalPhoto.description && (
                    <p className="photowall-modal-description">{modalPhoto.description}</p>
                  )}
                  <div className="photowall-modal-stats">
                    <div className="photowall-modal-likes">
                      <button className="photowall-like-button" onClick={() => handleLike(modalPhoto._id)}>
                        ❤️ {modalPhoto.likes || 0}
                      </button>
                    </div>
                    <div className="photowall-modal-views">
                      👁️ {modalPhoto.views || 0} views
                    </div>
                  </div>
                  {modalPhoto.tags && modalPhoto.tags.length > 0 && (
                    <div className="photowall-modal-tags">
                      {modalPhoto.tags.map((tag, index) => (
                        <span key={index} className="photowall-tag">#{tag}</span>
                      ))}
                    </div>
                  )}
                  {user && modalPhoto.uploaderId === user._id && (
                    <button
                      className="photowall-delete-button"
                      onClick={() => {
                        if (confirm('Are you sure you want to delete this photo?')) {
                          handleDelete(modalPhoto._id);
                          closeModal();
                        }
                      }}
                    >
                      🗑️ Delete Photo
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {uploadModal && (
        <div className="upload-modal-overlay" onClick={(e) => {
          if (e.target.classList.contains("upload-modal-overlay")) closeUploadModal();
        }}>
          <div className="upload-modal-content">
            <div className="upload-modal-header">
              <div className="upload-header-icon">📸</div>
              <h2 className="upload-modal-title">Upload New Photo</h2>
              <button className="upload-close-btn" onClick={closeUploadModal}>&times;</button>
            </div>
            
            <div className="upload-form-container">
              <div className="upload-section">
                <label className="upload-label">Photo Title *</label>
                <div className="input-wrapper">
                  <input
                    type="text"
                    className="upload-input"
                    placeholder="Enter an amazing title for your photo..."
                    value={uploadForm.title}
                    onChange={(e) => setUploadForm(prev => ({ ...prev, title: e.target.value }))}
                  />
                  <div className="input-icon">📝</div>
                </div>
              </div>

              <div className="upload-section">
                <label className="upload-label">Description</label>
                <div className="input-wrapper">
                  <textarea
                    className="upload-textarea"
                    placeholder="Tell us more about this photo... When was it taken? What's the story behind it?"
                    rows="4"
                    value={uploadForm.description}
                    onChange={(e) => setUploadForm(prev => ({ ...prev, description: e.target.value }))}
                  />
                  <div className="input-icon textarea-icon">💭</div>
                </div>
              </div>

              <div className="upload-section">
                <label className="upload-label">Tags</label>
                <div className="input-wrapper">
                  <input
                    type="text"
                    className="upload-input"
                    placeholder="friends, celebration, 2023, campus-life"
                    value={uploadForm.tags}
                    onChange={(e) => setUploadForm(prev => ({ ...prev, tags: e.target.value }))}
                  />
                  <div className="input-icon">🏷️</div>
                </div>
                <p className="input-help">Add comma-separated tags to help others find your photo</p>
              </div>

              <div className="upload-section">
                <label className="upload-label">Choose Photo *</label>
                <div className="file-upload-area">
                  <input
                    type="file"
                    id="photo-upload"
                    className="file-input-hidden"
                    accept="image/*"
                    onChange={handleFileUpload}
                  />
                  <label htmlFor="photo-upload" className="file-upload-label">
                    <div className="upload-icon">
                      {uploadForm.imageFile ? '✅' : '📁'}
                    </div>
                    <div className="upload-text">
                      {uploadForm.imageFile ? (
                        <>
                          <strong>Photo Selected!</strong>
                          <span>Click to change photo</span>
                        </>
                      ) : (
                        <>
                          <strong>Click to upload</strong>
                          <span>or drag and drop</span>
                        </>
                      )}
                    </div>
                    <div className="upload-requirements">
                      PNG, JPG, GIF up to 10MB
                    </div>
                  </label>
                  
                  {uploadForm.imageFile && (
                    <div className="image-preview-modern">
                      <img src={uploadForm.imageFile} alt="Preview" />
                      <button
                        className="remove-image-btn"
                        onClick={() => setUploadForm(prev => ({ ...prev, imageFile: null }))}
                      >
                        ✕
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div className="upload-actions">
                <button
                  className="upload-cancel-btn"
                  onClick={closeUploadModal}
                  disabled={uploading}
                >
                  Cancel
                </button>
                <button
                  className="upload-submit-btn-modern"
                  onClick={handleUpload}
                  disabled={uploading || !uploadForm.title || !uploadForm.imageFile}
                >
                  {uploading ? (
                    <>
                      <div className="upload-spinner"></div>
                      Uploading...
                    </>
                  ) : (
                    <>
                      📸 Share Photo
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};

export default PhotoWall;
