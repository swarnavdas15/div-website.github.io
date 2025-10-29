import React from 'react';
import { createPortal } from 'react-dom';

const DeleteConfirmation = ({
  event,
  onClose,
  onConfirm,
  isDeleting = false
}) => {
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

  const handleConfirm = () => {
    if (onConfirm) {
      onConfirm(event);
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

  const modalContent = (
    <div className="event-modal-overlay" onClick={handleBackdropClick}>
      <div className="event-delete-modal">
        {/* Header */}
        <div className="event-modal-header">
          <h3>Confirm Delete</h3>
          <button 
            className="event-modal-close" 
            onClick={onClose}
            aria-label="Close modal"
            disabled={isDeleting}
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div className="event-modal-content">
          <p>
            Are you sure you want to delete the event{' '}
            <strong>"{event.title}"</strong>?
          </p>
          
          <p className="event-warning">
            ⚠️ This action cannot be undone. The event and all its associated data will be permanently deleted.
          </p>

          {event.currentAttendees > 0 && (
            <p style={{ 
              background: '#fff3cd', 
              color: '#856404', 
              padding: '10px', 
              borderRadius: '5px', 
              border: '1px solid #ffeaa7',
              margin: '15px 0' 
            }}>
              ℹ️ This event has {event.currentAttendees} registered attendee(s). 
              They will be notified of the cancellation.
            </p>
          )}
        </div>

        {/* Actions */}
        <div className="event-modal-actions">
          <button
            type="button"
            className="event-btn-cancel"
            onClick={onClose}
            disabled={isDeleting}
          >
            Cancel
          </button>
          <button
            type="button"
            className="event-btn-danger"
            onClick={handleConfirm}
            disabled={isDeleting}
          >
            {isDeleting ? 'Deleting...' : 'Delete Event'}
          </button>
        </div>
      </div>
    </div>
  );

  // Render modal using React Portal
  return createPortal(modalContent, document.body);
};

export default DeleteConfirmation;