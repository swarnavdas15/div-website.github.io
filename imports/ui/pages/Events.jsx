import React, { useState } from 'react';
import { useTracker } from 'meteor/react-meteor-data';
import { Meteor } from 'meteor/meteor';
import { Events } from '/imports/api/events/collection';

// Components
import EventCard from '/imports/ui/components/EventCard';
import EventModal from '/imports/ui/components/EventModal';
import EventForm from '/imports/ui/components/EventForm';
import DeleteConfirmation from '/imports/ui/components/DeleteConfirmation';
import Loader from '/imports/ui/components/Loader';

// Styles
import '/imports/ui/styles/pages/events.css';

const EventsPage = () => {
  // State management
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [deletingEvent, setDeletingEvent] = useState(null);
  const [activeTab, setActiveTab] = useState('upcoming');
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [notification, setNotification] = useState(null);

  // Get current user and check admin status
  const user = useTracker(() => Meteor.user());
  const isAdmin = user?.profile?.role === 'admin';

  // Fetch events using useTracker
  const { 
    upcomingEvents, 
    pastEvents, 
    loading, 
    error 
  } = useTracker(() => {
    const subscription1 = Meteor.subscribe('events.upcoming');
    const subscription2 = Meteor.subscribe('events.past');
    
    const upcoming = Events.find(
      {
        date: { $gte: new Date() },
        status: { $in: ['upcoming', 'ongoing'] }
      },
      { sort: { date: 1 } }
    ).fetch();

    const past = Events.find(
      {
        date: { $lt: new Date() },
        status: { $in: ['completed', 'cancelled'] }
      },
      { sort: { date: -1 } }
    ).fetch();

    return {
      upcomingEvents: upcoming,
      pastEvents: past,
      loading: !subscription1.ready() || !subscription2.ready(),
      error: null
    };
  }, []);

  // Filter events based on search and category
  const filterEvents = (events) => {
    return events.filter(event => {
      const matchesSearch = !searchTerm || 
        event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        event.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        event.location.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesCategory = !categoryFilter || event.category === categoryFilter;
      
      return matchesSearch && matchesCategory;
    });
  };

  const filteredUpcomingEvents = filterEvents(upcomingEvents);
  const filteredPastEvents = filterEvents(pastEvents);

  // Categories for filter dropdown
  const categories = [
    'Technology', 'Arts', 'Music', 'Business', 'Wellness', 
    'Food', 'Education', 'Sports', 'Networking', 'Conference', 
    'Workshop', 'Other'
  ];

  // Notification handler
  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 5000);
  };

  // Event handlers
  const handleEventCardClick = (event) => {
    setSelectedEvent(event);
    setIsDetailModalOpen(true);
  };

  const handleShare = async (event) => {
    const shareUrl = `${window.location.origin}/events#${event._id}`;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: event.title,
          text: event.description,
          url: shareUrl,
        });
        showNotification('Event shared successfully!');
      } catch (error) {
        copyToClipboard(shareUrl);
      }
    } else {
      copyToClipboard(shareUrl);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text).then(() => {
      showNotification('Event link copied to clipboard!');
    }).catch(() => {
      const textArea = document.createElement('textarea');
      textArea.value = text;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      showNotification('Event link copied to clipboard!');
    });
  };

  const handleCreateEvent = () => {
    if (!user) {
      showNotification('You need to be logged in to create events.', 'error');
      return;
    }
    setEditingEvent(null);
    setIsFormModalOpen(true);
  };

  const handleEditEvent = (event) => {
    if (!isAdmin) {
      showNotification('You need admin privileges to edit events.', 'error');
      return;
    }
    setEditingEvent(event);
    setIsFormModalOpen(true);
  };

  const handleDeleteEvent = (event) => {
    if (!user) {
      showNotification('You need to be logged in to delete events.', 'error');
      return;
    }
    setDeletingEvent(event);
    setIsDeleteModalOpen(true);
  };

  const handleFormSubmit = async (formData) => {
    if (!user) {
      showNotification('You need to be logged in to create events.', 'error');
      return;
    }

    setIsSubmitting(true);
    
    try {
      if (editingEvent) {
        // Only allow admins to edit events
        if (!isAdmin) {
          showNotification('You need admin privileges to edit events.', 'error');
          return;
        }
        const result = await Meteor.callAsync('events.update', editingEvent._id, formData);
        showNotification('Event updated successfully!');
      } else {
        const result = await Meteor.callAsync('events.create', formData);
        showNotification('Event created successfully!');
      }
      
      setIsFormModalOpen(false);
      setEditingEvent(null);
    } catch (error) {
      showNotification(
        error.error === 'not-authorized'
          ? 'Permission denied. Please ensure you are logged in.'
          : `Failed to ${editingEvent ? 'update' : 'create'} event: ${error.message}`,
        'error'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!user) {
      showNotification('You need to be logged in to delete events.', 'error');
      return;
    }
    
    if (!deletingEvent) return;
    
    setIsDeleting(true);
    
    try {
      await Meteor.callAsync('events.delete', deletingEvent._id);
      showNotification('Event deleted successfully!');
      setIsDeleteModalOpen(false);
      setDeletingEvent(null);
    } catch (error) {
      showNotification(
        error.error === 'not-authorized'
          ? 'You do not have permission to delete events.'
          : `Failed to delete event: ${error.message}`,
        'error'
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const closeModals = () => {
    setIsDetailModalOpen(false);
    setIsFormModalOpen(false);
    setIsDeleteModalOpen(false);
    setSelectedEvent(null);
    setEditingEvent(null);
    setDeletingEvent(null);
  };

  // Loading state
  if (loading) {
    return (
      <div className="event-cont">
        <Loader message="Loading events..." />
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="event-cont">
        <div className="no-events">
          <h2>Error Loading Events</h2>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="event-cont">
      {/* Notification */}
      {notification && (
        <div style={{
          position: 'fixed',
          top: '20px',
          right: '20px',
          padding: '15px 20px',
          borderRadius: '5px',
          color: 'white',
          backgroundColor: notification.type === 'error' ? '#dc3545' : '#28a745',
          zIndex: 10000,
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
          maxWidth: '350px'
        }}>
          {notification.message}
        </div>
      )}

      {/* Header */}
      <div className="events-header">
        <h1>Events</h1>
        <p>Discover and join exciting events in your area</p>
      </div>

      {/* Search and Filter */}
      <div style={{ 
        maxWidth: '800px', 
        margin: '0 auto 40px auto',
        display: 'flex',
        gap: '10px',
        flexWrap: 'wrap',
        justifyContent: 'center'
      }}>
        <div style={{ flex: '1', minWidth: '250px' }}>
          <input
            type="text"
            placeholder="Search events..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: '90%',
              padding: '12px 15px',
              border: '2px solid #e9ecef',
              borderRadius: '25px',
              fontSize: '1rem',
              outline: 'none',
              transition: 'border-color 0.3s ease'
            }}
            onFocus={(e) => e.target.style.borderColor = '#667eea'}
            onBlur={(e) => e.target.style.borderColor = '#e9ecef'}
          />
        </div>

        <div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            style={{
              padding: '12px 15px',
              border: '2px solid #e9ecef',
              borderRadius: '25px',
              fontSize: '1rem',
              outline: 'none',
              backgroundColor: 'white',
              minWidth: '150px'
            }}
          >
            <option value="">All Categories</option>
            {categories.map(category => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Event Tabs */}
      <div className="events-tabs">
        <button 
          className={`tab ${activeTab === 'upcoming' ? 'active' : ''}`}
          onClick={() => setActiveTab('upcoming')}
        >
          Upcoming Events ({filteredUpcomingEvents.length})
        </button>
        <button 
          className={`tab ${activeTab === 'past' ? 'active' : ''}`}
          onClick={() => setActiveTab('past')}
        >
          Past Events ({filteredPastEvents.length})
        </button>
      </div>

      {/* Upcoming Events */}
      {activeTab === 'upcoming' && (
        <div className="events-section">
          {filteredUpcomingEvents.length > 0 ? (
            <div className="events-grid">
              {filteredUpcomingEvents.map(event => (
                <EventCard
                  key={event._id}
                  event={event}
                  onCardClick={handleEventCardClick}
                  onEdit={isAdmin ? handleEditEvent : null}
                  onDelete={user ? handleDeleteEvent : null}
                  onShare={handleShare}
                  isAdmin={isAdmin}
                />
              ))}
            </div>
          ) : (
            <div className="no-events">
              <p>
                {searchTerm || categoryFilter 
                  ? 'No events match your search criteria.' 
                  : 'No upcoming events found.'
                }
              </p>
            </div>
          )}
        </div>
      )}

      {/* Past Events */}
      {activeTab === 'past' && (
        <div className="events-section">
          {filteredPastEvents.length > 0 ? (
            <div className="events-grid">
              {filteredPastEvents.map(event => (
                <EventCard
                  key={event._id}
                  event={event}
                  onCardClick={handleEventCardClick}
                  onEdit={isAdmin ? handleEditEvent : null}
                  onDelete={user ? handleDeleteEvent : null}
                  onShare={handleShare}
                  isAdmin={isAdmin}
                />
              ))}
            </div>
          ) : (
            <div className="no-events">
              <p>
                {searchTerm || categoryFilter 
                  ? 'No events match your search criteria.' 
                  : 'No past events found.'
                }
              </p>
            </div>
          )}
        </div>
      )}

      {/* Floating Action Button for Logged-in Users */}
      {user && (
        <button
          className="btn-add-event"
          onClick={handleCreateEvent}
          style={{
            position: 'fixed',
            bottom: '30px',
            right: '30px',
            width: '60px',
            height: '60px',
            borderRadius: '50%',
            fontSize: '24px',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)'
          }}
          title="Create New Event"
        >
          +
        </button>
      )}

      {/* Event Detail Modal */}
      {isDetailModalOpen && selectedEvent && (
        <EventModal
          event={selectedEvent}
          onClose={closeModals}
          onEdit={isAdmin ? handleEditEvent : null}
          onDelete={user ? handleDeleteEvent : null}
          onShare={handleShare}
          isAdmin={isAdmin}
        />
      )}

      {/* Event Form Modal */}
      {isFormModalOpen && (
        <EventForm
          event={editingEvent}
          onClose={closeModals}
          onSubmit={handleFormSubmit}
          isEditing={!!editingEvent}
        />
      )}

      {/* Delete Confirmation Modal */}
      {isDeleteModalOpen && deletingEvent && (
        <DeleteConfirmation
          event={deletingEvent}
          onClose={closeModals}
          onConfirm={handleDeleteConfirm}
          isDeleting={isDeleting}
        />
      )}
    </div>
  );
};

export default EventsPage;
