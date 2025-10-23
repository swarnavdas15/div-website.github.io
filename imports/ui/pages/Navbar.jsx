import React, { useState, useEffect } from "react";
import "../styles/navbar.css";

const Navbar = ({ openRegistration, openLogin }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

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
    { name: "Python", href: "#python" },
    { name: "HTML", href: "#html" },
    { name: "Engineering", href: "#engineering" },
    { name: "PYQ", href: "#pyq" },
  ];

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
              <a key={link.name} href={link.href} className="nav-link">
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
                  <a key={link.name} href={link.href}>
                    {link.name}
                  </a>
                ))}
              </div>
            </div>
          </div>

          <div className="btn-sec">
            <button className="join-btn" onClick={openRegistration}>Join Club</button>
            <button className="join-btn" onClick={openLogin}>Member Login</button>
          </div>
        </div>
      </div>

      {isMobileMenuOpen && (
        <div className="menu-mobile">
          {navLinks.map((link) => (
            <a
              key={link.name}
              href={link.href}
              className="nav-link"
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
                onClick={() => setIsMobileMenuOpen(false)}
              >
                {link.name}
              </a>
            ))}
          </div>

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
        </div>
      )}
    </nav>
  );
};

export default Navbar;
