import React, { useState } from 'react';
import '../styles/pages/glimps.css';

export default function Glimps() {

  const [selectedImage, setSelectedImage] = useState(null);
  const openLightbox = (image) => setSelectedImage(image);
  const closeLightbox = () => setSelectedImage(null);


  return (
    <section className="glipmse">
    <div className='glimpse-board'>
      <div className="glimpse-board-section">
        <div className="sec"></div>
        <div className="sec down"></div>
        
      </div>
      <div className="glimpse-board-section">
         <div className="sec"></div>
        <div className="sec down"></div>
        
      </div>
      <div className="glimpse-board-section">
         <div className="sec"></div>
        <div className="sec down"></div>
        
      </div>
    </div>
    </section>
  )
}
