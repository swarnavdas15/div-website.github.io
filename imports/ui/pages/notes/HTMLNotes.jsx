import React, { useState } from "react";
import CodeBlock from "../../components/CodeBlock";

const HTMLNotes = ({ searchTerm = "" }) => {
  const [theme, setTheme] = useState('light');

  const codeExamples = {
    basic: `<!-- Basic HTML5 document structure -->
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Page Title</title>
</head>
<body>
    <header>
        <h1>Welcome to My Website</h1>
        <nav>
            <ul>
                <li><a href="#home">Home</a></li>
                <li><a href="#about">About</a></li>
                <li><a href="#contact">Contact</a></li>
            </ul>
        </nav>
    </header>
    
    <main>
        <article>
            <h2>Article Title</h2>
            <p>This is a paragraph of text.</p>
        </article>
    </main>
    
    <footer>
        <p>&copy; 2024 My Website</p>
    </footer>
</body>
</html>`,
    
    semantics: `<!-- Semantic HTML elements -->
<header>
    <h1>Site Logo</h1>
    <nav>
        <ul>
            <li><a href="/">Home</a></li>
            <li><a href="/products">Products</a></li>
            <li><a href="/about">About</a></li>
        </ul>
    </nav>
</header>

<main>
    <article>
        <header>
            <h2>Blog Post Title</h2>
            <p>Published on <time datetime="2024-01-15">January 15, 2024</time></p>
        </header>
        
        <section>
            <h3>Introduction</h3>
            <p>Content of the first section...</p>
        </section>
        
        <section>
            <h3>Main Content</h3>
            <p>Content of the second section...</p>
        </section>
    </article>
    
    <aside>
        <h3>Related Links</h3>
        <ul>
            <li><a href="#related1">Related Article 1</a></li>
            <li><a href="#related2">Related Article 2</a></li>
        </ul>
    </aside>
</main>

<footer>
    <p>&copy; 2024 Company Name</p>
</footer>`,
    
    forms: `<!-- Comprehensive form example -->
<form action="/submit" method="POST">
    <fieldset>
        <legend>Personal Information</legend>
        
        <div class="form-group">
            <label for="name">Full Name:</label>
            <input type="text" id="name" name="name" required>
        </div>
        
        <div class="form-group">
            <label for="email">Email:</label>
            <input type="email" id="email" name="email" required>
        </div>
        
        <div class="form-group">
            <label for="phone">Phone:</label>
            <input type="tel" id="phone" name="phone" pattern="[0-9]{3}-[0-9]{3}-[0-9]{4}">
        </div>
    </fieldset>
    
    <fieldset>
        <legend>Preferences</legend>
        
        <div class="form-group">
            <label for="country">Country:</label>
            <select id="country" name="country" required>
                <option value="">Select a country</option>
                <option value="us">United States</option>
                <option value="ca">Canada</option>
                <option value="uk">United Kingdom</option>
            </select>
        </div>
        
        <div class="form-group">
            <label>Interests:</label>
            <label>
                <input type="checkbox" name="interests" value="coding">
                Coding
            </label>
            <label>
                <input type="checkbox" name="interests" value="design">
                Design
            </label>
            <label>
                <input type="checkbox" name="interests" value="music">
                Music
            </label>
        </div>
        
        <div class="form-group">
            <label for="message">Message:</label>
            <textarea id="message" name="message" rows="4" placeholder="Enter your message..."></textarea>
        </div>
    </fieldset>
    
    <div class="form-actions">
        <button type="submit">Submit Form</button>
        <button type="reset">Reset Form</button>
    </div>
</form>`,
    
    multimedia: `<!-- Media elements -->
<!-- Image with responsive attributes -->
<img src="image.jpg" 
     alt="Descriptive text about the image"
     width="800" 
     height="600"
     loading="lazy">

<!-- Picture element for responsive images -->
<picture>
    <source media="(min-width: 800px)" srcset="large-image.jpg">
    <source media="(min-width: 400px)" srcset="medium-image.jpg">
    <img src="small-image.jpg" alt="Responsive image">
</picture>

<!-- Video element -->
<video controls width="640" height="480">
    <source src="video.mp4" type="video/mp4">
    <source src="video.webm" type="video/webm">
    <p>Your browser doesn't support HTML5 video.</p>
</video>

<!-- Audio element -->
<audio controls>
    <source src="audio.mp3" type="audio/mpeg">
    <source src="audio.ogg" type="audio/ogg">
    <p>Your browser doesn't support HTML5 audio.</p>
</audio>

<!-- Embed YouTube video -->
<iframe 
    width="560" 
    height="315" 
    src="https://www.youtube.com/embed/dQw4w9WgXcQ" 
    title="YouTube video player" 
    frameborder="0" 
    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
    allowfullscreen>
</iframe>`,
    
    accessibility: `<!-- Accessible HTML patterns -->
<!-- Proper heading hierarchy -->
<h1>Main Title</h1>
<h2>Section Title</h2>
<h3>Subsection Title</h3>
<h4>Sub-subsection Title</h4>

<!-- ARIA labels and roles -->
<div role="banner">
    <nav role="navigation" aria-label="Main navigation">
        <ul>
            <li><a href="/" aria-current="page">Home</a></li>
            <li><a href="/products">Products</a></li>
            <li><a href="/contact">Contact</a></li>
        </ul>
    </nav>
</div>

<!-- Form with proper labels and error handling -->
<form>
    <div class="form-group">
        <label for="username">Username <span aria-label="required">*</span></label>
        <input 
            type="text" 
            id="username" 
            name="username" 
            required 
            aria-describedby="username-error username-help">
        <div id="username-help" class="help-text">
            Choose a unique username (3-20 characters)
        </div>
        <div id="username-error" class="error" role="alert" aria-live="polite">
        </div>
    </div>
</form>

<!-- Skip links for keyboard navigation -->
<a href="#main-content" class="skip-link">Skip to main content</a>

<!-- Table with proper headers -->
<table>
    <caption>Monthly Sales Report</caption>
    <thead>
        <tr>
            <th scope="col">Month</th>
            <th scope="col">Sales</th>
            <th scope="col">Growth</th>
        </tr>
    </thead>
    <tbody>
        <tr>
            <th scope="row">January</th>
            <td>$10,000</td>
            <td>+5%</td>
        </tr>
    </tbody>
</table>`
  };

  const sections = [
    {
      id: "basics",
      title: "HTML Basics",
      content: (
        <div>
          <h3>Document Structure</h3>
          <p>HTML5 provides a standard document structure with semantic elements that clearly define different parts of a web page.</p>
          <CodeBlock code={codeExamples.basic} language="html" />
          
          <h4>Essential HTML5 Elements:</h4>
          <ul>
            <li><code>DOCTYPE html</code> - Declares document type</li>
            <li><code>html</code> - Root element of the page</li>
            <li><code>head</code> - Contains meta information</li>
            <li><code>body</code> - Contains page content</li>
            <li><code>meta charset="UTF-8"</code> - Character encoding</li>
            <li><code>meta name="viewport"</code> - Responsive design</li>
          </ul>
        </div>
      )
    },
    {
      id: "semantic",
      title: "Semantic HTML",
      content: (
        <div>
          <h3>Semantic Elements</h3>
          <p>Semantic HTML provides meaning to web content, making it more accessible and SEO-friendly.</p>
          <CodeBlock code={codeExamples.semantics} language="html" />
          
          <h4>Key Semantic Elements:</h4>
          <ul>
            <li><code>header</code> - Introduction or navigation</li>
            <li><code>nav</code> - Navigation links</li>
            <li><code>main</code> - Main content of the page</li>
            <li><code>article</code> - Self-contained content</li>
            <li><code>section</code> - Thematic grouping</li>
            <li><code>aside</code> - Sidebar content</li>
            <li><code>footer</code> - Footer information</li>
          </ul>
        </div>
      )
    },
    {
      id: "forms",
      title: "Forms and Input",
      content: (
        <div>
          <h3>HTML Forms</h3>
          <p>Forms allow users to input data that can be submitted to a server for processing.</p>
          <CodeBlock code={codeExamples.forms} language="html" />
          
          <h4>Form Elements:</h4>
          <ul>
            <li><code>input</code> - Various input types (text, email, password, etc.)</li>
            <li><code>textarea</code> - Multi-line text input</li>
            <li><code>select</code> - Dropdown selection</li>
            <li><code>button</code> - Clickable buttons</li>
            <li><code>label</code> - Form field labels</li>
            <li><code>fieldset</code> - Group related form elements</li>
          </ul>
        </div>
      )
    },
    {
      id: "multimedia",
      title: "Media Elements",
      content: (
        <div>
          <h3>Images and Media</h3>
          <p>HTML5 provides native support for multimedia content including images, video, and audio.</p>
          <CodeBlock code={codeExamples.multimedia} language="html" />
          
          <h4>Media Best Practices:</h4>
          <ul>
            <li>Always include descriptive alt text for images</li>
            <li>Use responsive images with <code>picture</code> element</li>
            <li>Provide multiple formats for media files</li>
            <li>Include fallback content for unsupported formats</li>
            <li>Optimize media file sizes for web delivery</li>
          </ul>
        </div>
      )
    },
    {
      id: "accessibility",
      title: "Accessibility",
      content: (
        <div>
          <h3>Web Accessibility</h3>
          <p>Creating accessible HTML ensures your content can be used by everyone, including people with disabilities.</p>
          <CodeBlock code={codeExamples.accessibility} language="html" />
          
          <h4>Accessibility Guidelines:</h4>
          <ul>
            <li>Use proper heading hierarchy (h1-h6)</li>
            <li>Provide meaningful alt text for images</li>
            <li>Use semantic HTML elements</li>
            <li>Ensure sufficient color contrast</li>
            <li>Support keyboard navigation</li>
            <li>Use ARIA attributes when needed</li>
          </ul>
        </div>
      )
    },
    {
      id: "seo",
      title: "SEO and Meta Tags",
      content: (
        <div>
          <h3>Search Engine Optimization</h3>
          <p>Proper HTML structure and meta tags help search engines understand and rank your content.</p>
          
          <h4>Essential Meta Tags:</h4>
          <ul>
            <li><code>title</code> - Page title (most important)</li>
            <li><code>meta description</code> - Page summary for search results</li>
            <li><code>meta keywords</code> - Relevant keywords (less important now)</li>
            <li><code>meta author</code> - Content author</li>
            <li><code>Open Graph tags</code> - Social media sharing</li>
            <li><code>Structured data</code> - Rich snippets in search results</li>
          </ul>
          
          <h4>SEO Best Practices:</h4>
          <ul>
            <li>Use descriptive, unique page titles</li>
            <li>Write compelling meta descriptions</li>
            <li>Implement proper heading structure</li>
            <li>Use descriptive alt text for images</li>
            <li>Create XML sitemaps</li>
            <li>Ensure fast loading times</li>
          </ul>
        </div>
      )
    },
    {
      id: "performance",
      title: "Performance Optimization",
      content: (
        <div>
          <h3>HTML Performance Tips</h3>
          
          <h4>Optimizing HTML Loading:</h4>
          <ul>
            <li>Minimize HTML file size</li>
            <li>Use async/defer for JavaScript</li>
            <li>Optimize and compress images</li>
            <li>Use modern image formats (WebP, AVIF)</li>
            <li>Implement lazy loading for images</li>
            <li>Use resource hints (preload, prefetch)</li>
          </ul>
          
          <h4>HTML Validation:</h4>
          <ul>
            <li>Validate HTML using W3C Validator</li>
            <li>Use proper DOCTYPE declarations</li>
            <li>Close all tags properly</li>
            <li>Use valid attribute values</li>
            <li>Test across different browsers</li>
          </ul>
        </div>
      )
    },
    {
      id: "troubleshooting",
      title: "Troubleshooting",
      content: (
        <div>
          <h3>Common HTML Issues</h3>
          
          <h4>Validation Errors:</h4>
          <ul>
            <li>Missing closing tags</li>
            <li>Invalid attribute values</li>
            <li>Improper nesting of elements</li>
            <li>Duplicate IDs</li>
            <li>Missing required attributes</li>
          </ul>
          
          <h4>Browser Compatibility:</h4>
          <ul>
            <li>Test in multiple browsers</li>
            <li>Use vendor prefixes for CSS properties</li>
            <li>Provide fallbacks for unsupported features</li>
            <li>Use modern HTML5 features with graceful degradation</li>
          </ul>
          
          <h4>Debugging Tools:</h4>
          <ul>
            <li>Browser Developer Tools</li>
            <li>HTML Validators (W3C, HTML5 Validator)</li>
            <li>Lighthouse for performance audits</li>
            <li>Screen readers for accessibility testing</li>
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
    <div className="html-notes">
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

export default HTMLNotes;