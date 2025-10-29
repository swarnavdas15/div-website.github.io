import React, { useState, useEffect } from 'react';
import { Meteor } from 'meteor/meteor';
import { useTracker } from 'meteor/react-meteor-data';
import { MembersCollection } from '/imports/api/members/collection';
import '../styles/pages/member.css';

export default function EditProfile({ closeModal }) {
  const [profile, setProfile] = useState({
    name: '',
    contact: '',
    collegeName: ''
  });
  const [isLoaded, setIsLoaded] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const user = useTracker(() => Meteor.user());

  const member = useTracker(() => {
    if (!user) return null;
    // Subscribe to the current member publication
    Meteor.subscribe('members.current');
    
    // Get user email for reference
    const email = user.emails && user.emails[0] ? user.emails[0].address : user.username;
    const foundMember = MembersCollection.findOne({ email: email });
    return foundMember;
  }, [user]);

  useEffect(() => {
    if (user && !isLoaded) {
      setProfile({
        name: member?.name || user.profile?.name || '',
        contact: member?.contact || '',
        collegeName: member?.collegeName || ''
      });
      setIsLoaded(true);
    }
  }, [member, user, isLoaded]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setProfile(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    if (!user) {
      return;
    }

    setIsSubmitting(true);
    
    Meteor.call('members.updateProfile', profile, (error, result) => {
      setIsSubmitting(false);
      if (error) {
        console.error('Error updating profile:', error);
        alert('Error updating profile: ' + error.reason);
      } else {
        console.log('Profile updated successfully:', result);
        alert('Profile updated successfully!');
        // Close modal after a short delay to allow database to update
        setTimeout(() => {
          closeModal();
        }, 500);
      }
    });
  };

  if (!user) {
    return <div>Please log in to edit your profile.</div>;
  }

  return (
    <div className="edit-profile-form">
      <div className="dashboard-header">
        <h1>Edit Profile</h1>
        <button onClick={closeModal} className="close-btn">Close</button>
      </div>

      <div className="profile-section">
        <div className="profile-details">
          <div className="detail-row">
            <label>Name:</label>
            <input
              type="text"
              name="name"
              value={profile.name}
              onChange={handleInputChange}
              placeholder="Enter your name"
              autoComplete="name"
            />
          </div>

          <div className="detail-row">
            <label>Contact:</label>
            <input
              type="text"
              name="contact"
              value={profile.contact}
              onChange={handleInputChange}
              placeholder="Enter your contact number"
              autoComplete="tel"
            />
          </div>

          <div className="detail-row">
            <label>College Name:</label>
            <input
              type="text"
              name="collegeName"
              value={profile.collegeName}
              onChange={handleInputChange}
              placeholder="Enter your college name"
              autoComplete="organization"
            />
          </div>



          <button
            onClick={handleSave}
            className="save-btn"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  );
}
