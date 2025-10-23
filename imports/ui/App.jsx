import React, { useState } from 'react';
import Navbar from './pages/Navbar.jsx';
import Hero from './pages/Hero.jsx'
import About from './pages/About.jsx'
import Events from './pages/Events.jsx'
import PhotoWall from './pages/Photowall.jsx';
import Projects from './pages/Projects.jsx';
import Footer from './pages/Footer.jsx';
import Registration from './pages/export default function Registration.jsx';
import Contact from './pages/Contact.jsx';
import Login from './pages/Login.jsx';

 export const App = () => {
  const [isRegistrationOpen, setIsRegistrationOpen] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);

  const openRegistration = () => setIsRegistrationOpen(true);
  const closeRegistration = () => setIsRegistrationOpen(false);

  const openLogin = () => setIsLoginOpen(true);
  const closeLogin = () => setIsLoginOpen(false);

  return (
    <div>
      <Navbar openRegistration={openRegistration} openLogin={openLogin} />
      <Hero />
      <About />
      <Events />
       <PhotoWall />
      <Projects />
      <Contact />
      <Footer/>
      {isRegistrationOpen && (
        <div className="modal-overlay" onClick={closeRegistration}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <Registration closeModal={closeRegistration} openLogin={openLogin} />
          </div>
        </div>
      )}
      {isLoginOpen && (
        <div className="modal-overlay" onClick={closeLogin}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <Login closeModal={closeLogin} openRegistration={openRegistration} />
          </div>
        </div>
      )}
    </div>
  );
};
