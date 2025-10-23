import React from 'react';
import '../styles/pages/project.css';

const sampleProjects = [
  {
    id: 1,
    title: "E-Commerce Platform",
    techStack: ["React", "Node.js", "MongoDB", "Stripe"],
    developer: "John Doe",
    gitLink: "https://github.com/johndoe/ecommerce-platform",
    gmailLink: "mailto:johndoe@example.com",
    description: "A full-stack e-commerce solution with payment integration and admin dashboard."
  },
  {
    id: 2,
    title: "Task Management App",
    techStack: ["Vue.js", "Express", "PostgreSQL", "Socket.io"],
    developer: "Jane Smith",
    gitLink: "https://github.com/janesmith/task-manager",
    gmailLink: "mailto:janesmith@example.com",
    description: "Real-time collaborative task management with team features and notifications."
  },
  {
    id: 3,
    title: "Weather Dashboard",
    techStack: ["React", "D3.js", "OpenWeather API", "CSS3"],
    developer: "Mike Johnson",
    gitLink: "https://github.com/mikejohnson/weather-dashboard",
    gmailLink: "mailto:mikejohnson@example.com",
    description: "Interactive weather visualization with forecasts and historical data."
  },
  {
    id: 4,
    title: "Social Media Analytics",
    techStack: ["Python", "Django", "Pandas", "Chart.js"],
    developer: "Sarah Wilson",
    gitLink: "https://github.com/sarahwilson/social-analytics",
    gmailLink: "mailto:sarahwilson@example.com",
    description: "Comprehensive analytics platform for social media performance tracking."
  },
  {
    id: 5,
    title: "Portfolio Website",
    techStack: ["Next.js", "Tailwind CSS", "Framer Motion", "Vercel"],
    developer: "Alex Chen",
    gitLink: "https://github.com/alexchen/portfolio",
    gmailLink: "mailto:alexchen@example.com",
    description: "Modern portfolio website with animations and responsive design."
  },
  {
    id: 6,
    title: "AI Chat Application",
    techStack: ["React", "OpenAI API", "Firebase", "Material-UI"],
    developer: "Emma Davis",
    gitLink: "https://github.com/emmadavis/ai-chat",
    gmailLink: "mailto:emmadavis@example.com",
    description: "Intelligent chat application powered by AI with conversation history."
  }
];

function Projects() {
  return (
    <div id='projects' className='proj-cont'>
      <div className="projects-header">
        <h1>Featured Projects</h1>
        <p>Explore innovative projects from our talented developers</p>
      </div>

      <div className="projects-container">
        {/* Duplicate projects for infinite scroll effect */}
        {[...sampleProjects, ...sampleProjects].map((project, index) => (
          <div key={`${project.id}-${index}`} className="project-card">
            <div className="project-header">
              <h3 className="project-title">{project.title}</h3>
              <div className="project-links">
                <a href={project.gitLink} target="_blank" rel="noopener noreferrer" className="link-icon git-link">
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                  </svg>
                </a>
                <a href={project.gmailLink} className="link-icon gmail-link">
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M24 5.457v13.909c0 .904-.732 1.636-1.636 1.636h-3.819V11.73L12 16.64l-6.545-4.91v9.273H1.636A1.636 1.636 0 0 1 0 19.366V5.457c0-.904.732-1.636 1.636-1.636h.98L12 10.024l9.384-6.203h.98c.904 0 1.636.732 1.636 1.636z"/>
                  </svg>
                </a>
              </div>
            </div>

            <div className="project-developer">
              <span>By {project.developer}</span>
            </div>

            <div className="project-tech-stack">
              {project.techStack.map((tech, techIndex) => (
                <span key={techIndex} className="tech-tag">{tech}</span>
              ))}
            </div>

            <p className="project-description">{project.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Projects;
