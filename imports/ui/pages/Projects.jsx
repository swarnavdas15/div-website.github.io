import React, { useState, useEffect } from "react";
import { Meteor } from "meteor/meteor";
import { useTracker } from "meteor/react-meteor-data";
import { Mongo } from "meteor/mongo";
import '../styles/projects-complete.css';

// Import projects collection
import { ProjectsCollection } from '/imports/api/projects/collection';

const Projects = () => {
  // State for project modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [projectForm, setProjectForm] = useState({
    title: '',
    description: '',
    techStack: '',
    developer: '',
    gitLink: '',
    gmailLink: '',
    featured: false
  });
  const [submitting, setSubmitting] = useState(false);
  const [projects, setProjects] = useState([]); // Local state for better control
  
  // Popup state
  const [showPopup, setShowPopup] = useState(false);
  const [popupMessage, setPopupMessage] = useState('');
  const [popupType, setPopupType] = useState('info'); // 'success', 'error', 'info'

  // 🌟 Fetch logged-in user and role
  const user = useTracker(() => Meteor.user());
  const isAdmin = user && user.profile?.role === "admin";

  // 🌟 Show popup function
  const showPopupMessage = (message, type = 'info') => {
    setPopupMessage(message);
    setPopupType(type);
    setShowPopup(true);
    // Auto close popup after 3 seconds
    setTimeout(() => {
      setShowPopup(false);
    }, 3000);
  };

  // 🌟 Enhanced project fetching with better error handling
  const fetchProjects = async () => {
    try {
      console.log('📊 Fetching projects with enhanced method...');
      
      // Use the method call to get projects (more reliable than publication in some cases)
      const result = await Meteor.callAsync('projects.list');
      console.log('✅ Projects fetched via method:', result?.length || 0, result);
      
      if (result && Array.isArray(result)) {
        setProjects(result);
      } else {
        console.log('⚠️ No projects returned from method');
        setProjects([]);
      }
    } catch (error) {
      console.error('❌ Error fetching projects:', error);
      // Try fallback to collection direct access
      try {
        console.log('🔄 Trying fallback collection access...');
        const collectionProjects = ProjectsCollection.find({}, {
          sort: { createdAt: -1 }
        }).fetch();
        console.log('✅ Projects from collection:', collectionProjects.length, collectionProjects);
        setProjects(collectionProjects);
      } catch (fallbackError) {
        console.error('❌ Fallback also failed:', fallbackError);
        setProjects([]);
      }
    }
  };

  // 🌟 Initialize projects and set up reactive updates
  useEffect(() => {
    fetchProjects();
    
    // Set up polling as a fallback (every 3 seconds)
    const interval = setInterval(() => {
      fetchProjects();
    }, 3000);
    
    return () => clearInterval(interval);
  }, []);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setProjectForm(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmitProject = async (e) => {
    e.preventDefault();
    
    if (!projectForm.title.trim() || !projectForm.description.trim() || !projectForm.developer.trim()) {
      showPopupMessage('Please fill in all required fields: title, description, and developer.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const techStackArray = projectForm.techStack
        .split(',')
        .map(tech => tech.trim())
        .filter(tech => tech.length > 0);

      const projectData = {
        title: projectForm.title.trim(),
        description: projectForm.description.trim(),
        techStack: techStackArray,
        developer: projectForm.developer.trim(),
        gitLink: projectForm.gitLink.trim() || '#',
        gmailLink: projectForm.gmailLink.trim() || '#',
        featured: projectForm.featured
      };

      console.log('🚀 Creating project with data:', projectData);
      const result = await Meteor.callAsync('projects.create', projectData);
      
      if (result.success) {
        console.log('✅ Project created successfully:', result);
        
        // Reset form
        setProjectForm({
          title: '',
          description: '',
          techStack: '',
          developer: '',
          gitLink: '',
          gmailLink: '',
          featured: false
        });
        setShowAddModal(false);
        showPopupMessage('Project created successfully!', 'success');
        
        // Immediately refresh projects list
        console.log('🔄 Refreshing projects list...');
        setTimeout(() => {
          fetchProjects();
        }, 500);
        
      } else {
        console.error('❌ Project creation failed:', result);
        showPopupMessage('Failed to create project. Please try again.', 'error');
      }
    } catch (error) {
      console.error('❌ Project creation error:', error);
      showPopupMessage(`Failed to create project: ${error.message}`, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteProject = async (projectId, projectTitle) => {
    if (confirm(`Are you sure you want to delete "${projectTitle}"? This action cannot be undone.`)) {
      try {
        console.log('🗑️ Deleting project:', projectId, projectTitle);
        const result = await Meteor.callAsync('projects.delete', projectId);
        
        if (result.success) {
          console.log('✅ Project deleted successfully:', result);
          showPopupMessage('Project deleted successfully!', 'success');
          
          // Immediately refresh projects list
          setTimeout(() => {
            fetchProjects();
          }, 500);
        } else {
          console.error('❌ Project deletion failed:', result);
          showPopupMessage('Failed to delete project. Please try again.', 'error');
        }
      } catch (error) {
        console.error('❌ Project deletion error:', error);
        showPopupMessage(`Failed to delete project: ${error.message}`, 'error');
      }
    }
  };

  const closeAddModal = () => {
    setShowAddModal(false);
    setProjectForm({
      title: '',
      description: '',
      techStack: '',
      developer: '',
      gitLink: '',
      gmailLink: '',
      featured: false
    });
  };

  return (
    <div id='projects' className='proj-cont'>
      <div className="projects-header">
        <h1>Featured Projects</h1>
        <p>Explore innovative projects from our talented developers</p>
        
        {/* 👇 Admin-only Add Project Button */}
        {isAdmin && (
          <button 
            className="add-project-btn admin-btn" 
            onClick={() => setShowAddModal(true)}
          >
            <span className="btn-icon">🚀</span>
            <span>Add Project</span>
          </button>
        )}
      </div>

      <div className="projects-container">

        {/* Check if projects are loading */}
        {!projects || projects.length === 0 ? (
          <div className="no-projects-message">
            <p>No projects available yet.</p>
            {isAdmin && <p>Click "Add Project" to create the first project!</p>}
            {/* Admin debug button */}
            {isAdmin && (
              <button 
                onClick={fetchProjects}
                style={{
                  background: 'rgba(255,255,255,0.2)',
                  border: '1px solid rgba(255,255,255,0.3)',
                  color: 'white',
                  padding: '10px 20px',
                  borderRadius: '10px',
                  marginTop: '10px',
                  cursor: 'pointer'
                }}
              >
                🔄 Refresh Projects
              </button>
            )}
          </div>
        ) : (
          /* Display projects - using the fetched projects array */
          projects.map((project, index) => (
            <div key={project._id || project.id} className="project-card">
              <div className="project-header">
                <h3 className="project-title">{project.title}</h3>
                <div className="project-links">
                  {project.gitLink && project.gitLink !== '#' && (
                    <a href={project.gitLink} target="_blank" rel="noopener noreferrer" className="link-icon git-link">
                      <svg viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                      </svg>
                    </a>
                  )}
                  {project.gmailLink && project.gmailLink !== '#' && (
                    <a href={project.gmailLink} className="link-icon gmail-link">
                      <svg viewBox="0 0 24 24" fill="currentColor">
                        <path d="M24 5.457v13.909c0 .904-.732 1.636-1.636 1.636h-3.819V11.73L12 16.64l-6.545-4.91v9.273H1.636A1.636 1.636 0 0 1 0 19.366V5.457c0-.904.732-1.636 1.636-1.636h.98L12 10.024l9.384-6.203h.98c.904 0 1.636.732 1.636 1.636z"/>
                      </svg>
                    </a>
                  )}
                  
                  {/* 👇 Admin-only Delete Button */}
                  {isAdmin && (
                    <button 
                      className="delete-project-btn"
                      onClick={(e) => {
                        e.preventDefault();
                        handleDeleteProject(project._id || project.id, project.title);
                      }}
                      style={{
                        background: 'rgba(255, 69, 58, 0.8)',
                        border: 'none',
                        borderRadius: '8px',
                        color: 'white',
                        padding: '8px 12px',
                        cursor: 'pointer',
                        fontSize: '14px',
                        marginLeft: '10px',
                        transition: 'all 0.3s ease',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '5px'
                      }}
                      onMouseOver={(e) => {
                        e.target.style.background = 'rgba(255, 69, 58, 1)';
                        e.target.style.transform = 'scale(1.05)';
                      }}
                      onMouseOut={(e) => {
                        e.target.style.background = 'rgba(255, 69, 58, 0.8)';
                        e.target.style.transform = 'scale(1)';
                      }}
                    >
                      <span>🗑️</span>
                      <span>Delete</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="project-developer">
                <span>By {project.developer}</span>
              </div>

              <div className="project-tech-stack">
                {project.techStack && project.techStack.map((tech, techIndex) => (
                  <span key={techIndex} className="tech-tag">{tech}</span>
                ))}
              </div>

              <p className="project-description">{project.description}</p>
              
              {project.featured && (
                <div className="featured-badge">⭐ Featured</div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Add Project Form - New Modern Design with Unique Classes */}
      {showAddModal && (
        <div className="proj-modal-overlay" onClick={(e) => {
          if (e.target.classList.contains("proj-modal-overlay")) closeAddModal();
        }}>
          <div className="proj-modal-content">
            <div className="proj-modal-header">
              <div className="proj-header-content">
                <div className="proj-icon-wrapper">
                  <div className="proj-header-icon">🚀</div>
                  <div className="proj-icon-ring"></div>
                </div>
                <div className="proj-title-section">
                  <h2 className="proj-modal-title">Create New Project</h2>
                  <p className="proj-modal-subtitle">Share your amazing work with the community</p>
                </div>
              </div>
              <button className="proj-close-btn" onClick={closeAddModal}>
                <span>✕</span>
              </button>
            </div>
            
            <form onSubmit={handleSubmitProject} className="proj-form">
              <div className="proj-form-content">
                <div className="proj-form-row">
                  <div className="proj-form-section proj-section-main">
                    <div className="proj-section-header">
                      <div className="proj-section-icon">📝</div>
                      <label className="proj-form-label">Project Title *</label>
                    </div>
                    <div className="proj-input-wrapper">
                      <input
                        type="text"
                        name="title"
                        className="proj-input"
                        placeholder="Enter an amazing project title..."
                        value={projectForm.title}
                        onChange={handleInputChange}
                        required
                      />
                      <div className="proj-input-ring"></div>
                    </div>
                  </div>

                  <div className="proj-form-section proj-section-side">
                    <div className="proj-section-header">
                      <div className="proj-section-icon">👨‍💻</div>
                      <label className="proj-form-label">Developer *</label>
                    </div>
                    <div className="proj-input-wrapper">
                      <input
                        type="text"
                        name="developer"
                        className="proj-input"
                        placeholder="Your name"
                        value={projectForm.developer}
                        onChange={handleInputChange}
                        required
                      />
                      <div className="proj-input-ring"></div>
                    </div>
                  </div>
                </div>

                <div className="proj-form-section proj-section-full">
                  <div className="proj-section-header">
                    <div className="proj-section-icon">💭</div>
                    <label className="proj-form-label">Description *</label>
                  </div>
                  <div className="proj-input-wrapper">
                    <textarea
                      name="description"
                      className="proj-input proj-textarea"
                      placeholder="Tell us about this project... What does it do? What's special about it?"
                      rows="4"
                      value={projectForm.description}
                      onChange={handleInputChange}
                      required
                    />
                    <div className="proj-input-ring"></div>
                  </div>
                </div>

                <div className="proj-form-section proj-section-full">
                  <div className="proj-section-header">
                    <div className="proj-section-icon">🛠️</div>
                    <label className="proj-form-label">Tech Stack</label>
                  </div>
                  <div className="proj-input-wrapper">
                    <input
                      type="text"
                      name="techStack"
                      className="proj-input"
                      placeholder="React, Node.js, MongoDB, Docker"
                      value={projectForm.techStack}
                      onChange={handleInputChange}
                    />
                    <div className="proj-input-ring"></div>
                  </div>
                  <p className="proj-input-help">
                    <span className="proj-help-icon">💡</span>
                    Add comma-separated technologies used in this project
                  </p>
                </div>

                <div className="proj-form-row">
                  <div className="proj-form-section proj-section-main">
                    <div className="proj-section-header">
                      <div className="proj-section-icon">🔗</div>
                      <label className="proj-form-label">GitHub Link</label>
                    </div>
                    <div className="proj-input-wrapper">
                      <input
                        type="url"
                        name="gitLink"
                        className="proj-input"
                        placeholder="https://github.com/username/repository"
                        value={projectForm.gitLink}
                        onChange={handleInputChange}
                      />
                      <div className="proj-input-ring"></div>
                    </div>
                  </div>

                  <div className="proj-form-section proj-section-side">
                    <div className="proj-section-header">
                      <div className="proj-section-icon">📧</div>
                      <label className="proj-form-label">Contact Email</label>
                    </div>
                    <div className="proj-input-wrapper">
                      <input
                        type="email"
                        name="gmailLink"
                        className="proj-input"
                        placeholder="developer@example.com"
                        value={projectForm.gmailLink}
                        onChange={handleInputChange}
                      />
                      <div className="proj-input-ring"></div>
                    </div>
                  </div>
                </div>

                <div className="proj-form-section proj-section-full">
                  <div className="proj-featured-section">
                    <label className="proj-checkbox-label">
                      <div className="proj-checkbox-wrapper">
                        <input
                          type="checkbox"
                          name="featured"
                          checked={projectForm.featured}
                          onChange={handleInputChange}
                        />
                        <div className="proj-checkbox-custom">
                          <div className="proj-checkbox-checkmark">✓</div>
                        </div>
                      </div>
                      <div className="proj-checkbox-content">
                        <span className="proj-checkbox-title">Mark as Featured Project</span>
                        <span className="proj-checkbox-description">Featured projects appear at the top with special styling</span>
                      </div>
                    </label>
                  </div>
                </div>
              </div>

              <div className="proj-form-actions">
                <button
                  type="button"
                  className="proj-btn secondary"
                  onClick={closeAddModal}
                  disabled={submitting}
                >
                  <span className="proj-btn-icon">↩</span>
                  <span className="proj-btn-text">Cancel</span>
                </button>
                <button
                  type="submit"
                  className="proj-btn primary"
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <div className="proj-spinner"></div>
                      <span className="proj-btn-text">Creating...</span>
                    </>
                  ) : (
                    <>
                      <span className="proj-btn-icon">🚀</span>
                      <span className="proj-btn-text">Create Project</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Custom Popup Component */}
      {showPopup && (
        <div
          className="popup-overlay"
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            animation: 'fadeIn 0.3s ease-in-out'
          }}
          onClick={() => setShowPopup(false)}
        >
          <div
            className="popup-content"
            style={{
              backgroundColor: 'white',
              borderRadius: '15px',
              padding: '30px',
              maxWidth: '400px',
              textAlign: 'center',
              boxShadow: '0 10px 30px rgba(0,0,0,0.3)',
              animation: 'slideIn 0.3s ease-in-out',
              border: popupType === 'success' ? '3px solid #4CAF50' :
                      popupType === 'error' ? '3px solid #f44336' : '3px solid #2196F3'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="popup-icon"
              style={{
                fontSize: '48px',
                marginBottom: '15px',
                color: popupType === 'success' ? '#4CAF50' :
                       popupType === 'error' ? '#f44336' : '#2196F3'
              }}
            >
              {popupType === 'success' ? '✅' :
               popupType === 'error' ? '❌' : 'ℹ️'}
            </div>
            <div
              className="popup-message"
              style={{
                fontSize: '16px',
                fontWeight: '500',
                color: '#333',
                marginBottom: '20px',
                lineHeight: '1.4'
              }}
            >
              {popupMessage}
            </div>
            <button
              onClick={() => setShowPopup(false)}
              style={{
                backgroundColor: popupType === 'success' ? '#4CAF50' :
                               popupType === 'error' ? '#f44336' : '#2196F3',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                padding: '10px 25px',
                fontSize: '14px',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'all 0.3s ease'
              }}
              onMouseOver={(e) => {
                e.target.style.transform = 'scale(1.05)';
                e.target.style.boxShadow = '0 5px 15px rgba(0,0,0,0.2)';
              }}
              onMouseOut={(e) => {
                e.target.style.transform = 'scale(1)';
                e.target.style.boxShadow = 'none';
              }}
            >
              OK
            </button>
          </div>

          <style jsx>{`
            @keyframes fadeIn {
              from { opacity: 0; }
              to { opacity: 1; }
            }
            @keyframes slideIn {
              from {
                opacity: 0;
                transform: translateY(-30px) scale(0.9);
              }
              to {
                opacity: 1;
                transform: translateY(0) scale(1);
              }
            }
          `}</style>
        </div>
      )}
    </div>
  );
};

export default Projects;