import React from "react";
import "../styles/hero.css";
// import heroImage from "../assets/hero-yacht.jpg";

 const Hero = () => {
  return (
    <section id="home" className="hero-section">
      <div
        className="hero-background"
        // style={{ backgroundImage: `url(${heroImage})` }}
      >
        <div className="hero-overlay"></div>
      </div>

      <div className="hero-content">
        <h1 className="hero-title">
          Ocean Crest
          <span className="hero-subtitle">Yacht Club</span>
        </h1>
        <p className="hero-description">
          Where luxury meets the endless horizon. Experience the finest in
          maritime excellence.
        </p>

        <div className="hero-buttons">
          <button className="btn btn-primary">Explore Membership</button>
          <button className="btn btn-outline">View Fleet</button>
        </div>
      </div>

      <a href="#about" className="hero-scroll">
        ↓
      </a>
    </section>
  );
};

export default Hero;