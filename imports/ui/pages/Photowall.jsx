import React, { useState, useEffect } from "react";
import "../styles/pages/photowall.css";

const photoTemplates = [
  { emoji: "🌅", title: "Golden Hour", description: "The perfect moment when day meets night in a symphony of colors." },
  { emoji: "🏔️", title: "Mountain Peak", description: "Standing tall against the endless sky, a testament to nature's grandeur." },
  { emoji: "🌊", title: "Ocean Waves", description: "The rhythmic dance of water meeting shore, eternal and mesmerizing." },
  { emoji: "🌸", title: "Cherry Blossoms", description: "Delicate petals floating on spring breeze, beauty in its purest form." },
  { emoji: "🌃", title: "City Nights", description: "Urban lights painting stories across the darkness of night." },
  { emoji: "🌲", title: "Forest Trail", description: "A path through ancient woods where every step tells a story." },
  { emoji: "🦋", title: "Butterfly Garden", description: "Wings of color dancing through a world of blooming flowers." },
  { emoji: "⭐", title: "Starry Night", description: "Countless diamonds scattered across the velvet canvas of night." },
  { emoji: "🌈", title: "After the Rain", description: "Nature's promise painted across the clearing sky." },
  { emoji: "🏖️", title: "Sandy Shores", description: "Where footprints in sand tell tales of peaceful moments." },
  { emoji: "🍂", title: "Autumn Leaves", description: "Nature's final masterpiece before winter's gentle sleep." },
  { emoji: "❄️", title: "Winter Wonder", description: "A world transformed by crystalline beauty and silent grace." }
];

const PhotoWall = () => {
  const [photos, setPhotos] = useState([]);
  const [photoIdCounter, setPhotoIdCounter] = useState(1);
  const [modalPhoto, setModalPhoto] = useState(null);

  useEffect(() => {
    // Add initial photos
    for (let i = 0; i < 6; i++) addRandomPhoto();
  }, []);

  const addRandomPhoto = () => {
    const template = photoTemplates[Math.floor(Math.random() * photoTemplates.length)];
    const sizes = ["small", "medium", "large"];
    const size = sizes[Math.floor(Math.random() * sizes.length)];

    const photo = {
      id: photoIdCounter,
      emoji: template.emoji,
      title: template.title,
      description: template.description,
      size: size,
      rotation: (Math.random() - 0.5) * 20,
      x: Math.random() * 70,
      y: Math.random() * 70,
    };

    setPhotoIdCounter(photoIdCounter + 1);
    setPhotos([...photos, photo]);
  };

  const shufflePhotos = () => {
    const shuffled = photos.map(photo => ({
      ...photo,
      x: Math.random() * 70,
      y: Math.random() * 70,
      rotation: (Math.random() - 0.5) * 20,
    }));
    setPhotos(shuffled);
  };

  const organizePhotos = () => {
    const cols = 4;
    const spacing = 15;
    const organized = photos.map((photo, index) => {
      const row = Math.floor(index / cols);
      const col = index % cols;
      return { ...photo, x: col * (100 / cols) + spacing, y: row * 25 + 10, rotation: 0 };
    });
    setPhotos(organized);
  };

  const clearWall = () => {
    setPhotos([]);
  };

  const openModal = (photo) => {
    setModalPhoto(photo);
  };

  const closeModal = () => {
    setModalPhoto(null);
  };

  return (
    <main className="photo-wall-container">
      <header className="wall-header">
        <h1 className="wall-title">My Photo Wall</h1>
        <p className="wall-subtitle">Memories scattered like moments in time</p>
      </header>

      <div className="controls">
        <button className="control-btn" onClick={shufflePhotos}>🔀 Shuffle Wall</button>
        <button className="control-btn" onClick={organizePhotos}>📐 Organize</button>
        <button className="control-btn" onClick={clearWall}>🗑️ Clear Wall</button>
      </div>

      <div className="photo-wall">
        <div className="photo-count">{photos.length} photo{photos.length !== 1 ? "s" : ""}</div>
        {photos.map(photo => (
          <div
            key={photo.id}
            className={`photo-item polaroid size-${photo.size}`}
            style={{
              left: `${photo.x}%`,
              top: `${photo.y}%`,
              transform: `rotate(${photo.rotation}deg)`,
              zIndex: Math.floor(Math.random() * 10) + 1,
            }}
            onClick={() => openModal(photo)}
          >
            <div className="photo-content">{photo.emoji}</div>
            <div className="photo-caption">{photo.title}</div>
          </div>
        ))}
      </div>

      <button className="add-photo-btn" onClick={addRandomPhoto} title="Add Photo">+</button>

      {modalPhoto && (
        <div className="modal active" onClick={(e) => e.target.classList.contains("modal") && closeModal()}>
          <div className="modal-content">
            <button className="close-modal" onClick={closeModal}>&times;</button>
            <div className="modal-photo">{modalPhoto.emoji}</div>
            <div className="modal-info">
              <h2 className="modal-title">{modalPhoto.title}</h2>
              <p className="modal-description">{modalPhoto.description}</p>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};

export default PhotoWall;
