import React, { useState } from 'react';
import '../styles/pages/events.css';

const sampleEvents = [
  {
    id: 1,
    title: "Tech Conference 2024",
    date: "2024-12-15",
    time: "10:00 AM - 5:00 PM",
    location: "Convention Center, Downtown",
    description: "Join us for an exciting day of technology talks, workshops, and networking opportunities. Featuring speakers from leading tech companies.",
    image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=400&h=250&fit=crop",
    category: "Technology"
  },
  {
    id: 2,
    title: "Art Exhibition: Modern Masters",
    date: "2024-11-20",
    time: "9:00 AM - 7:00 PM",
    location: "City Art Gallery",
    description: "Explore contemporary art pieces from emerging artists. A celebration of creativity and innovation in the art world.",
    image: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=250&fit=crop",
    category: "Arts"
  },
  {
    id: 3,
    title: "Music Festival",
    date: "2024-12-01",
    time: "6:00 PM - 12:00 AM",
    location: "Central Park Amphitheater",
    description: "Experience live performances from top artists across multiple genres. Food, drinks, and unforgettable memories await!",
    image: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&h=250&fit=crop",
    category: "Music"
  },
  {
    id: 4,
    title: "Startup Pitch Night",
    date: "2024-11-25",
    time: "7:00 PM - 10:00 PM",
    location: "Innovation Hub",
    description: "Watch innovative startups pitch their ideas to investors. Network with entrepreneurs and discover the next big thing.",
    image: "https://images.unsplash.com/photo-1556761175-b413da4baf72?w=400&h=250&fit=crop",
    category: "Business"
  },
  {
    id: 5,
    title: "Yoga & Wellness Retreat",
    date: "2024-12-10",
    time: "8:00 AM - 6:00 PM",
    location: "Mountain Resort",
    description: "Rejuvenate your mind and body with expert-led yoga sessions, meditation, and healthy cuisine in a serene mountain setting.",
    image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=250&fit=crop",
    category: "Wellness"
  },
  {
    id: 6,
    title: "Food & Wine Festival",
    date: "2024-11-30",
    time: "11:00 AM - 9:00 PM",
    location: "Riverside Park",
    description: "Taste exquisite dishes and fine wines from local and international chefs. Cooking demonstrations and wine tastings included.",
    image: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=400&h=250&fit=crop",
    category: "Food"
  }
];

function Events() {
  const [selectedEvent, setSelectedEvent] = useState(null);

  const openModal = (event) => {
    setSelectedEvent(event);
  };

  const closeModal = () => {
    setSelectedEvent(null);
  };

  const shareEvent = async (event) => {
    const shareData = {
      title: event.title,
      text: `Check out this event: ${event.title} on ${event.date}`,
      url: window.location.href
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        console.log('Error sharing:', err);
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(`${shareData.title}\n${shareData.text}\n${shareData.url}`);
      alert('Event details copied to clipboard!');
    }
  };

  return (
    <div id='events' className='event-cont'>
      <div className="events-header">
        <h1>Upcoming Events</h1>
        <p>Discover and join exciting events in your area</p>
      </div>

      <div className="events-grid">
        {sampleEvents.map(event => (
          <div key={event.id} className="event-card" onClick={() => openModal(event)}>
            <div className="event-image">
              <img src={event.image} alt={event.title} />
              <div className="event-category">{event.category}</div>
            </div>
            <div className="event-info">
              <h3 className="event-title">{event.title}</h3>
              <div className="event-meta">
                <span className="event-date">{new Date(event.date).toLocaleDateString()}</span>
                <span className="event-location">{event.location}</span>
              </div>
              <p className="event-description">{event.description.substring(0, 100)}...</p>
            </div>
          </div>
        ))}
      </div>

      {selectedEvent && (
        <div className="event-modal-overlay" onClick={closeModal}>
          <div className="event-modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={closeModal}>&times;</button>
            <div className="modal-image">
              <img src={selectedEvent.image} alt={selectedEvent.title} />
            </div>
            <div className="modal-content">
              <div className="modal-header">
                <span className="modal-category">{selectedEvent.category}</span>
                <h2 className="modal-title">{selectedEvent.title}</h2>
              </div>
              <div className="modal-details">
                <div className="detail-item">
                  <strong>Date:</strong> {new Date(selectedEvent.date).toLocaleDateString('en-US', { 
                    weekday: 'long', 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}
                </div>
                <div className="detail-item">
                  <strong>Time:</strong> {selectedEvent.time}
                </div>
                <div className="detail-item">
                  <strong>Location:</strong> {selectedEvent.location}
                </div>
              </div>
              <div className="modal-description">
                <p>{selectedEvent.description}</p>
              </div>
              <div className="modal-actions">
                <button className="share-btn" onClick={() => shareEvent(selectedEvent)}>
                  Share Event
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Events;
