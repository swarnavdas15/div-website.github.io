import React, { useState, useEffect } from "react";
import { Meteor } from "meteor/meteor";
import { useTracker } from "meteor/react-meteor-data";
import { Resources } from '/imports/api/resources/collection';
import "../styles/resources.css";
import ProtectedRoute from "../components/ProtectedRoute";

const Resource = () => {
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [uploadModal, setUploadModal] = useState(false);
  const [uploadForm, setUploadForm] = useState({
    title: '',
    description: '',
    category: 'document',
    tags: '',
    visibility: 'public',
    fileFile: null
  });
  const [uploading, setUploading] = useState(false);

  // 🌟 Fetch logged-in user
  const user = useTracker(() => Meteor.user());
  const isAdmin = user && user.profile?.role === "admin";

  // 🌟 Subscribe to resources publication
  const resourceList = useTracker(() => {
    const subscription = Meteor.subscribe('resources.list');
    return Resources.find({}, { sort: { createdAt: -1 } }).fetch();
  });

  useEffect(() => {
    if (resourceList) {
      setResources(resourceList);
      setLoading(false);
    }
  }, [resourceList]);

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setUploadForm(prev => ({
          ...prev,
          fileFile: e.target.result
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUpload = async () => {
    if (!uploadForm.title || !uploadForm.fileFile) {
      alert('Please provide a title and select a file.');
      return;
    }

    setUploading(true);
    try {
      const tags = uploadForm.tags.split(',').map(tag => tag.trim()).filter(tag => tag);
      
      await Meteor.callAsync('resources.upload', {
        title: uploadForm.title,
        description: uploadForm.description,
        category: uploadForm.category,
        fileFile: uploadForm.fileFile,
        tags: tags,
        visibility: uploadForm.visibility
      });

      // Reset form
      setUploadForm({
        title: '',
        description: '',
        category: 'document',
        tags: '',
        visibility: 'public',
        fileFile: null
      });
      setUploadModal(false);
      alert('Resource uploaded successfully! It will be reviewed by an admin.');
    } catch (error) {
      console.error('Upload error:', error);
      alert('Failed to upload resource. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleDownload = async (resourceId) => {
    try {
      const fileUrl = await Meteor.callAsync('resources.download', resourceId);
      window.open(fileUrl, '_blank');
    } catch (error) {
      console.error('Download error:', error);
      alert('Failed to download resource.');
    }
  };

  const handleSearch = async () => {
    if (!searchTerm.trim()) return;
    
    setLoading(true);
    try {
      const results = await Meteor.callAsync('resources.search', searchTerm, selectedCategory);
      setResources(results);
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setLoading(false);
    }
  };

  const clearSearch = () => {
    setSearchTerm('');
    // Re-fetch all approved resources
    const subscription = Meteor.subscribe('resources.list');
    const allResources = Resources.find({}, { sort: { createdAt: -1 } }).fetch();
    setResources(allResources);
  };

  const categories = ['document', 'image', 'video', 'audio', 'archive', 'other'];
  
  const filteredResources = selectedCategory === 'all' 
    ? resources 
    : resources.filter(resource => resource.category === selectedCategory);

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <main className="resources-container">
      <header className="resources-header">
        <h1 className="resources-title">Community Resources</h1>
        <p className="resources-subtitle">Share and discover useful files, documents, and media</p>
      </header>

      <div className="resources-controls">
        <ProtectedRoute>
          <button 
            className="upload-btn"
            onClick={() => setUploadModal(true)}
          >
            📎 Upload Resource
          </button>
        </ProtectedRoute>

        <div className="resources-search">
          <input
            type="text"
            placeholder="Search resources..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
          />
          <button onClick={handleSearch}>🔍 Search</button>
          {searchTerm && <button onClick={clearSearch}>❌ Clear</button>}
        </div>

        <select 
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="category-filter"
        >
          <option value="all">All Categories</option>
          {categories.map(category => (
            <option key={category} value={category}>
              {category.charAt(0).toUpperCase() + category.slice(1)}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="resources-loading">Loading resources...</div>
      ) : filteredResources.length === 0 ? (
        <div className="resources-empty">
          <h3>No resources found</h3>
          <p>Be the first to share a resource!</p>
        </div>
      ) : (
        <div className="resources-grid">
          {filteredResources.map(resource => (
            <div key={resource._id} className="resource-card">
              <div className="resource-header">
                <div className="resource-icon">
                  {resource.category === 'document' && '📄'}
                  {resource.category === 'image' && '🖼️'}
                  {resource.category === 'video' && '🎬'}
                  {resource.category === 'audio' && '🎵'}
                  {resource.category === 'archive' && '🗜️'}
                  {resource.category === 'other' && '📁'}
                </div>
                <div className="resource-category">
                  {resource.category}
                </div>
              </div>
              
              <h3 className="resource-title">{resource.title}</h3>
              
              {resource.description && (
                <p className="resource-description">{resource.description}</p>
              )}
              
              <div className="resource-meta">
                <span className="resource-size">{formatFileSize(resource.fileSize)}</span>
                <span className="resource-downloads">⬇️ {resource.downloads || 0}</span>
                <span className="resource-date">{formatDate(resource.createdAt)}</span>
              </div>
              
              <div className="resource-uploader">
                By {resource.uploaderName}
              </div>
              
              {resource.tags && resource.tags.length > 0 && (
                <div className="resource-tags">
                  {resource.tags.map((tag, index) => (
                    <span key={index} className="resource-tag">{tag}</span>
                  ))}
                </div>
              )}
              
              <ProtectedRoute>
                <button 
                  className="download-btn"
                  onClick={() => handleDownload(resource._id)}
                >
                  ⬇️ Download
                </button>
              </ProtectedRoute>
            </div>
          ))}
        </div>
      )}

      {uploadModal && (
        <div className="modal active" onClick={(e) => {
          if (e.target.classList.contains("modal")) setUploadModal(false);
        }}>
          <div className="modal-content">
            <button className="close-modal" onClick={() => setUploadModal(false)}>&times;</button>
            <h2 className="modal-title">Upload Resource</h2>
            <div className="upload-form">
              <input
                type="text"
                placeholder="Resource title *"
                value={uploadForm.title}
                onChange={(e) => setUploadForm(prev => ({ ...prev, title: e.target.value }))}
              />
              
              <textarea
                placeholder="Description (optional)"
                value={uploadForm.description}
                onChange={(e) => setUploadForm(prev => ({ ...prev, description: e.target.value }))}
              />
              
              <select
                value={uploadForm.category}
                onChange={(e) => setUploadForm(prev => ({ ...prev, category: e.target.value }))}
              >
                {categories.map(category => (
                  <option key={category} value={category}>
                    {category.charAt(0).toUpperCase() + category.slice(1)}
                  </option>
                ))}
              </select>
              
              <select
                value={uploadForm.visibility}
                onChange={(e) => setUploadForm(prev => ({ ...prev, visibility: e.target.value }))}
              >
                <option value="public">Public</option>
                <option value="members">Members Only</option>
                <option value="private">Private</option>
              </select>
              
              <input
                type="text"
                placeholder="Tags (comma-separated)"
                value={uploadForm.tags}
                onChange={(e) => setUploadForm(prev => ({ ...prev, tags: e.target.value }))}
              />
              
              <input
                type="file"
                onChange={handleFileUpload}
              />
              
              {uploadForm.fileFile && (
                <div className="file-preview">
                  File selected: {uploadForm.fileFile.name || 'Selected'}
                </div>
              )}
              
              <button 
                className="upload-submit-btn" 
                onClick={handleUpload}
                disabled={uploading || !uploadForm.title || !uploadForm.fileFile}
              >
                {uploading ? 'Uploading...' : 'Upload Resource'}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};

export default Resource;