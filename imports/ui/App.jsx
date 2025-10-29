import React, { useState, useEffect, createContext, useContext } from 'react';
import { Meteor } from 'meteor/meteor';
import { useTracker } from 'meteor/react-meteor-data';
import Navbar from './pages/Navbar.jsx';
import Hero from './pages/Hero.jsx'
import About from './pages/About.jsx'
import EventsPage from './pages/Events.jsx'
import PhotoWall from './pages/Photowall.jsx';
import Projects from './pages/Projects.jsx';
import Footer from './pages/Footer.jsx';
import Registration from './pages/Registration.jsx';
import Contact from './pages/Contact.jsx';
import Login from './pages/Login.jsx';
import Member from './pages/Member.jsx';
import AdminPanel from './pages/AdminPanel.jsx';
import Notes from './pages/Notes.jsx';

// Theme Context
const ThemeContext = createContext();

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export const App = () => {
  const [isRegistrationOpen, setIsRegistrationOpen] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isDashboardOpen, setIsDashboardOpen] = useState(false);
  const [isNotesOpen, setIsNotesOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState('home');
  const [theme, setTheme] = useState(() => {
    // Check for saved theme preference or default to light mode
    return localStorage.getItem('theme') || 'light';
  });

  const user = useTracker(() => Meteor.user());

  // Apply theme to document
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const openRegistration = () => setIsRegistrationOpen(true);
  const closeRegistration = () => setIsRegistrationOpen(false);

  const openLogin = () => setIsLoginOpen(true);
  const closeLogin = () => setIsLoginOpen(false);

  const openDashboard = () => setIsDashboardOpen(true);
  const closeDashboard = () => setIsDashboardOpen(false);

  const openNotes = () => setIsNotesOpen(true);
  const closeNotes = () => setIsNotesOpen(false);

  const toggleTheme = () => {
    setTheme(prevTheme => prevTheme === 'light' ? 'dark' : 'light');
  };

  // Handle hash navigation
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.substring(1);
      if (hash === 'notes') {
        setCurrentPage('notes');
        setIsNotesOpen(true);
      } else {
        setCurrentPage(hash || 'home');
        setIsNotesOpen(false);
      }
    };

    // Check initial hash
    handleHashChange();

    // Listen for hash changes
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Theme provider value
  const themeContextValue = {
    theme,
    toggleTheme,
    setTheme
  };

  return (
    <ThemeContext.Provider value={themeContextValue}>
      <div className={`app ${theme === 'dark' ? 'dark-theme' : 'light-theme'}`}>
        <Navbar 
          openRegistration={openRegistration} 
          openLogin={openLogin} 
          openDashboard={openDashboard}
          openNotes={openNotes}
          currentPage={currentPage}
        />
        
        {currentPage === 'notes' || isNotesOpen ? (
          <Notes />
        ) : (
          <>
            <Hero />
            <About />
            <EventsPage />
            <PhotoWall />
            <Projects />
            <Contact />
          </>
        )}
        
        <Footer />
        
        {/* Registration Modal */}
        {isRegistrationOpen && (
          <div className="modal-overlay" onClick={closeRegistration}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <Registration closeModal={closeRegistration} openLogin={openLogin} />
            </div>
          </div>
        )}
        
        {/* Login Modal */}
        {isLoginOpen && (
          <div className="modal-overlay" onClick={closeLogin}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <Login closeModal={closeLogin} openRegistration={openRegistration} />
            </div>
          </div>
        )}
        
        {/* Dashboard Modal */}
        {isDashboardOpen && user && (
          <div className="modal-overlay" onClick={closeDashboard}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              {user.profile && user.profile.role === 'admin' ? (
                <AdminPanel closeModal={closeDashboard} />
              ) : (
                <Member closeModal={closeDashboard} />
              )}
            </div>
          </div>
        )}
          
        {/* Full Screen Admin Panel */}
        {isDashboardOpen && user && user.profile && user.profile.role === 'admin' && (
          <div className="full-screen-overlay" onClick={closeDashboard}>
            <div className="full-screen-content" onClick={(e) => e.stopPropagation()}>
              <AdminPanel closeModal={closeDashboard} />
            </div>
          </div>
        )}
      </div>
    </ThemeContext.Provider>
  );
};
