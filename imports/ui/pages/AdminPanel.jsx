import React, { useState, useEffect } from 'react';
import { Meteor } from 'meteor/meteor';
import { useTracker } from 'meteor/react-meteor-data';
import { MembersCollection } from '/imports/api/members/collection';
import { Blogs } from '/imports/api/blogs/collection';
import { Resources } from '/imports/api/resources/collection';
import '../styles/pages/admin.css';

export default function AdminPanel({ closeModal }) {
  // Role-based access control
  const currentUser = useTracker(() => Meteor.user());
  const isAdmin = currentUser && currentUser.profile?.role === 'admin';
  const isAuthenticated = !!Meteor.userId();

  // Redirect if not authenticated or not admin
  useEffect(() => {
    if (isAuthenticated && !isAdmin) {
      showPopupMessage('Access denied. Admin privileges required.', 'error');
      setTimeout(() => {
        closeModal();
      }, 2000);
    }
  }, [isAuthenticated, isAdmin]);

  // Don't render if user doesn't have access
  if (!isAuthenticated) {
    return (
      <div className="admin-access-denied">
        <div className="access-denied-content">
          <div className="access-denied-icon">🔒</div>
          <h2>Access Denied</h2>
          <p>You must be logged in to access the admin panel.</p>
          <button onClick={closeModal} className="btn-enhanced btn-primary-enhanced">
            Return to App
          </button>
        </div>
      </div>
    );
  }

  if (isAuthenticated && !isAdmin) {
    return (
      <div className="admin-access-denied">
        <div className="access-denied-content">
          <div className="access-denied-icon">🚫</div>
          <h2>Admin Privileges Required</h2>
          <p>You need administrator privileges to access this panel.</p>
          <button onClick={closeModal} className="btn-enhanced btn-primary-enhanced">
            Return to App
          </button>
        </div>
      </div>
    );
  }

  const [activeTab, setActiveTab] = useState('dashboard');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedMember, setSelectedMember] = useState(null);
  const [showMemberPopup, setShowMemberPopup] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  // Popup notification state
  const [showPopup, setShowPopup] = useState(false);
  const [popupMessage, setPopupMessage] = useState('');
  const [popupType, setPopupType] = useState('info'); // 'success', 'error', 'info'
  
  // Confirmation dialog state
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [confirmConfig, setConfirmConfig] = useState({
    title: '',
    message: '',
    confirmText: 'Confirm',
    cancelText: 'Cancel',
    type: 'warning', // 'danger', 'warning', 'info'
    onConfirm: () => {}
  });

  // Resource management state
  const [showResourceForm, setShowResourceForm] = useState(false);
  const [resourceForm, setResourceForm] = useState({
    title: '',
    description: '',
    category: 'general',
    tags: '',
    visibility: 'public',
    link: '',
    file: null
  });
  const [resourceFormType, setResourceFormType] = useState('link'); // 'link' or 'upload'
  const [uploadingResource, setUploadingResource] = useState(false);

  // Subscribe to admin publications for real-time data
  const adminMembersSubscription = useTracker(() => {
    if (activeTab === 'members') {
      return Meteor.subscribe('members.admin');
    }
    return null;
  }, [activeTab]);

  const blogsSubscription = useTracker(() => {
    if (activeTab === 'blogs') {
      return Meteor.subscribe('blogs.all');
    }
    return null;
  }, [activeTab]);

  const resourcesSubscription = useTracker(() => {
    if (activeTab === 'resources') {
      return Meteor.subscribe('resources.all');
    }
    return null;
  }, [activeTab]);

  // Data collections using publications
  const allMembers = useTracker(() => {
    if (!adminMembersSubscription?.ready()) return [];
    return MembersCollection.find({}, { sort: { createdAt: -1 } }).fetch();
  }, [adminMembersSubscription]);

  const allBlogs = useTracker(() => {
    if (!blogsSubscription?.ready()) return [];
    return Blogs.find({}, { sort: { createdAt: -1 } }).fetch();
  }, [blogsSubscription]);

  const allResources = useTracker(() => {
    if (!resourcesSubscription?.ready()) return [];
    return Resources.find({}, { sort: { createdAt: -1 } }).fetch();
  }, [resourcesSubscription]);

  // Simple statistics calculation
  const [stats, setStats] = useState({
    members: 0,
    events: 0,
    blogs: 0,
    resources: 0
  });

  useEffect(() => {
    setStats({
      members: allMembers.length,
      events: 0, // Will be updated when events collection is ready
      blogs: allBlogs.length,
      resources: allResources.length
    });
  }, [allMembers, allBlogs, allResources]);

  // Filter functions
  const filteredMembers = allMembers.filter(member => {
    if (!searchTerm) return true;
    const search = searchTerm.toLowerCase();
    return (
      member.name?.toLowerCase().includes(search) ||
      member.email?.toLowerCase().includes(search) ||
      member.collegeName?.toLowerCase().includes(search)
    );
  });

  const filteredBlogs = allBlogs.filter(blog => {
    if (!searchTerm) return true;
    const search = searchTerm.toLowerCase();
    return (
      blog.title?.toLowerCase().includes(search) ||
      blog.content?.toLowerCase().includes(search)
    );
  });

  // Popup notification functions
  const showPopupMessage = (message, type = 'info') => {
    setPopupMessage(message);
    setPopupType(type);
    setShowPopup(true);
    // Auto close popup after 4 seconds
    setTimeout(() => {
      setShowPopup(false);
    }, 4000);
  };

  const showConfirm = (config) => {
    setConfirmConfig(config);
    setShowConfirmDialog(true);
  };

  const hidePopupMessage = () => setShowPopup(false);
  const hideConfirmDialog = () => setShowConfirmDialog(false);

  // Resource management functions
  const handleResourceInputChange = (e) => {
    const { name, value } = e.target;
    setResourceForm(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file size (max 50MB)
      if (file.size > 50 * 1024 * 1024) {
        showPopupMessage('File size must be less than 50MB', 'error');
        return;
      }
      
      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'application/pdf',
                           'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                           'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                           'text/plain', 'application/zip', 'application/x-zip-compressed'];
      
      if (!allowedTypes.includes(file.type)) {
        showPopupMessage('Invalid file type. Please select a valid file.', 'error');
        return;
      }
      
      setResourceForm(prev => ({ ...prev, file }));
    }
  };

  const handleResourceSubmit = async (e) => {
    e.preventDefault();
    setUploadingResource(true);

    try {
      let resourceData = {
        title: resourceForm.title,
        description: resourceForm.description,
        category: resourceForm.category,
        tags: resourceForm.tags.split(',').map(tag => tag.trim()).filter(tag => tag),
        visibility: resourceForm.visibility
      };

      if (resourceFormType === 'link') {
        if (!resourceForm.link.trim()) {
          showPopupMessage('Please provide a valid link', 'error');
          return;
        }
        
        resourceData.link = resourceForm.link.trim();
        const resourceId = await new Promise((resolve, reject) => {
          Meteor.call('resources.create', resourceData, (error, result) => {
            if (error) reject(error);
            else resolve(result);
          });
        });
        
        showPopupMessage('Resource created successfully!', 'success');
      } else if (resourceFormType === 'upload') {
        if (!resourceForm.file) {
          showPopupMessage('Please select a file to upload', 'error');
          return;
        }

        // Convert file to base64 for upload
        const reader = new FileReader();
        reader.readAsDataURL(resourceForm.file);
        
        reader.onload = async () => {
          try {
            resourceData.fileFile = reader.result;
            resourceData.fileName = resourceForm.file.name;
            
            const resourceId = await new Promise((resolve, reject) => {
              Meteor.call('resources.upload', resourceData, (error, result) => {
                if (error) reject(error);
                else resolve(result);
              });
            });
            
            showPopupMessage('File uploaded successfully!', 'success');
          } catch (error) {
            showPopupMessage('Upload failed: ' + error.message, 'error');
          } finally {
            setUploadingResource(false);
            resetResourceForm();
            setShowResourceForm(false);
          }
        };

        reader.onerror = () => {
          showPopupMessage('Error reading file', 'error');
          setUploadingResource(false);
        };
        
        return; // Don't execute the final setUploadingResource(false) here
      }

      showPopupMessage('Resource created successfully!', 'success');
      resetResourceForm();
      setShowResourceForm(false);
    } catch (error) {
      showPopupMessage('Error creating resource: ' + error.message, 'error');
    } finally {
      setUploadingResource(false);
    }
  };

  const resetResourceForm = () => {
    setResourceForm({
      title: '',
      description: '',
      category: 'general',
      tags: '',
      visibility: 'public',
      link: '',
      file: null
    });
  };

  const handleDeleteResource = async (resourceId, resourceTitle) => {
    showConfirm({
      title: 'Delete Resource',
      message: `Are you sure you want to delete "${resourceTitle}"? This action cannot be undone.`,
      confirmText: 'Delete',
      cancelText: 'Cancel',
      type: 'danger',
      onConfirm: async () => {
        try {
          await new Promise((resolve, reject) => {
            Meteor.call('resources.remove', resourceId, (error) => {
              if (error) reject(error);
              else resolve();
            });
          });
          showPopupMessage('Resource deleted successfully', 'success');
        } catch (error) {
          showPopupMessage('Error deleting resource: ' + error.message, 'error');
        }
      }
    });
  };

  const handleApproveResource = async (resourceId) => {
    try {
      await new Promise((resolve, reject) => {
        Meteor.call('resources.approve', resourceId, (error) => {
          if (error) reject(error);
          else resolve();
        });
      });
      showPopupMessage('Resource approved successfully', 'success');
    } catch (error) {
      showPopupMessage('Error approving resource: ' + error.message, 'error');
    }
  };

  // Filter resources
  const filteredResources = allResources.filter(resource => {
    if (filterStatus === 'pending' && resource.approved) return false;
    if (filterStatus === 'approved' && !resource.approved) return false;
    
    if (searchTerm) {
      const search = searchTerm.toLowerCase();
      return (
        resource.title?.toLowerCase().includes(search) ||
        resource.description?.toLowerCase().includes(search) ||
        resource.uploaderName?.toLowerCase().includes(search) ||
        resource.category?.toLowerCase().includes(search)
      );
    }
    
    return true;
  });

  // Simple form handlers
  const handleBlogSubmit = (e) => {
    e.preventDefault();
    // Basic blog creation logic here
    setIsLoading(false);
  };

  const handleMemberAction = async (memberId, action) => {
    setIsLoading(true);
    
    try {
      switch (action) {
        case 'disable':
          await new Promise((resolve, reject) => {
            Meteor.call('members.disable', memberId, (error) => {
              if (error) reject(error);
              else resolve();
            });
          });
          showPopupMessage('Member disabled successfully', 'success');
          break;
        case 'enable':
          await new Promise((resolve, reject) => {
            Meteor.call('members.enable', memberId, (error) => {
              if (error) reject(error);
              else resolve();
            });
          });
          showPopupMessage('Member enabled successfully', 'success');
          break;
        case 'remove':
          showConfirm({
            title: 'Remove Member',
            message: 'Are you sure you want to remove this member? This action cannot be undone.',
            confirmText: 'Remove',
            cancelText: 'Cancel',
            type: 'danger',
            onConfirm: async () => {
              try {
                await new Promise((resolve, reject) => {
                  Meteor.call('members.remove', memberId, (error) => {
                    if (error) reject(error);
                    else resolve();
                  });
                });
                showPopupMessage('Member removed successfully', 'success');
              } catch (error) {
                showPopupMessage('Error: ' + error.message, 'error');
              }
            }
          });
          break;
        case 'makeAdmin':
          showConfirm({
            title: 'Promote to Admin',
            message: 'Are you sure you want to make this member an admin? This will grant them full access.',
            confirmText: 'Promote',
            cancelText: 'Cancel',
            type: 'warning',
            onConfirm: async () => {
              try {
                await new Promise((resolve, reject) => {
                  Meteor.call('members.makeAdmin', memberId, (error) => {
                    if (error) reject(error);
                    else resolve();
                  });
                });
                showPopupMessage('Member promoted to admin successfully', 'success');
              } catch (error) {
                showPopupMessage('Error: ' + error.message, 'error');
              }
            }
          });
          break;
        default:
          break;
      }
    } catch (error) {
      showPopupMessage('Error: ' + error.message, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleMemberClick = (member) => {
    setSelectedMember(member);
    setShowMemberPopup(true);
  };

  const handleLogout = () => {
    showConfirm({
      title: 'Logout Confirmation',
      message: 'Are you sure you want to logout from the admin panel?',
      confirmText: 'Logout',
      cancelText: 'Cancel',
      type: 'info',
      onConfirm: () => {
        Meteor.logout((error) => {
          if (error) {
            showPopupMessage('Error during logout: ' + error.reason, 'error');
          } else {
            closeModal();
            window.location.reload();
          }
        });
      }
    });
  };

  const closeMemberPopup = () => {
    setShowMemberPopup(false);
    setSelectedMember(null);
  };

  // Navigation items
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: '📊', color: '#1e40af' },
    { id: 'members', label: 'Members', icon: '👥', color: '#059669' },
    { id: 'blogs', label: 'Blogs', icon: '📝', color: '#7c3aed' },
    { id: 'events', label: 'Events', icon: '📅', color: '#d97706' },
    { id: 'resources', label: 'Resources', icon: '📁', color: '#dc2626' }
  ];

  const getActiveTabIcon = () => {
    return navItems.find(item => item.id === activeTab)?.icon || '📊';
  };

  const getActiveTabColor = () => {
    return navItems.find(item => item.id === activeTab)?.color || '#1e40af';
  };

  return (
    <div className="admin-panel-enhanced">
      <div className="admin-layout-enhanced">
        {/* Enhanced Sidebar */}
        <aside className="admin-sidebar-enhanced">
          <div className="sidebar-header-enhanced">
            <div className="admin-logo-enhanced">
              <div className="logo-icon-enhanced">⚡</div>
              <div className="logo-text-enhanced">
                <h1>Admin Panel</h1>
                <p className="subtitle-enhanced">Management Dashboard</p>
              </div>
            </div>
          </div>
          <nav className="nav-menu-enhanced">
            {navItems.map(item => (
              <button
                key={item.id}
                className={`nav-item-enhanced ${activeTab === item.id ? 'active' : ''}`}
                onClick={() => setActiveTab(item.id)}
                style={{
                  '--accent-color': activeTab === item.id ? item.color : 'transparent'
                }}
              >
                <span className="nav-icon-enhanced" style={{ color: item.color }}>
                  {item.icon}
                </span>
                <span className="nav-label-enhanced">{item.label}</span>
                {activeTab === item.id && (
                  <div className="active-indicator" style={{ background: item.color }}></div>
                )}
              </button>
            ))}
          </nav>
        </aside>

        {/* Enhanced Main Content */}
        <main className="admin-main-enhanced">
          {/* Enhanced Header */}
          <header className="admin-header-enhanced">
            <div className="admin-title-enhanced">
              <div className="title-icon-enhanced" style={{ background: `linear-gradient(135deg, ${getActiveTabColor()}, ${getActiveTabColor()}88)` }}>
                {getActiveTabIcon()}
              </div>
              <div className="title-content-enhanced">
                <h1 className="admin-title-text-enhanced">
                  {navItems.find(item => item.id === activeTab)?.label || 'Dashboard'}
                </h1>
                <p className="admin-subtitle-enhanced">
                  {activeTab === 'dashboard' && 'Comprehensive overview of your community platform'}
                  {activeTab === 'members' && 'Manage and monitor all community members'}
                  {activeTab === 'blogs' && 'Create, edit, and publish blog content'}
                  {activeTab === 'events' && 'Organize and manage community events'}
                  {activeTab === 'resources' && 'Manage shared resources and files'}
                </p>
              </div>
            </div>
            <div className="admin-actions-enhanced">
              <button onClick={handleLogout} className="btn-enhanced btn-danger-enhanced">
                <span className="btn-icon">🚪</span>
                Logout
              </button>
              <button onClick={closeModal} className="btn-enhanced btn-secondary-enhanced">
                <span className="btn-icon">✕</span>
                Close Panel
              </button>
            </div>
          </header>

          {/* Enhanced Content Area */}
          <div className="admin-content-enhanced">
            {/* Enhanced Dashboard Tab */}
            {activeTab === 'dashboard' && (
              <div className="dashboard-section-enhanced">
                {/* Statistics Cards */}
                <div className="stats-section-enhanced">
                  <div className="section-header-enhanced">
                    <h2>📊 Platform Statistics</h2>
                    <p>Real-time overview of your community metrics</p>
                  </div>
                  <div className="dashboard-stats-enhanced">
                    <div className="stat-card-enhanced members-card">
                      <div className="stat-icon-wrapper" style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}>
                        <span className="stat-icon">👥</span>
                      </div>
                      <div className="stat-content-enhanced">
                        <h3 className="stat-value-enhanced">{stats.members}</h3>
                        <p className="stat-label-enhanced">Total Members</p>
                        <div className="stat-trend-enhanced positive">
                          <span className="trend-icon">↗</span>
                          <span className="trend-text">Active community growth</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="stat-card-enhanced events-card">
                      <div className="stat-icon-wrapper" style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)' }}>
                        <span className="stat-icon">📅</span>
                      </div>
                      <div className="stat-content-enhanced">
                        <h3 className="stat-value-enhanced">{stats.events}</h3>
                        <p className="stat-label-enhanced">Active Events</p>
                        <div className="stat-trend-enhanced positive">
                          <span className="trend-icon">↗</span>
                          <span className="trend-text">Upcoming events planned</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="stat-card-enhanced blogs-card">
                      <div className="stat-icon-wrapper" style={{ background: 'linear-gradient(135deg, #8b5cf6, #7c3aed)' }}>
                        <span className="stat-icon">📝</span>
                      </div>
                      <div className="stat-content-enhanced">
                        <h3 className="stat-value-enhanced">{stats.blogs}</h3>
                        <p className="stat-label-enhanced">Published Blogs</p>
                        <div className="stat-trend-enhanced positive">
                          <span className="trend-icon">↗</span>
                          <span className="trend-text">Recent content published</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="stat-card-enhanced resources-card">
                      <div className="stat-icon-wrapper" style={{ background: 'linear-gradient(135deg, #ef4444, #dc2626)' }}>
                        <span className="stat-icon">📁</span>
                      </div>
                      <div className="stat-content-enhanced">
                        <h3 className="stat-value-enhanced">{stats.resources}</h3>
                        <p className="stat-label-enhanced">Shared Resources</p>
                        <div className="stat-trend-enhanced positive">
                          <span className="trend-icon">↗</span>
                          <span className="trend-text">Files available for download</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="quick-actions-section-enhanced">
                  <div className="section-header-enhanced">
                    <h2>⚡ Quick Actions</h2>
                    <p>Common administrative tasks and shortcuts</p>
                  </div>
                  <div className="quick-actions-grid-enhanced">
                    <button 
                      className="action-card-enhanced event-action"
                      onClick={() => setActiveTab('events')}
                    >
                      <div className="action-icon-wrapper">
                        <span className="action-icon">📅</span>
                      </div>
                      <div className="action-content">
                        <h3>Create Event</h3>
                        <p>Organize and promote community events</p>
                      </div>
                      <div className="action-arrow">→</div>
                    </button>
                    
                    <button
                      className="action-card-enhanced blog-action"
                      onClick={() => setActiveTab('blogs')}
                    >
                      <div className="action-icon-wrapper">
                        <span className="action-icon">📝</span>
                      </div>
                      <div className="action-content">
                        <h3>Write Blog Post</h3>
                        <p>Create and publish new content</p>
                      </div>
                      <div className="action-arrow">→</div>
                    </button>
                    
                    <button
                      className="action-card-enhanced resource-action"
                      onClick={() => setActiveTab('resources')}
                    >
                      <div className="action-icon-wrapper">
                        <span className="action-icon">📁</span>
                      </div>
                      <div className="action-content">
                        <h3>Upload Resource</h3>
                        <p>Share documents and files</p>
                      </div>
                      <div className="action-arrow">→</div>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Enhanced Members Tab */}
            {activeTab === 'members' && (
              <div className="content-section-enhanced">
                <div className="section-header-enhanced">
                  <h2>👥 Member Management</h2>
                  <p>Monitor and manage your community members</p>
                </div>
                
                <div className="controls-bar-enhanced">
                  <div className="search-box-enhanced">
                    <span className="search-icon">🔍</span>
                    <input
                      type="text"
                      placeholder="Search members by name, email, or college..."
                      className="search-input-enhanced"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="filter-select-enhanced"
                  >
                    <option value="all">All Members</option>
                    <option value="active">Active Members</option>
                    <option value="inactive">Inactive Members</option>
                  </select>
                </div>
                
                {/* Loading state */}
                {!adminMembersSubscription?.ready() && (
                  <div className="loading-state-enhanced">
                    <div className="loading-spinner"></div>
                    <p>Loading members...</p>
                  </div>
                )}

                {/* Members grid */}
                {adminMembersSubscription?.ready() && (
                  <div className="member-grid-enhanced">
                    {filteredMembers.length === 0 ? (
                      <div className="empty-state-enhanced">
                        <div className="empty-icon">👥</div>
                        <h3>No members found</h3>
                        <p>No members match your current search criteria.</p>
                      </div>
                    ) : (
                      filteredMembers.map(member => (
                        <div key={member._id} className="member-card-enhanced">
                          <div className="member-header-enhanced">
                            <div className="member-avatar-enhanced">
                              <img
                                src={member.avatar || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=60&h=60&fit=crop&crop=face'}
                                alt="Avatar"
                              />
                              <div className={`status-indicator-enhanced ${!member.disabled ? 'active' : 'inactive'}`}></div>
                            </div>
                            <div className="member-info-enhanced">
                              <h3
                                className="member-name-enhanced"
                                onClick={() => handleMemberClick(member)}
                              >
                                {member.name || 'Unknown Member'}
                              </h3>
                              <p className="member-email-enhanced">{member.email || 'No email provided'}</p>
                              <p className="member-college-enhanced">
                                {member.collegeName || 'No college'} • {member.year || 'No year'}
                              </p>
                              <div className="member-badges-enhanced">
                                <span className={`badge-enhanced ${!member.disabled ? 'badge-success' : 'badge-danger'}`}>
                                  {!member.disabled ? '✅' : '❌'} {!member.disabled ? 'Active' : 'Inactive'}
                                </span>
                              </div>
                            </div>
                          </div>
                          <div className="member-actions-enhanced">
                            <button
                              onClick={() => handleMemberAction(member._id, !member.disabled ? 'disable' : 'enable')}
                              className={`btn-enhanced ${!member.disabled ? 'btn-warning-enhanced' : 'btn-success-enhanced'}`}
                              disabled={isLoading}
                            >
                              {!member.disabled ? '⏸️' : '▶️'} {!member.disabled ? 'Disable' : 'Enable'}
                            </button>
                            <button
                              onClick={() => handleMemberAction(member._id, 'makeAdmin')}
                              className="btn-enhanced btn-primary-enhanced"
                              disabled={isLoading}
                            >
                              👑 Make Admin
                            </button>
                            <button
                              onClick={() => handleMemberAction(member._id, 'remove')}
                              className="btn-enhanced btn-danger-enhanced"
                              disabled={isLoading}
                            >
                              🗑️ Remove
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Enhanced Blogs Tab */}
            {activeTab === 'blogs' && (
              <div className="content-section-enhanced">
                <div className="section-header-enhanced">
                  <h2>📝 Blog Management</h2>
                  <p>Create, edit, and manage your blog content</p>
                </div>
                
                <div className="controls-bar-enhanced">
                  <div className="search-box-enhanced">
                    <span className="search-icon">🔍</span>
                    <input
                      type="text"
                      placeholder="Search blogs by title or content..."
                      className="search-input-enhanced"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="filter-select-enhanced"
                  >
                    <option value="all">All Posts</option>
                    <option value="draft">Draft Posts</option>
                    <option value="published">Published Posts</option>
                  </select>
                </div>
                
                <div className="table-container-enhanced">
                  <table className="table-enhanced">
                    <thead>
                      <tr>
                        <th>📄 Title & Content</th>
                        <th>👤 Author</th>
                        <th>📊 Status</th>
                        <th>📅 Created</th>
                        <th>⚡ Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredBlogs.map(blog => (
                        <tr key={blog._id} className="table-row-enhanced">
                          <td>
                            <div className="blog-title-cell">
                              <strong>{blog.title || 'Untitled Post'}</strong>
                              <p className="blog-excerpt">
                                {blog.excerpt || (blog.content ? blog.content.substring(0, 120) + '...' : 'No content available')}
                              </p>
                            </div>
                          </td>
                          <td>
                            <div className="author-cell">
                              <div className="author-avatar">
                                {blog.authorName ? blog.authorName.charAt(0).toUpperCase() : 'U'}
                              </div>
                              <span>{blog.authorName || 'Unknown Author'}</span>
                            </div>
                          </td>
                          <td>
                            <span className={`status-badge-enhanced status-${blog.status || 'draft'}`}>
                              {blog.status === 'published' ? '✅' : '📝'} {blog.status || 'draft'}
                            </span>
                          </td>
                          <td>
                            <span className="date-cell">
                              {blog.createdAt ? new Date(blog.createdAt).toLocaleDateString('en-US', {
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric'
                              }) : 'Unknown'}
                            </span>
                          </td>
                          <td>
                            <div className="action-buttons-enhanced">
                              <button className="btn-enhanced btn-primary-enhanced btn-small">
                                ✏️ Edit
                              </button>
                              <button className="btn-enhanced btn-danger-enhanced btn-small">
                                🗑️ Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="form-section-enhanced">
                  <div className="form-header-enhanced">
                    <h3>✍️ Create New Blog Post</h3>
                    <p>Write and publish engaging content for your community</p>
                  </div>
                  <form onSubmit={handleBlogSubmit} className="form-enhanced">
                    <div className="form-grid-enhanced">
                      <div className="form-group-enhanced">
                        <label className="form-label-enhanced">📝 Title</label>
                        <input
                          type="text"
                          name="title"
                          className="form-input-enhanced"
                          placeholder="Enter an engaging blog post title..."
                          required
                        />
                      </div>
                      <div className="form-group-enhanced">
                        <label className="form-label-enhanced">📊 Status</label>
                        <select
                          name="status"
                          className="form-select-enhanced"
                        >
                          <option value="draft">📝 Draft</option>
                          <option value="published">✅ Published</option>
                        </select>
                      </div>
                      <div className="form-group-enhanced full-width">
                        <label className="form-label-enhanced">📄 Content</label>
                        <textarea
                          name="content"
                          className="form-textarea-enhanced"
                          rows="10"
                          placeholder="Write your blog post content here..."
                          required
                        />
                      </div>
                      <div className="form-group-enhanced full-width">
                        <label className="form-label-enhanced">🏷️ Tags</label>
                        <input
                          type="text"
                          name="tags"
                          className="form-input-enhanced"
                          placeholder="web development, javascript, react"
                        />
                      </div>
                    </div>
                    <button type="submit" className="btn-enhanced btn-primary-enhanced btn-large">
                      ✍️ Create Blog Post
                    </button>
                  </form>
                </div>
              </div>
            )}

            {/* Other Enhanced Tabs */}
            {activeTab === 'events' && (
              <div className="content-section-enhanced">
                <div className="section-header-enhanced">
                  <h2>📅 Event Management</h2>
                  <p>Organize and promote community events and activities</p>
                </div>
                <div className="placeholder-content-enhanced">
                  <div className="placeholder-icon">📅</div>
                  <h3>Event Management</h3>
                  <p>Create and manage exciting events for your community</p>
                  <button className="btn-enhanced btn-primary-enhanced">Coming Soon</button>
                </div>
              </div>
            )}

            {activeTab === 'resources' && (
              <div className="content-section-enhanced">
                <div className="section-header-enhanced">
                  <h2>📁 Resource Management</h2>
                  <p>Manage shared resources and files ({allResources.length} items)</p>
                </div>
                
                <div className="controls-bar-enhanced">
                  <div className="search-box-enhanced">
                    <span className="search-icon">🔍</span>
                    <input
                      type="text"
                      placeholder="Search resources by title, description, or category..."
                      className="search-input-enhanced"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="filter-select-enhanced"
                  >
                    <option value="all">All Resources</option>
                    <option value="pending">Pending Approval</option>
                    <option value="approved">Approved</option>
                  </select>
                  <button
                    onClick={() => {
                      setResourceFormType('link');
                      setShowResourceForm(true);
                    }}
                    className="btn-enhanced btn-primary-enhanced"
                  >
                    📎 Add Link
                  </button>
                  <button
                    onClick={() => {
                      setResourceFormType('upload');
                      setShowResourceForm(true);
                    }}
                    className="btn-enhanced btn-success-enhanced"
                  >
                    📤 Upload File
                  </button>
                </div>

                {/* Loading state */}
                {!resourcesSubscription?.ready() && (
                  <div className="loading-state-enhanced">
                    <div className="loading-spinner"></div>
                    <p>Loading resources...</p>
                  </div>
                )}

                {/* Resources grid */}
                {resourcesSubscription?.ready() && (
                  <div className="resource-grid-enhanced">
                    {filteredResources.length === 0 ? (
                      <div className="empty-state-enhanced">
                        <div className="empty-icon">📁</div>
                        <h3>No resources found</h3>
                        <p>No resources match your current search criteria.</p>
                      </div>
                    ) : (
                      <div className="resources-table-container-enhanced">
                        <table className="table-enhanced">
                          <thead>
                            <tr>
                              <th>📎 Title & Description</th>
                              <th>📂 Category</th>
                              <th>👤 Uploader</th>
                              <th>📊 Status</th>
                              <th>📅 Created</th>
                              <th>📈 Downloads</th>
                              <th>⚡ Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {filteredResources.map(resource => (
                              <tr key={resource._id} className="table-row-enhanced">
                                <td>
                                  <div className="resource-title-cell">
                                    <strong>{resource.title || 'Untitled Resource'}</strong>
                                    <p className="resource-excerpt">
                                      {resource.description || 'No description available'}
                                    </p>
                                    <div className="resource-tags-enhanced">
                                      {resource.tags?.slice(0, 3).map((tag, index) => (
                                        <span key={index} className="tag-enhanced">{tag}</span>
                                      ))}
                                      {resource.tags?.length > 3 && (
                                        <span className="tag-more-enhanced">+{resource.tags.length - 3} more</span>
                                      )}
                                    </div>
                                  </div>
                                </td>
                                <td>
                                  <span className="category-badge-enhanced">{resource.category || 'general'}</span>
                                </td>
                                <td>
                                  <div className="author-cell">
                                    <div className="author-avatar">
                                      {resource.uploaderName ? resource.uploaderName.charAt(0).toUpperCase() : 'U'}
                                    </div>
                                    <span>{resource.uploaderName || 'Unknown'}</span>
                                  </div>
                                </td>
                                <td>
                                  <div className="resource-status-enhanced">
                                    {resource.approved ? (
                                      <span className="status-badge-enhanced status-approved">
                                        ✅ Approved
                                      </span>
                                    ) : (
                                      <span className="status-badge-enhanced status-pending">
                                        ⏳ Pending
                                      </span>
                                    )}
                                    <span className={`visibility-badge-enhanced visibility-${resource.visibility}`}>
                                      {resource.visibility}
                                    </span>
                                  </div>
                                </td>
                                <td>
                                  <span className="date-cell">
                                    {resource.createdAt ? new Date(resource.createdAt).toLocaleDateString('en-US', {
                                      year: 'numeric',
                                      month: 'short',
                                      day: 'numeric'
                                    }) : 'Unknown'}
                                  </span>
                                </td>
                                <td>
                                  <div className="downloads-cell">
                                    <span className="downloads-count">{resource.downloads || 0}</span>
                                    <span className="downloads-text">downloads</span>
                                  </div>
                                </td>
                                <td>
                                  <div className="action-buttons-enhanced">
                                    {!resource.approved && (
                                      <button
                                        onClick={() => handleApproveResource(resource._id)}
                                        className="btn-enhanced btn-success-enhanced btn-small"
                                      >
                                        ✅ Approve
                                      </button>
                                    )}
                                    <a
                                      href={resource.fileUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="btn-enhanced btn-primary-enhanced btn-small"
                                    >
                                      📥 View
                                    </a>
                                    <button
                                      onClick={() => handleDeleteResource(resource._id, resource.title)}
                                      className="btn-enhanced btn-danger-enhanced btn-small"
                                    >
                                      🗑️ Delete
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Enhanced Member Details Popup */}
      {showMemberPopup && selectedMember && (
        <div className="modal-overlay-enhanced" onClick={closeMemberPopup}>
          <div className="modal-content-enhanced" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header-enhanced">
              <h2>👤 Member Details</h2>
              <button className="modal-close-enhanced" onClick={closeMemberPopup}>✕</button>
            </div>
            <div className="modal-body-enhanced">
              <div className="member-details-content-enhanced">
                <div className="member-profile-section-enhanced">
                  <div className="profile-avatar-enhanced">
                    <img
                      src={selectedMember.avatar || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face'}
                      alt="Profile"
                    />
                  </div>
                  <h3>{selectedMember.name || 'Unknown Member'}</h3>
                  <p className="member-email-enhanced">{selectedMember.email || 'No email provided'}</p>
                  <div className="member-status-section-enhanced">
                    <span className={`status-badge-enhanced ${!selectedMember.disabled ? 'status-active' : 'status-inactive'}`}>
                      {!selectedMember.disabled ? '✅ Active Member' : '❌ Inactive Member'}
                    </span>
                  </div>
                </div>
                
                <div className="member-info-grid-enhanced">
                  <div className="info-item-enhanced">
                    <label>🎓 College</label>
                    <span>{selectedMember.collegeName || 'Not specified'}</span>
                  </div>
                  <div className="info-item-enhanced">
                    <label>📅 Year</label>
                    <span>{selectedMember.year || 'Not specified'}</span>
                  </div>
                  <div className="info-item-enhanced">
                    <label>📞 Contact</label>
                    <span>{selectedMember.contact || 'Not provided'}</span>
                  </div>
                  <div className="info-item-enhanced">
                    <label>📝 Registration Date</label>
                    <span>{selectedMember.createdAt ? new Date(selectedMember.createdAt).toLocaleDateString() : 'Unknown'}</span>
                  </div>
                </div>

                <div className="member-actions-section-enhanced">
                  <h4>⚡ Quick Actions</h4>
                  <div className="action-buttons-enhanced">
                    <button
                      onClick={() => handleMemberAction(selectedMember._id, !selectedMember.disabled ? 'disable' : 'enable')}
                      className={`btn-enhanced ${!selectedMember.disabled ? 'btn-warning-enhanced' : 'btn-success-enhanced'}`}
                      disabled={isLoading}
                    >
                      {!selectedMember.disabled ? '⏸️ Deactivate Member' : '▶️ Activate Member'}
                    </button>
                    <button
                      onClick={() => handleMemberAction(selectedMember._id, 'makeAdmin')}
                      className="btn-enhanced btn-primary-enhanced"
                      disabled={isLoading}
                    >
                      👑 Make Admin
                    </button>
                    <button
                      onClick={() => {
                        showConfirm({
                          title: 'Remove Member',
                          message: 'Are you sure you want to remove this member? This action cannot be undone.',
                          confirmText: 'Remove',
                          cancelText: 'Cancel',
                          type: 'danger',
                          onConfirm: async () => {
                            try {
                              await handleMemberAction(selectedMember._id, 'remove');
                              closeMemberPopup();
                            } catch (error) {
                              showPopupMessage('Error: ' + error.message, 'error');
                            }
                          }
                        });
                      }}
                      className="btn-enhanced btn-danger-enhanced"
                      disabled={isLoading}
                    >
                      🗑️ Remove Member
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Custom Popup Notification */}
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
          onClick={hidePopupMessage}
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
              onClick={hidePopupMessage}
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

      {/* Custom Confirmation Dialog */}
      {showConfirmDialog && (
        <div
          className="confirm-overlay"
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            animation: 'fadeIn 0.3s ease-in-out'
          }}
          onClick={hideConfirmDialog}
        >
          <div
            className="confirm-content"
            style={{
              backgroundColor: 'white',
              borderRadius: '15px',
              padding: '30px',
              maxWidth: '450px',
              textAlign: 'center',
              boxShadow: '0 15px 40px rgba(0,0,0,0.4)',
              animation: 'slideIn 0.3s ease-in-out',
              border: confirmConfig.type === 'danger' ? '3px solid #f44336' :
                      confirmConfig.type === 'warning' ? '3px solid #ff9800' : '3px solid #2196F3'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="confirm-icon"
              style={{
                fontSize: '48px',
                marginBottom: '15px',
                color: confirmConfig.type === 'danger' ? '#f44336' :
                       confirmConfig.type === 'warning' ? '#ff9800' : '#2196F3'
              }}
            >
              {confirmConfig.type === 'danger' ? '⚠️' :
               confirmConfig.type === 'warning' ? '⚡' : '❓'}
            </div>
            <h3
              className="confirm-title"
              style={{
                fontSize: '20px',
                fontWeight: '600',
                color: '#333',
                marginBottom: '15px'
              }}
            >
              {confirmConfig.title}
            </h3>
            <p
              className="confirm-message"
              style={{
                fontSize: '16px',
                color: '#666',
                marginBottom: '25px',
                lineHeight: '1.5'
              }}
            >
              {confirmConfig.message}
            </p>
            <div className="confirm-actions" style={{ display: 'flex', gap: '15px', justifyContent: 'center' }}>
              <button
                onClick={() => {
                  confirmConfig.onConfirm();
                  hideConfirmDialog();
                }}
                style={{
                  backgroundColor: confirmConfig.type === 'danger' ? '#f44336' :
                                 confirmConfig.type === 'warning' ? '#ff9800' : '#2196F3',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '12px 25px',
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
                {confirmConfig.confirmText}
              </button>
              <button
                onClick={hideConfirmDialog}
                style={{
                  backgroundColor: '#6c757d',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '12px 25px',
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
                {confirmConfig.cancelText}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Resource Form Modal */}
      {showResourceForm && (
        <div className="modal-overlay-enhanced" onClick={() => {
          setShowResourceForm(false);
          resetResourceForm();
        }}>
          <div className="modal-content-enhanced" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header-enhanced">
              <h2>{resourceFormType === 'link' ? '📎 Add Resource Link' : '📤 Upload File'}</h2>
              <button
                className="modal-close-enhanced"
                onClick={() => {
                  setShowResourceForm(false);
                  resetResourceForm();
                }}
              >
                ✕
              </button>
            </div>
            <div className="modal-body-enhanced">
              <form onSubmit={handleResourceSubmit} className="form-enhanced">
                <div className="form-group-enhanced">
                  <label className="form-label-enhanced">📝 Title</label>
                  <input
                    type="text"
                    name="title"
                    className="form-input-enhanced"
                    placeholder="Enter a descriptive title..."
                    value={resourceForm.title}
                    onChange={handleResourceInputChange}
                    required
                  />
                </div>

                <div className="form-group-enhanced">
                  <label className="form-label-enhanced">📄 Description</label>
                  <textarea
                    name="description"
                    className="form-textarea-enhanced"
                    rows="3"
                    placeholder="Describe what this resource contains..."
                    value={resourceForm.description}
                    onChange={handleResourceInputChange}
                    required
                  />
                </div>

                <div className="form-grid-enhanced">
                  <div className="form-group-enhanced">
                    <label className="form-label-enhanced">📂 Category</label>
                    <select
                      name="category"
                      className="form-select-enhanced"
                      value={resourceForm.category}
                      onChange={handleResourceInputChange}
                    >
                      <option value="general">📋 General</option>
                      <option value="documentation">📚 Documentation</option>
                      <option value="tutorial">📖 Tutorial</option>
                      <option value="template">📄 Template</option>
                      <option value="example">💡 Example</option>
                      <option value="guide">🛠️ Guide</option>
                    </select>
                  </div>
                  <div className="form-group-enhanced">
                    <label className="form-label-enhanced">🔒 Visibility</label>
                    <select
                      name="visibility"
                      className="form-select-enhanced"
                      value={resourceForm.visibility}
                      onChange={handleResourceInputChange}
                    >
                      <option value="public">🌐 Public</option>
                      <option value="members">👥 Members Only</option>
                      <option value="private">🔒 Private</option>
                    </select>
                  </div>
                </div>

                <div className="form-group-enhanced">
                  <label className="form-label-enhanced">🏷️ Tags</label>
                  <input
                    type="text"
                    name="tags"
                    className="form-input-enhanced"
                    placeholder="Separate tags with commas..."
                    value={resourceForm.tags}
                    onChange={handleResourceInputChange}
                  />
                  <p className="form-help-enhanced">
                    Example: react, javascript, frontend, tutorial
                  </p>
                </div>

                {resourceFormType === 'link' ? (
                  <div className="form-group-enhanced">
                    <label className="form-label-enhanced">🔗 Resource URL</label>
                    <input
                      type="url"
                      name="link"
                      className="form-input-enhanced"
                      placeholder="https://example.com/resource"
                      value={resourceForm.link}
                      onChange={handleResourceInputChange}
                      required
                    />
                  </div>
                ) : (
                  <div className="form-group-enhanced">
                    <label className="form-label-enhanced">📁 Select File</label>
                    <input
                      type="file"
                      name="file"
                      className="form-input-enhanced"
                      onChange={handleFileChange}
                      accept=".pdf,.doc,.docx,.xls,.xlsx,.txt,.jpg,.jpeg,.png,.gif,.webp,.zip"
                      required
                    />
                    <p className="form-help-enhanced">
                      Supported formats: PDF, Word, Excel, Images, Text files (Max 50MB)
                    </p>
                  </div>
                )}

                <div className="form-actions-enhanced">
                  <button
                    type="button"
                    className="btn-enhanced btn-secondary-enhanced"
                    onClick={() => {
                      setShowResourceForm(false);
                      resetResourceForm();
                    }}
                    disabled={uploadingResource}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn-enhanced btn-primary-enhanced"
                    disabled={uploadingResource}
                  >
                    {uploadingResource ? (
                      <>
                        <div className="loading-spinner"></div>
                        {resourceFormType === 'link' ? 'Creating...' : 'Uploading...'}
                      </>
                    ) : (
                      resourceFormType === 'link' ? 'Create Resource' : 'Upload File'
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
