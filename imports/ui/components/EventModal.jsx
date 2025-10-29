import React from 'react';
import { createPortal } from 'react-dom';

const EventModal = ({
  event,
  onClose,
  onEdit,
  onDelete,
  onShare,
  isAdmin = false
}) => {
  const formatDate = (date) => {
    const d = new Date(date);
    return d.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const formatTime = (time) => {
    return time;
  };

  const handleShare = () => {
    if (onShare) {
      onShare(event);
    }
  };

  const handleRegister = () => {
    if (event.registrationLink) {
      window.open(event.registrationLink, '_blank');
    }
  };

  const handleEdit = () => {
    if (onEdit) {
      onEdit(event);
    }
  };

  const handleDelete = () => {
    if (onDelete) {
      onDelete(event);
    }
  };

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      onClose();
    }
  };

  // Add keyboard event listener - must be called before any early returns
  React.useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, []);

  if (!event) return null;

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

  const modalContent = (
    <div className="event-modal-overlay" onClick={handleBackdropClick}>
      <div className="event-detail-modal">
        {/* Close Button */}
        <button 
          className="event-modal-close" 
          onClick={onClose}
          aria-label="Close modal"
        >
          ✕
        </button>

        {/* Event Image */}
        <div className="event-modal-image">
          <img 
            src={event.imageUrl} 
            alt={event.title}
            onError={(e) => {
              e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODAwIiBoZWlnaHQ9IjMwMCIgdmlld0JveD0iMCAwIDgwMCAzMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSI4MDAiIGhlaWdodD0iMzAwIiBmaWxsPSIjRjNGNEY2Ii8+CjxwYXRoIGQ9Ik00MDAgMTUwTDQ1MCA5MEw1NTAgOTBWMTAwSDQwMFYzMDBINDIwVjE1MFoiIGZpbGw9IiM5Q0EzQUYiLz4KPHN2Zz4K';
            }}
          />
        </div>

        <div className="event-modal-content">
          {/* Event Category Badge */}
          <div className="event-modal-category">
            {event.category}
          </div>

          {/* Event Title */}
          <div className="event-modal-header">
            <h2 className="event-modal-title">{event.title}</h2>
          </div>

          {/* Event Details */}
          <div className="event-modal-details">
            <div className="event-modal-detail-item" data-icon="📅">
              <strong>Date:</strong>
              <span>{formatDate(event.date)}</span>
            </div>
            <div className="event-modal-detail-item" data-icon="🕐">
              <strong>Time:</strong>
              <span>{formatTime(event.time)}</span>
            </div>
            <div className="event-modal-detail-item" data-icon="📍">
              <strong>Location:</strong>
              <span>{event.location}</span>
            </div>
            <div className="event-modal-detail-item" data-icon="👥">
              <strong>Capacity:</strong>
              <span>
                {event.maxAttendees 
                  ? `${event.currentAttendees || 0} / ${event.maxAttendees} attendees`
                  : 'No limit'
                }
              </span>
            </div>
            <div className="event-modal-detail-item">
              <strong>Status:</strong>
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
            {event.createdByName && (
              <div className="event-modal-detail-item">
                <strong>Created by:</strong>
                <span>{event.createdByName}</span>
              </div>
            )}
            {event.registrationRequired && event.registrationLink && (
              <div className="event-modal-detail-item">
                <strong>Registration:</strong>
                <span>Required - Link available</span>
              </div>
            )}
            {event.registrationLink && !event.registrationRequired && (
              <div className="event-modal-detail-item">
                <strong>Registration:</strong>
                <span>Link available</span>
              </div>
            )}
          </div>

          {/* Event Description */}
          <div className="event-modal-description">
            <h4 style={{ margin: '0 0 15px 0', color: '#2c3e50', fontSize: '1.2rem' }}>
              About this Event
            </h4>
            <p>{event.description}</p>
          </div>

          {/* Event Actions */}
          <div className="event-modal-actions">
            {/* Share Button */}
            <button 
              className="event-share-btn" 
              onClick={handleShare}
              title="Share Event"
            >
              🔗 Share Event
            </button>

            {/* Register Button - Show if registration is required OR registration link is provided */}
            {event.registrationRequired || event.registrationLink ? (
              <button
                className="register-btn-modal"
                onClick={handleRegister}
                disabled={isEventPast() && event.status === 'completed'}
                title={isEventPast() ? 'Event has passed' : 'Registration Link'}
              >
                {isEventPast() ? '📋 Event Ended' : '📋 Register Now'}
              </button>
            ) : (
              <button
                className="event-share-btn"
                style={{ background: 'linear-gradient(135deg, #17a2b8 0%, #138496 100%)' }}
                title="No registration required"
              >
                ✅ Free Event
              </button>
            )}

            {/* Admin Edit Button */}
            {isAdmin && (
              <button 
                className="event-share-btn" 
                onClick={handleEdit}
                style={{ background: 'linear-gradient(135deg, #ffc107 0%, #e0a800 100%)' }}
                title="Edit Event"
              >
                ✏️ Edit Event
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  // Render modal using React Portal
  return createPortal(modalContent, document.body);
};

export default EventModal;