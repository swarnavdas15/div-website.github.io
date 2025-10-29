import React, { useState, useEffect } from "react";
import { Meteor } from 'meteor/meteor';
import { useTracker } from 'meteor/react-meteor-data';
import { useTheme } from '../App.jsx';
import "../styles/navbar.css";

const Navbar = ({ openRegistration, openLogin, openDashboard, openNotes, currentPage }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();

  const user = useTracker(() => Meteor.user());

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { name: "Home", href: "#home" },
    { name: "About", href: "#about" },
    { name: "Events", href: "#events" },
    { name: "Projects", href: "#projects" },
  ];

  const resourcesLinks = [
    { name: "Blogs", href: "#blogs" },
    { name: "Enhanced Resources", href: "#resources" },
    { name: "Programming Notes", href: "#notes" },
    { name: "Python Notes", href: "#notes?tech=python" },
    { name: "HTML Notes", href: "#notes?tech=html" },
    { name: "CSS Notes", href: "#notes?tech=css" },
    { name: "JavaScript Notes", href: "#notes?tech=javascript" },
    { name: "React Notes", href: "#notes?tech=react" },
  ];

  const handleNotesClick = (href) => {
    if (href.includes('#notes')) {
      window.location.hash = href.substring(1);
      openNotes();
      setIsMobileMenuOpen(false);
      setIsDropdownOpen(false);
    }
  };

  return (
    <nav className={`navbar ${isScrolled ? "scrolled" : ""}`}>
      <div className="navbar-container">
        <button
          className="menu-toggle"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          {isMobileMenuOpen ? "✕" : "☰"}
        </button>

        <div className={`menu-desktop ${isMobileMenuOpen ? "active" : ""}`}>
          <div className="text-sec">
            {navLinks.map((link) => (
              <a 
                key={link.name} 
                href={link.href} 
                className={`nav-link ${currentPage === link.href.substring(1) ? 'active' : ''}`}
              >
                {link.name}
              </a>
            ))}

            <div
              className="dropdown"
              onMouseEnter={() => setIsDropdownOpen(true)}
              onMouseLeave={() => setIsDropdownOpen(false)}
            >
              <button className="dropdown-btn">
                Resources <span className="chevron">&#9662;</span>
              </button>
              <div className={`dropdown-content ${isDropdownOpen ? "show" : ""}`}>
                {resourcesLinks.map((link) => (
                  <a 
                    key={link.name} 
                    href={link.href}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNotesClick(link.href);
                    }}
                  >
                    {link.name}
                  </a>
                ))}
              </div>
            </div>
          </div>

          <div className="btn-sec">
            <button 
              className="theme-toggle-btn"
              onClick={toggleTheme}
              title={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
            >
              {theme === 'light' ? '🌙' : '☀️'}
            </button>
            
            {user ? (
              <button
                className="join-btn"
                onClick={openDashboard}
              >
                Dashboard
              </button>
            ) : (
              <>
                <button className="join-btn" onClick={openRegistration}>
                  Join Club
                </button>
                <button className="join-btn" onClick={openLogin}>
                  Member Login
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {isMobileMenuOpen && (
        <div className="menu-mobile">
          {navLinks.map((link) => (
            <a
              key={link.name}
              href={link.href}
              className={`nav-link ${currentPage === link.href.substring(1) ? 'active' : ''}`}
              onClick={() => setIsMobileMenuOpen(false)}
            >
              {link.name}
            </a>
          ))}

          <div className="mobile-resources">
            <p className="resource-heading">Resources</p>
            {resourcesLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                className="resource-link"
                onClick={(e) => {
                  e.preventDefault();
                  handleNotesClick(link.href);
                }}
              >
                {link.name}
              </a>
            ))}
          </div>

          <div className="mobile-theme-toggle">
            <button 
              className="theme-toggle-btn-mobile"
              onClick={toggleTheme}
            >
              {theme === 'light' ? '🌙 Switch to Dark Theme' : '☀️ Switch to Light Theme'}
            </button>
          </div>

          {user ? (
            <button
              className="join-btn full"
              onClick={() => {
                setIsMobileMenuOpen(false);
                openDashboard();
              }}
            >
              Dashboard
            </button>
          ) : (
            <>
              <button
                className="join-btn full"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  openRegistration();
                }}
              >
                Join Club
              </button>
              <button
                className="join-btn full"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  openLogin();
                }}
              >
                Member Login
              </button>
            </>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
