import React, { useState } from "react";
import CodeBlock from "../../components/CodeBlock";

const CSSNotes = ({ searchTerm = "" }) => {
  const [theme, setTheme] = useState('light');

  const codeExamples = {
    basic: `/* Basic CSS styling */
body {
    font-family: 'Arial', sans-serif;
    margin: 0;
    padding: 20px;
    background-color: #f0f0f0;
    color: #333;
}

.container {
    max-width: 1200px;
    margin: 0 auto;
    padding: 20px;
    background: white;
    border-radius: 8px;
    box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

h1, h2, h3 {
    color: #2c3e50;
    margin-bottom: 1rem;
}

p {
    line-height: 1.6;
    margin-bottom: 1rem;
}

/* Hover effects */
button {
    background-color: #3498db;
    color: white;
    padding: 10px 20px;
    border: none;
    border-radius: 5px;
    cursor: pointer;
    transition: background-color 0.3s ease;
}

button:hover {
    background-color: #2980b9;
}`,
    
    flexbox: `/* Flexbox Layout */
.flex-container {
    display: flex;
    flex-direction: row;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 20px;
    padding: 20px;
    background: #f8f9fa;
}

.flex-item {
    flex: 1;
    min-width: 250px;
    padding: 20px;
    background: white;
    border-radius: 8px;
    box-shadow: 0 2px 5px rgba(0,0,0,0.1);
}

/* Center content vertically and horizontally */
.center-content {
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 200px;
}

/* Responsive flexbox */
@media (max-width: 768px) {
    .flex-container {
        flex-direction: column;
    }
    
    .flex-item {
        width: 100%;
    }
}`,
    
    grid: `/* CSS Grid Layout */
.grid-container {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    gap: 20px;
    padding: 20px;
}

.grid-item {
    padding: 20px;
    background: white;
    border-radius: 8px;
    box-shadow: 0 2px 5px rgba(0,0,0,0.1);
}

/* Named grid areas */
.page-layout {
    display: grid;
    grid-template-areas: 
        "header header header"
        "sidebar main aside"
        "footer footer footer";
    grid-template-columns: 200px 1fr 200px;
    grid-template-rows: auto 1fr auto;
    min-height: 100vh;
}

header {
    grid-area: header;
    background: #3498db;
    color: white;
    padding: 1rem;
}

main {
    grid-area: main;
    padding: 20px;
}

aside {
    grid-area: aside;
    background: #ecf0f1;
    padding: 20px;
}

/* Responsive grid */
@media (max-width: 768px) {
    .page-layout {
        grid-template-areas: 
            "header"
            "main"
            "sidebar"
            "aside"
            "footer";
        grid-template-columns: 1fr;
    }
}`,
    
    animations: `/* CSS Animations and Transitions */
.animated-box {
    width: 100px;
    height: 100px;
    background: #3498db;
    border-radius: 8px;
    animation: bounce 2s infinite;
}

@keyframes bounce {
    0%, 20%, 50%, 80%, 100% {
        transform: translateY(0);
    }
    40% {
        transform: translateY(-20px);
    }
    60% {
        transform: translateY(-10px);
    }
}

/* Smooth transitions */
.card {
    background: white;
    padding: 20px;
    border-radius: 8px;
    transition: all 0.3s ease;
    transform: scale(1);
}

.card:hover {
    transform: scale(1.05);
    box-shadow: 0 8px 25px rgba(0,0,0,0.15);
}

/* Loading spinner */
.spinner {
    width: 40px;
    height: 40px;
    border: 4px solid #f3f3f3;
    border-top: 4px solid #3498db;
    border-radius: 50%;
    animation: spin 1s linear infinite;
}

@keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
}`,
    
    responsive: `/* Responsive Design */
.container {
    width: 100%;
    max-width: 1200px;
    margin: 0 auto;
    padding: 0 20px;
}

/* Mobile First Approach */
.text-responsive {
    font-size: 1rem;
    line-height: 1.6;
}

/* Tablet styles */
@media (min-width: 768px) {
    .text-responsive {
        font-size: 1.125rem;
    }
    
    .grid-2 {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 2rem;
    }
}

/* Desktop styles */
@media (min-width: 1024px) {
    .text-responsive {
        font-size: 1.25rem;
    }
    
    .container {
        padding: 0 40px;
    }
}

/* Large screens */
@media (min-width: 1200px) {
    .text-responsive {
        font-size: 1.375rem;
    }
}

/* Print styles */
@media print {
    .no-print {
        display: none;
    }
    
    body {
        background: white;
        color: black;
    }
}`,
    
    customProperties: `/* CSS Custom Properties (Variables) */
:root {
    --primary-color: #3498db;
    --secondary-color: #2ecc71;
    --accent-color: #e74c3c;
    --text-color: #2c3e50;
    --background-color: #ecf0f1;
    --border-radius: 8px;
    --box-shadow: 0 2px 10px rgba(0,0,0,0.1);
    --font-size-small: 0.875rem;
    --font-size-base: 1rem;
    --font-size-large: 1.25rem;
}

/* Using custom properties */
.button-primary {
    background-color: var(--primary-color);
    color: white;
    padding: 0.75rem 1.5rem;
    border: none;
    border-radius: var(--border-radius);
    font-size: var(--font-size-base);
    cursor: pointer;
    transition: all 0.3s ease;
}

.button-primary:hover {
    background-color: var(--secondary-color);
    box-shadow: var(--box-shadow);
}

/* Dynamic theming */
.theme-dark {
    --text-color: #ecf0f1;
    --background-color: #2c3e50;
    --primary-color: #3498db;
}

.theme-dark body {
    background-color: var(--background-color);
    color: var(--text-color);
}

/* Responsive spacing using variables */
.spacing-small {
    padding: calc(var(--font-size-base) * 0.5);
}

.spacing-medium {
    padding: calc(var(--font-size-base) * 1);
}

.spacing-large {
    padding: calc(var(--font-size-base) * 2);
}`
  };

  const sections = [
    {
      id: "basics",
      title: "CSS Basics",
      content: (
        <div>
          <h3>Core Concepts</h3>
          <p>CSS (Cascading Style Sheets) is used to style and layout web pages, controlling colors, fonts, spacing, and responsive behavior.</p>
          <CodeBlock code={codeExamples.basic} language="css" />
          
          <h4>CSS Fundamentals:</h4>
          <ul>
            <li><strong>Selectors</strong> - Target HTML elements</li>
            <li><strong>Properties</strong> - Define styling attributes</li>
            <li><strong>Values</strong> - Specify how to style</li>
            <li><strong>Cascade</strong> - Determine which styles apply</li>
            <li><strong>Specificity</strong> - Resolve style conflicts</li>
          </ul>
        </div>
      )
    },
    {
      id: "flexbox",
      title: "Flexbox Layout",
      content: (
        <div>
          <h3>Flexbox System</h3>
          <p>Flexbox provides a powerful way to arrange, align, and distribute space in containers, making responsive layouts easier.</p>
          <CodeBlock code={codeExamples.flexbox} language="css" />
          
          <h4>Flexbox Properties:</h4>
          <ul>
            <li><strong>display: flex</strong> - Enables flexbox layout</li>
            <li><strong>flex-direction</strong> - Controls item direction (row/column)</li>
            <li><strong>justify-content</strong> - Aligns items along main axis</li>
            <li><strong>align-items</strong> - Aligns items along cross axis</li>
            <li><strong>flex-wrap</strong> - Controls wrapping behavior</li>
            <li><strong>flex</strong> - Defines item sizing and growth</li>
          </ul>
        </div>
      )
    },
    {
      id: "grid",
      title: "CSS Grid",
      content: (
        <div>
          <h3>Grid Layout System</h3>
          <p>CSS Grid provides two-dimensional layout control, perfect for complex page layouts and responsive design.</p>
          <CodeBlock code={codeExamples.grid} language="css" />
          
          <h4>Grid Properties:</h4>
          <ul>
            <li><strong>display: grid</strong> - Enables grid layout</li>
            <li><strong>grid-template-columns</strong> - Define column sizes</li>
            <li><strong>grid-template-rows</strong> - Define row sizes</li>
            <li><strong>grid-template-areas</strong> - Named grid areas</li>
            <li><strong>grid-gap</strong> - Space between grid items</li>
            <li><strong>grid-area</strong> - Assign items to areas</li>
          </ul>
        </div>
      )
    },
    {
      id: "animations",
      title: "Animations & Transitions",
      content: (
        <div>
          <h3>CSS Animations</h3>
          <p>CSS provides powerful animation capabilities through transitions and keyframe animations.</p>
          <CodeBlock code={codeExamples.animations} language="css" />
          
          <h4>Animation Features:</h4>
          <ul>
            <li><strong>transition</strong> - Smooth property changes</li>
            <li><strong>animation</strong> - Keyframe-based animations</li>
            <li><strong>@keyframes</strong> - Define animation stages</li>
            <li><strong>transform</strong> - 2D/3D transformations</li>
            <li><strong>timing functions</strong> - Control animation speed curve</li>
          </ul>
        </div>
      )
    },
    {
      id: "responsive",
      title: "Responsive Design",
      content: (
        <div>
          <h3>Mobile-First Approach</h3>
          <p>Responsive design ensures your website looks great on all devices through flexible layouts and media queries.</p>
          <CodeBlock code={codeExamples.responsive} language="css" />
          
          <h4>Responsive Techniques:</h4>
          <ul>
            <li><strong>Mobile-first CSS</strong> - Start with mobile styles</li>
            <li><strong>Media queries</strong> - Target different screen sizes</li>
            <li><strong>Flexible units</strong> - Use rem, em, %, vw, vh</li>
            <li><strong>Fluid layouts</strong> - Content adapts to viewport</li>
            <li><strong>Responsive images</strong> - Scale with container</li>
          </ul>
        </div>
      )
    },
    {
      id: "custom-properties",
      title: "CSS Custom Properties",
      content: (
        <div>
          <h3>CSS Variables</h3>
          <p>Custom properties (CSS variables) enable dynamic theming, easier maintenance, and consistent design systems.</p>
          <CodeBlock code={codeExamples.customProperties} language="css" />
          
          <h4>Variable Benefits:</h4>
          <ul>
            <li><strong>Consistency</strong> - Centralized design tokens</li>
            <li><strong>Maintainability</strong> - Easy to update globally</li>
            <li><strong>Dynamic theming</strong> - Runtime color scheme changes</li>
            <li><strong>Better organization</strong> - Structured CSS architecture</li>
            <li><strong>Reduced repetition</strong> - Define once, use everywhere</li>
          </ul>
        </div>
      )
    },
    {
      id: "best-practices",
      title: "Best Practices",
      content: (
        <div>
          <h3>CSS Best Practices</h3>
          
          <h4>Performance Optimization:</h4>
          <ul>
            <li>Use efficient selectors (avoid deeply nested selectors)</li>
            <li>Minimize repaints and reflows</li>
            <li>Use transform and opacity for animations</li>
            <li>Optimize images and use modern formats</li>
            <li>Minimize CSS file size and use compression</li>
          </ul>
          
          <h4>Code Organization:</h4>
          <ul>
            <li>Use a consistent naming convention (BEM, SMACSS)</li>
            <li>Organize CSS by component or feature</li>
            <li>Use comments to document complex styles</li>
            <li>Keep specificity low and manageable</li>
            <li>Use CSS custom properties for theming</li>
          </ul>
          
          <h4>Accessibility:</h4>
          <ul>
            <li>Ensure sufficient color contrast ratios</li>
            <li>Don't rely solely on color to convey information</li>
            <li>Support keyboard navigation and focus states</li>
            <li>Test with screen readers and assistive technologies</li>
            <li>Provide alternative styles for reduced motion preferences</li>
          </ul>
        </div>
      )
    },
    {
      id: "troubleshooting",
      title: "Troubleshooting",
      content: (
        <div>
          <h3>Common CSS Issues</h3>
          
          <h4>Layout Problems:</h4>
          <ul>
            <li>Elements not aligning properly - Check flexbox/grid properties</li>
            <li>Unexpected spacing - Investigate margins and padding</li>
            <li>Overflow issues - Use overflow: hidden or scroll</li>
            <li>Collapsing containers - Use clearfix or contain floats</li>
          </ul>
          
          <h4>Specificity Conflicts:</h4>
          <ul>
            <li>Styles not applying - Check selector specificity</li>
            <li>Override issues - Use more specific selectors or !important</li>
            <li>Cascade order - Understand source order importance</li>
            <li>ID vs class conflicts - Prefer classes over IDs</li>
          </ul>
          
          <h4>Performance Issues:</h4>
          <ul>
            <li>Slow rendering - Optimize selectors and animations</li>
            <li>Layout thrashing - Minimize DOM queries</li>
            <li>Large CSS files - Use CSS purging and compression</li>
            <li>Unused styles - Remove or consolidate unused CSS</li>
          </ul>
          
          <h4>Debugging Tools:</h4>
          <ul>
            <li>Browser DevTools for real-time editing</li>
            <li>CSS validators for syntax checking</li>
            <li>Performance auditing tools</li>
            <li>Browser compatibility checkers</li>
          </ul>
        </div>
      )
    }
  ];

  // Filter sections based on search term
  const filteredSections = searchTerm 
    ? sections.filter(section => 
        section.title.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : sections;

  return (
    <div className="css-notes">
      <div className="notes-controls">
        <button 
          className="theme-toggle"
          onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
        >
          {theme === 'light' ? '🌙' : '☀️'}
        </button>
      </div>

      {filteredSections.map(section => (
        <div key={section.id} className="content-section">
          <h2>{section.title}</h2>
          {section.content}
        </div>
      ))}
    </div>
  );
};

export default CSSNotes;