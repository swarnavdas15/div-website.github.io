import React, { useState, useEffect } from 'react';
import { Meteor } from 'meteor/meteor';
import { useTracker } from 'meteor/react-meteor-data';
import { MembersCollection } from '/imports/api/members/collection';
import EditProfile from './EditProfile';
import '../styles/pages/member.css';

export default function Member({ closeModal }) {
  const [showEditForm, setShowEditForm] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [profileCreated, setProfileCreated] = useState(false);

  const user = useTracker(() => Meteor.user());

  // Ensure profile exists when user is available
  useEffect(() => {
    if (user && !profileCreated) {
      console.log('Ensuring profile for user:', user._id);
      Meteor.call('members.ensureProfile', (error, result) => {
        if (error) {
          console.error('Error ensuring profile:', error);
        } else {
          console.log('Profile ensured:', result);
          setProfileCreated(true);
          setIsLoading(false);
        }
      });
    }
  }, [user, profileCreated]);

  const member = useTracker(() => {
    if (!user) {
      console.log('No user found');
      return null;
    }
    
    // Subscribe to the current member publication
    const subscription = Meteor.subscribe('members.current');
    console.log('Subscribing to members.current');
    
    // Get user email for reference
    const email = user.emails && user.emails[0] ? user.emails[0].address : user.username;
    console.log('Looking for member with email:', email);
    
    // Wait for subscription to be ready
    if (!subscription.ready()) {
      console.log('Subscription not ready yet');
      return null;
    }
    
    const foundMember = MembersCollection.findOne({ email: email });
    console.log('Found member:', foundMember);
    
    // If we have a user but no member found, try to create the profile again
    if (!foundMember && profileCreated) {
      console.log('No member found but profile should be created, trying again...');
      Meteor.call('members.ensureProfile', (error, result) => {
        if (error) {
          console.error('Error ensuring profile on retry:', error);
        } else {
          console.log('Profile ensured on retry:', result);
        }
      });
    }
    
    return foundMember;
  }, [user, profileCreated]);

  // Force re-render when member data changes
  const memberData = useTracker(() => {
    if (!user) return null;
    
    const email = user.emails && user.emails[0] ? user.emails[0].address : user.username;
    return MembersCollection.findOne({ email: email });
  }, [user, member]);

  // Use the latest member data
  const currentMember = member || user;
  
  console.log('Current member data:', currentMember);
  console.log('Member contact:', currentMember?.contact);
  console.log('Member college:', currentMember?.collegeName);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const getUserName = () => {
    if (currentMember?.name) return currentMember.name;
    if (user && user.profile && user.profile.name) return user.profile.name;
    if (user && user.username) return user.username;
    return 'Member';
  };

  const getUserEmail = () => {
    if (currentMember?.email) return currentMember.email;
    return user?.emails?.[0]?.address || user?.username || '';
  };



  const handleBlogPost = () => {
    // Navigate to blog post creation
    alert('Blog post feature coming soon!');
  };


  // Show loading state while creating profile
  if (isLoading || (!member && !profileCreated)) {
    console.log('Loading state - isLoading:', isLoading, 'member:', member, 'profileCreated:', profileCreated);
    return <div>Loading your profile...</div>;
  }

  if (showEditForm) {
    return <EditProfile closeModal={() => setShowEditForm(false)} />;
  }

  return (
    <div id='member' className="member-dashboard">
      <div className="dashboard-header">
        <h1>Member Dashboard</h1>
        <div>
          <button onClick={closeModal} className="close-btn">Close</button>
          <button onClick={() => setShowEditForm(true)} className="edit-btn">
            Edit Profile
          </button>
        </div>
      </div>

      <div className="greeting-card">
        <h2>{getGreeting()}, {getUserName()}!</h2>
        <p>Welcome back to your dashboard. Here's an overview of your account.</p>
      </div>

      <div className="dashboard-grid">
        <div className="profile-card">
          <h3>Profile Information</h3>
          <div className="profile-avatar">
            <div className="avatar-placeholder">{getUserName().charAt(0).toUpperCase()}</div>
          </div>
          <div className="profile-details">
            <div className="detail-row">
              <label>Name:</label>
              <span>{currentMember?.name || getUserName() || 'Not provided'}</span>
            </div>
            <div className="detail-row">
              <label>Contact:</label>
              <span>{currentMember?.contact || 'Not provided'}</span>
            </div>
            <div className="detail-row">
              <label>College:</label>
              <span>{currentMember?.collegeName || 'Not provided'}</span>
            </div>
            <div className="detail-row">
              <label>Email:</label>
              <span>{getUserEmail()}</span>
            </div>
          </div>
        </div>

        <div className="actions-card">
          <h3>Quick Actions</h3>
          <div className="actions-grid">
            <button onClick={handleBlogPost} className="action-btn">
              <span className="action-icon">📝</span>
              Create Blog Post
            </button>
            <button onClick={() => alert('Feature coming soon!')} className="action-btn">
              <span className="action-icon">📚</span>
              View Resources
            </button>
            <button onClick={() => alert('Feature coming soon!')} className="action-btn">
              <span className="action-icon">🎉</span>
              Join Events
            </button>
            <button onClick={() => Meteor.logout(() => closeModal())} className="logout-btn">
              <span className="action-icon">🚪</span>
              Logout
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
