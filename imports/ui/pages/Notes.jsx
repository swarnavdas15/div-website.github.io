import React, { useState, useEffect } from "react";
import { Meteor } from "meteor/meteor";
import { useTracker } from "meteor/react-meteor-data";
import "../styles/pages/notes.css";

// Import individual technology pages
import PythonNotes from "./notes/PythonNotes";
import HTMLNotes from "./notes/HTMLNotes";
import CSSNotes from "./notes/CSSNotes";
import JavaScriptNotes from "./notes/JavaScriptNotes";
import ReactNotes from "./notes/ReactNotes";

const Notes = () => {
  const [currentTechnology, setCurrentTechnology] = useState("overview");
  const [searchTerm, setSearchTerm] = useState("");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const user = useTracker(() => Meteor.user());

  const technologies = [
    { 
      id: "overview", 
      name: "Overview", 
      icon: "📚",
      description: "Getting started with programming notes"
    },
    { 
      id: "python", 
      name: "Python", 
      icon: "🐍",
      description: "Python programming language notes"
    },
    { 
      id: "html", 
      name: "HTML", 
      icon: "🌐",
      description: "HyperText Markup Language documentation"
    },
    { 
      id: "css", 
      name: "CSS", 
      icon: "🎨",
      description: "Cascading Style Sheets guide"
    },
    { 
      id: "javascript", 
      name: "JavaScript", 
      icon: "⚡",
      description: "JavaScript programming language"
    },
    { 
      id: "react", 
      name: "React", 
      icon: "⚛️",
      description: "React.js framework documentation"
    }
  ];

  const renderCurrentContent = () => {
    switch (currentTechnology) {
      case "python":
        return <PythonNotes searchTerm={searchTerm} />;
      case "html":
        return <HTMLNotes searchTerm={searchTerm} />;
      case "css":
        return <CSSNotes searchTerm={searchTerm} />;
      case "javascript":
        return <JavaScriptNotes searchTerm={searchTerm} />;
      case "react":
        return <ReactNotes searchTerm={searchTerm} />;
      default:
        return (
          <div className="notes-overview">
            <div className="overview-header">
              <h1>📚 Programming Notes & Documentation</h1>
              <p className="overview-description">
                Welcome to our comprehensive programming notes system. Here you'll find detailed documentation, 
                code examples, best practices, and troubleshooting guides for various programming languages and web technologies.
              </p>
            </div>

            <div className="technologies-grid">
              {technologies.slice(1).map(tech => (
                <div 
                  key={tech.id} 
                  className="tech-card"
                  onClick={() => setCurrentTechnology(tech.id)}
                >
                  <div className="tech-icon">{tech.icon}</div>
                  <h3 className="tech-name">{tech.name}</h3>
                  <p className="tech-description">{tech.description}</p>
                  <button className="explore-btn">Explore Notes</button>
                </div>
              ))}
            </div>

            <div className="features-section">
              <h2>🎯 Features</h2>
              <div className="features-list">
                <div className="feature-item">
                  <span className="feature-icon">🔍</span>
                  <div>
                    <h4>Advanced Search</h4>
                    <p>Search across all documentation with instant results</p>
                  </div>
                </div>
                <div className="feature-item">
                  <span className="feature-icon">💻</span>
                  <div>
                    <h4>Syntax Highlighting</h4>
                    <p>Beautiful syntax-highlighted code examples</p>
                  </div>
                </div>
                <div className="feature-item">
                  <span className="feature-icon">📱</span>
                  <div>
                    <h4>Mobile Responsive</h4>
                    <p>Access notes anywhere on any device</p>
                  </div>
                </div>
                <div className="feature-item">
                  <span className="feature-icon">🌙</span>
                  <div>
                    <h4>Dark/Light Theme</h4>
                    <p>Choose your preferred viewing mode</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <main className="notes-container">
      <aside className={`notes-sidebar ${sidebarCollapsed ? 'collapsed' : ''}`}>
        <div className="sidebar-header">
          <h2>📚 Notes</h2>
          <button 
            className="collapse-btn"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          >
            {sidebarCollapsed ? '→' : '←'}
          </button>
        </div>

        <div className="search-section">
          <input
            type="text"
            placeholder="Search notes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="notes-search"
          />
        </div>

        <nav className="technologies-nav">
          {technologies.map(tech => (
            <button
              key={tech.id}
              className={`tech-nav-item ${currentTechnology === tech.id ? 'active' : ''}`}
              onClick={() => setCurrentTechnology(tech.id)}
            >
              <span className="tech-nav-icon">{tech.icon}</span>
              {!sidebarCollapsed && (
                <div className="tech-nav-content">
                  <span className="tech-nav-name">{tech.name}</span>
                  {!sidebarCollapsed && tech.description && (
                    <span className="tech-nav-description">{tech.description}</span>
                  )}
                </div>
              )}
            </button>
          ))}
        </nav>
      </aside>

      <section className="notes-content">
        <div className="notes-header">
          <div className="current-tech">
            {currentTechnology !== "overview" && (
              <>
                <span className="tech-icon">
                  {technologies.find(t => t.id === currentTechnology)?.icon}
                </span>
                <h1>{technologies.find(t => t.id === currentTechnology)?.name} Notes</h1>
              </>
            )}
          </div>
        </div>
        
        <div className="notes-body">
          {renderCurrentContent()}
        </div>
      </section>
    </main>
  );
};

export default Notes;