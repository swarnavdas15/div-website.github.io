import React, { useState, useEffect } from 'react';
import { Meteor } from 'meteor/meteor';
import { useTracker } from 'meteor/react-meteor-data';
import { MembersCollection } from '/imports/api/members/collection';

export default function Member() {
  const [profile, setProfile] = useState({
    name: '',
    email: '',
    collegeName: ''
  });
  const [isEditing, setIsEditing] = useState(false);

  const user = useTracker(() => Meteor.user());
  const member = useTracker(() => {
    if (user) {
      return MembersCollection.findOne({ userId: user._id });
    }
    return null;
  });

  useEffect(() => {
    if (member) {
      setProfile({
        name: member.name || '',
        email: member.email || '',
        collegeName: member.collegeName || ''
      });
    }
  }, [member]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setProfile(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = () => {
    Meteor.call('members.updateProfile', profile, (error) => {
      if (error) {
        alert('Error updating profile: ' + error.reason);
      } else {
        setIsEditing(false);
        alert('Profile updated successfully!');
      }
    });
  };

  const handleBlogPost = () => {
    // Navigate to blog post creation
    alert('Blog post feature coming soon!');
  };

  if (!user) {
    return <div>Please log in to access your dashboard.</div>;
  }

  return (
    <div className="member-dashboard">
      <div className="dashboard-header">
        <h1>Member Dashboard</h1>
        <button onClick={() => setIsEditing(!isEditing)}>
          {isEditing ? 'Cancel' : 'Edit Profile'}
        </button>
      </div>

      <div className="profile-section">
        <div className="profile-details">
          <div className="detail-row">
            <label>Name:</label>
            {isEditing ? (
              <input
                type="text"
                name="name"
                value={profile.name}
                onChange={handleInputChange}
              />
            ) : (
              <span>{profile.name}</span>
            )}
          </div>

          <div className="detail-row">
            <label>Email:</label>
            <span>{profile.email}</span>
          </div>

          <div className="detail-row">
            <label>College Name:</label>
            {isEditing ? (
              <input
                type="text"
                name="collegeName"
                value={profile.collegeName}
                onChange={handleInputChange}
              />
            ) : (
              <span>{profile.collegeName}</span>
            )}
          </div>

          {isEditing && (
            <button onClick={handleSave} className="save-btn">Save Changes</button>
          )}
        </div>
      </div>

      <div className="actions-section">
        <h2>Actions</h2>
        <button onClick={handleBlogPost} className="action-btn">Create Blog Post</button>
        <button onClick={() => alert('Feature coming soon!')} className="action-btn">View Resources</button>
        <button onClick={() => alert('Feature coming soon!')} className="action-btn">Join Events</button>
      </div>
    </div>
  );
}
