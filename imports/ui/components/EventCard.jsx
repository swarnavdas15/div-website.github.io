import React from 'react';
import { Meteor } from 'meteor/meteor';

const EventCard = ({ 
  event, 
  onCardClick, 
  onEdit, 
  onDelete, 
  onShare,
  isAdmin = false 
}) => {
  const formatDate = (date) => {
    const d = new Date(date);
    return d.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const formatTime = (time) => {
    return time;
  };

  const handleShare = (e) => {
    e.stopPropagation();
    if (onShare) {
      onShare(event);
    }
  };

  const handleRegister = (e) => {
    e.stopPropagation();
    if (event.registrationLink) {
      window.open(event.registrationLink, '_blank');
    }
  };

  const handleEdit = (e) => {
    e.stopPropagation();
    if (onEdit) {
      onEdit(event);
    }
  };

  const handleDelete = (e) => {
    e.stopPropagation();
    if (onDelete) {
      onDelete(event);
    }
  };

  const handleCardClick = () => {
    if (onCardClick) {
      onCardClick(event);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'upcoming': return '#28a745';
      case 'ongoing': return '#ffc107';
      case 'completed': return '#6c757d';
      case 'cancelled': return '#dc3545';
      default: return '#667eea';
    }
  };

  const isEventPast = () => {
    const eventDate = new Date(event.date);
    const now = new Date();
    return eventDate < now;
  };

  return (
    <div className="event-card" onClick={handleCardClick}>
      <div className="event-image">
        <img 
          src={event.imageUrl} 
          alt={event.title}
          onError={(e) => {
            e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgdmlld0JveD0iMCAwIDQwMCAzMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSI0MDAiIGhlaWdodD0iMzAwIiBmaWxsPSIjRjNGNEY2Ii8+CjxwYXRoIGQ9Ik0yMDAgMTUwQzIwMS4xMzQgMTUwIDIwMiAxNDkuMTM0IDIwMiAxNDhDMjAyIDE0Ni44NjYgMjAxLjEzNCAxNDYgMjAwIDE0NkMxOTguODY2IDE0NiAxOTggMTQ2Ljg2NiAxOTggMTQ4QzE5OCAxNDkuMTM0IDE5OC44NjYgMTUwIDIwMCAxNTBaIiBmaWxsPSIjOUNBM0FGIi8+CjxwYXRoIGQ9Ik0yMDIgMTQ4VjE1MEgyMDBWMTQ4SDIwMloiIGZpbGw9IiM5Q0EzQUYiLz4KPHR5cGUgZmlsbC1vcGFjaXR5PSIwLjAiIGZpbGw9IiM5Q0EzQUYiLz4KPHBhdGggZD0iTTIwMCAxNDBMMjEwIDEzMEwyMjAgMTMwVjE0MEgyMDBaIiBmaWxsPSIjOUNBM0FGIi8+CjwvY2ZnPgo8L3N2Zz4K';
          }}
        />
        
        {/* Event Category Badge */}
        <div className="event-category" style={{ background: `${getStatusColor(event.status)}` }}>
          {event.category}
        </div>

        {/* Admin Action Buttons */}
        {isAdmin && (
          <div className="event-admin-actions">
            <button 
              className="btn-edit" 
              onClick={handleEdit}
              title="Edit Event"
            >
              ✏️
            </button>
            <button 
              className="btn-delete" 
              onClick={handleDelete}
              title="Delete Event"
            >
              🗑️
            </button>
          </div>
        )}
      </div>

      <div className="event-info">
        <h3 className="event-title">{event.title}</h3>
        
        <div className="event-meta">
          <div className="event-date">
            📅 {formatDate(event.date)}
          </div>
          <div className="event-time">
            🕐 {formatTime(event.time)}
          </div>
        </div>

        <div className="event-location">
          📍 {event.location}
        </div>

        <div className="event-description">
          {event.description.length > 100 
            ? `${event.description.substring(0, 100)}...` 
            : event.description
          }
        </div>

        {/* Registration Badge */}
        {event.registrationRequired && (
          <div style={{ margin: '10px 0' }}>
            <span className="registration-badge">
              Registration Required
            </span>
          </div>
        )}

        {/* Member Intake */}
        {event.maxAttendees && (
          <div className="event-meta" style={{ marginTop: '10px' }}>
            <span>👥 {event.currentAttendees} / {event.maxAttendees} attendees</span>
          </div>
        )}

        {/* Event Status */}
        <div className="event-meta" style={{ marginTop: '5px' }}>
          <span 
            style={{ 
              color: getStatusColor(event.status),
              fontWeight: 'bold',
              textTransform: 'capitalize'
            }}
          >
            {event.status}
          </span>
        </div>
      </div>

      {/* Event Card Actions */}
      <div className="event-card-actions">
        {/* Share Button */}
        <button 
          className="share-btn-small" 
          onClick={handleShare}
          title="Share Event"
        >
          🔗 Share
        </button>

        {/* Registration Button - Show if registration is required OR registration link is provided */}
        {event.registrationRequired || event.registrationLink ? (
          <button
            className="register-btn"
            onClick={handleRegister}
            disabled={isEventPast() && event.status === 'completed'}
            title={isEventPast() ? 'Event has passed' : 'Registration Link'}
          >
            {isEventPast() ? '📋 Ended' : '📋 Register'}
          </button>
        ) : (
          <div style={{ flex: 1 }}></div>
        )}
      </div>
    </div>
  );
};

export default EventCard;