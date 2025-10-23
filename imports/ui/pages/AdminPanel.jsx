import React, { useState } from 'react';
import { Meteor } from 'meteor/meteor';
import { useTracker } from 'meteor/react-meteor-data';
import { MembersCollection } from '/imports/api/members/collection';

export default function AdminPanel() {
  const [members, setMembers] = useState([]);
  const [eventForm, setEventForm] = useState({
    title: '',
    description: '',
    date: '',
    location: ''
  });
  const [memoryForm, setMemoryForm] = useState({
    title: '',
    description: '',
    imageUrl: ''
  });

  const allMembers = useTracker(() => {
    return MembersCollection.find({}).fetch();
  });

  const handleMemberAction = (memberId, action) => {
    switch (action) {
      case 'disable':
        Meteor.call('members.disable', memberId, (error) => {
          if (error) alert('Error: ' + error.reason);
          else alert('Member disabled');
        });
        break;
      case 'remove':
        if (confirm('Are you sure you want to remove this member?')) {
          Meteor.call('members.remove', memberId, (error) => {
            if (error) alert('Error: ' + error.reason);
            else alert('Member removed');
          });
        }
        break;
      case 'makeAdmin':
        Meteor.call('members.makeAdmin', memberId, (error) => {
          if (error) alert('Error: ' + error.reason);
          else alert('Member promoted to admin');
        });
        break;
      default:
        break;
    }
  };

  const handleEventSubmit = (e) => {
    e.preventDefault();
    Meteor.call('events.create', eventForm, (error) => {
      if (error) {
        alert('Error creating event: ' + error.reason);
      } else {
        alert('Event created successfully!');
        setEventForm({ title: '', description: '', date: '', location: '' });
      }
    });
  };

  const handleMemorySubmit = (e) => {
    e.preventDefault();
    Meteor.call('memories.create', memoryForm, (error) => {
      if (error) {
        alert('Error creating memory: ' + error.reason);
      } else {
        alert('Memory created successfully!');
        setMemoryForm({ title: '', description: '', imageUrl: '' });
      }
    });
  };

  const handleEventChange = (e) => {
    const { name, value } = e.target;
    setEventForm(prev => ({ ...prev, [name]: value }));
  };

  const handleMemoryChange = (e) => {
    const { name, value } = e.target;
    setMemoryForm(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="admin-panel">
      <div className="admin-header">
        <h1>Admin Panel</h1>
      </div>

      <div className="admin-content">
        {/* Member Management Section */}
        <section className="member-management">
          <h2>Member Management</h2>
          <div className="member-list">
            {allMembers.map(member => (
              <div key={member._id} className="member-item">
                <div className="member-info">
                  <img
                    src={member.avatar || 'https://via.placeholder.com/50'}
                    alt="Avatar"
                    className="member-avatar"
                  />
                  <div>
                    <h3>{member.name}</h3>
                    <p>{member.email}</p>
                    <p>{member.collegeName} - {member.year}</p>
                  </div>
                </div>
                <div className="member-actions">
                  <button
                    onClick={() => handleMemberAction(member._id, 'disable')}
                    className="action-btn disable"
                  >
                    Disable
                  </button>
                  <button
                    onClick={() => handleMemberAction(member._id, 'remove')}
                    className="action-btn remove"
                  >
                    Remove
                  </button>
                  <button
                    onClick={() => handleMemberAction(member._id, 'makeAdmin')}
                    className="action-btn promote"
                  >
                    Make Admin
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Event Posting Section */}
        <section className="event-posting">
          <h2>Post New Event</h2>
          <form onSubmit={handleEventSubmit} className="event-form">
            <div className="form-group">
              <label>Title:</label>
              <input
                type="text"
                name="title"
                value={eventForm.title}
                onChange={handleEventChange}
                required
              />
            </div>
            <div className="form-group">
              <label>Description:</label>
              <textarea
                name="description"
                value={eventForm.description}
                onChange={handleEventChange}
                required
              />
            </div>
            <div className="form-group">
              <label>Date:</label>
              <input
                type="datetime-local"
                name="date"
                value={eventForm.date}
                onChange={handleEventChange}
                required
              />
            </div>
            <div className="form-group">
              <label>Location:</label>
              <input
                type="text"
                name="location"
                value={eventForm.location}
                onChange={handleEventChange}
                required
              />
            </div>
            <button type="submit" className="submit-btn">Create Event</button>
          </form>
        </section>

        {/* Memory Posting Section */}
        <section className="memory-posting">
          <h2>Post New Memory</h2>
          <form onSubmit={handleMemorySubmit} className="memory-form">
            <div className="form-group">
              <label>Title:</label>
              <input
                type="text"
                name="title"
                value={memoryForm.title}
                onChange={handleMemoryChange}
                required
              />
            </div>
            <div className="form-group">
              <label>Description:</label>
              <textarea
                name="description"
                value={memoryForm.description}
                onChange={handleMemoryChange}
                required
              />
            </div>
            <div className="form-group">
              <label>Image URL:</label>
              <input
                type="url"
                name="imageUrl"
                value={memoryForm.imageUrl}
                onChange={handleMemoryChange}
                required
              />
            </div>
            <button type="submit" className="submit-btn">Create Memory</button>
          </form>
        </section>
      </div>
    </div>
  );
}
