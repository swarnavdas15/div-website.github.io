import React, { useState, useEffect } from "react";
import CodeBlock from "../../components/CodeBlock";

const ReactNotes = ({ searchTerm = "" }) => {
  const [theme, setTheme] = useState('light');

  const codeExamples = {
    components: `// React Components
import React from 'react';

// Functional Component
function Welcome({ name }) {
  return <h1>Hello, {name}!</h1>;
}

// Arrow Function Component
const Header = () => {
  return (
    <header className="app-header">
      <h1>My React App</h1>
    </header>
  );
};

// Class Component (Legacy)
class Counter extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      count: 0
    };
  }

  increment = () => {
    this.setState(prevState => ({
      count: prevState.count + 1
    }));
  };

  render() {
    return (
      <div>
        <p>Count: {this.state.count}</p>
        <button onClick={this.increment}>
          Increment
        </button>
      </div>
    );
  }
}

// Export
export default Welcome;`,
    
    hooks: `// React Hooks
import React, { useState, useEffect, useContext, useReducer } from 'react';

// useState Hook
function Counter() {
  const [count, setCount] = useState(0);
  const [name, setName] = useState('Counter');

  return (
    <div>
      <h2>{name}</h2>
      <p>Count: {count}</p>
      <button onClick={() => setCount(count + 1)}>
        Increment
      </button>
      <button onClick={() => setCount(count - 1)}>
        Decrement
      </button>
      <input 
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Counter name"
      />
    </div>
  );
}

// useEffect Hook
function UserProfile({ userId }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchUser() {
      setLoading(true);
      try {
        const response = await fetch(\`/api/users/\${userId}\`);
        const userData = await response.json();
        setUser(userData);
      } catch (error) {
        console.error('Error fetching user:', error);
      } finally {
        setLoading(false);
      }
    }

    if (userId) {
      fetchUser();
    }
  }, [userId]); // Dependency array

  if (loading) return <div>Loading...</div>;
  if (!user) return <div>User not found</div>;

  return (
    <div>
      <h2>{user.name}</h2>
      <p>Email: {user.email}</p>
    </div>
  );
}

// useContext Hook
const ThemeContext = React.createContext();

function ThemeProvider({ children }) {
  const [theme, setTheme] = useState('light');

  const toggleTheme = () => {
    setTheme(prevTheme => prevTheme === 'light' ? 'dark' : 'light');
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

function ThemedButton() {
  const { theme, toggleTheme } = useContext(ThemeContext);
  
  return (
    <button 
      onClick={toggleTheme}
      style={{
        backgroundColor: theme === 'light' ? 'white' : 'black',
        color: theme === 'light' ? 'black' : 'white'
      }}
    >
      Switch to {theme === 'light' ? 'Dark' : 'Light'} Theme
    </button>
  );
}`,
    
    stateManagement: `// State Management in React
import React, { useState, useReducer, useContext } from 'react';

// useReducer Hook for Complex State
const initialState = {
  users: [],
  loading: false,
  error: null
};

function userReducer(state, action) {
  switch (action.type) {
    case 'FETCH_USERS_START':
      return { ...state, loading: true, error: null };
    case 'FETCH_USERS_SUCCESS':
      return { ...state, loading: false, users: action.payload };
    case 'FETCH_USERS_ERROR':
      return { ...state, loading: false, error: action.payload };
    case 'ADD_USER':
      return { ...state, users: [...state.users, action.payload] };
    default:
      return state;
  }
}

function UserManagement() {
  const [state, dispatch] = useReducer(userReducer, initialState);
  const [newUserName, setNewUserName] = useState('');

  const fetchUsers = async () => {
    dispatch({ type: 'FETCH_USERS_START' });
    try {
      const response = await fetch('/api/users');
      const users = await response.json();
      dispatch({ type: 'FETCH_USERS_SUCCESS', payload: users });
    } catch (error) {
      dispatch({ type: 'FETCH_USERS_ERROR', payload: error.message });
    }
  };

  const addUser = () => {
    if (newUserName.trim()) {
      const newUser = { id: Date.now(), name: newUserName };
      dispatch({ type: 'ADD_USER', payload: newUser });
      setNewUserName('');
    }
  };

  if (state.loading) return <div>Loading users...</div>;
  if (state.error) return <div>Error: {state.error}</div>;

  return (
    <div>
      <h2>User Management</h2>
      <button onClick={fetchUsers}>Fetch Users</button>
      
      <div>
        <input
          value={newUserName}
          onChange={(e) => setNewUserName(e.target.value)}
          placeholder="Enter user name"
        />
        <button onClick={addUser}>Add User</button>
      </div>

      <ul>
        {state.users.map(user => (
          <li key={user.id}>{user.name}</li>
        ))}
      </ul>
    </div>
  );
}

// Custom Hook
function useCounter(initialValue = 0) {
  const [count, setCount] = useState(initialValue);

  const increment = () => setCount(prev => prev + 1);
  const decrement = () => setCount(prev => prev - 1);
  const reset = () => setCount(initialValue);

  return { count, increment, decrement, reset };
}

function CustomHookExample() {
  const { count, increment, decrement, reset } = useCounter(10);

  return (
    <div>
      <p>Count: {count}</p>
      <button onClick={increment}>+</button>
      <button onClick={decrement}>-</button>
      <button onClick={reset}>Reset</button>
    </div>
  );
}`,
    
    routing: `// React Router (Client-Side Routing)
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useParams, useNavigate } from 'react-router-dom';

// Components
function Home() {
  return (
    <div>
      <h1>Home Page</h1>
      <p>Welcome to the home page!</p>
    </div>
  );
}

function About() {
  return (
    <div>
      <h1>About Page</h1>
      <p>This is the about page.</p>
    </div>
  );
}

function UserProfile() {
  const { userId } = useParams();
  const navigate = useNavigate();

  return (
    <div>
      <h1>User Profile: {userId}</h1>
      <button onClick={() => navigate('/')}>
        Go Home
      </button>
    </div>
  );
}

function NotFound() {
  const navigate = useNavigate();

  return (
    <div>
      <h1>404 - Page Not Found</h1>
      <button onClick={() => navigate('/')}>
        Go Home
      </button>
    </div>
  );
}

// Navigation Component
function Navigation() {
  return (
    <nav>
      <ul>
        <li><Link to="/">Home</Link></li>
        <li><Link to="/about">About</Link></li>
        <li><Link to="/user/123">User Profile</Link></li>
      </ul>
    </nav>
  );
}

// App with Routing
function App() {
  return (
    <Router>
      <div>
        <Navigation />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/user/:userId" element={<UserProfile />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
    </Router>
  );
}

// Nested Routes
function Dashboard() {
  return (
    <div>
      <h1>Dashboard</h1>
      <Routes>
        <Route path="/" element={<DashboardHome />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="settings" element={<Settings />} />
      </Routes>
    </div>
  );
}`,
    
    forms: `// React Forms and Controlled Components
import React, { useState } from 'react';

function LoginForm() {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false
  });
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/\\S+@\\S+\\.\\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }
    
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (validateForm()) {
      console.log('Form data:', formData);
      // Submit form data
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div>
        <label htmlFor="email">Email:</label>
        <input
          type="email"
          id="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          className={errors.email ? 'error' : ''}
        />
        {errors.email && <span className="error-message">{errors.email}</span>}
      </div>

      <div>
        <label htmlFor="password">Password:</label>
        <input
          type="password"
          id="password"
          name="password"
          value={formData.password}
          onChange={handleChange}
          className={errors.password ? 'error' : ''}
        />
        {errors.password && <span className="error-message">{errors.password}</span>}
      </div>

      <div>
        <label>
          <input
            type="checkbox"
            name="rememberMe"
            checked={formData.rememberMe}
            onChange={handleChange}
          />
          Remember me
        </label>
      </div>

      <button type="submit">Login</button>
    </form>
  );
}

// File Upload Component
function FileUpload() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setSelectedFile(file);
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      
      if (response.ok) {
        alert('File uploaded successfully!');
        setSelectedFile(null);
      }
    } catch (error) {
      console.error('Upload error:', error);
    }
  };

  return (
    <div>
      <input
        type="file"
        onChange={handleFileChange}
        accept=".jpg,.jpeg,.png,.pdf"
      />
      {selectedFile && (
        <div>
          <p>Selected: {selectedFile.name}</p>
          <button onClick={handleUpload}>Upload</button>
        </div>
      )}
    </div>
  );
}`,
    
    performance: `// React Performance Optimization
import React, { useState, useMemo, useCallback, lazy, Suspense } from 'react';

// useMemo for Expensive Calculations
function ExpensiveCalculation({ data }) {
  // This calculation only runs when 'data' changes
  const expensiveResult = useMemo(() => {
    return data.reduce((sum, item) => sum + item.value * 2, 0);
  }, [data]);

  return <div>Result: {expensiveResult}</div>;
}

// useCallback for Memoizing Functions
function OptimizedList({ items, onItemClick }) {
  const memoizedClickHandler = useCallback((id) => {
    onItemClick(id);
  }, [onItemClick]);

  return (
    <ul>
      {items.map(item => (
        <li key={item.id} onClick={() => memoizedClickHandler(item.id)}>
          {item.name}
        </li>
      ))}
    </ul>
  );
}

// React.memo for Component Memoization
const OptimizedButton = React.memo(({ onClick, children }) => {
  return (
    <button onClick={onClick}>
      {children}
    </button>
  );
});

// Code Splitting with React.lazy
const LazyComponent = lazy(() => import('./LazyComponent'));

function App() {
  const [showComponent, setShowComponent] = useState(false);

  return (
    <div>
      <button onClick={() => setShowComponent(true)}>
        Load Component
      </button>
      
      {showComponent && (
        <Suspense fallback={<div>Loading...</div>}>
          <LazyComponent />
        </Suspense>
      )}
    </div>
  );
}

// Virtual Scrolling for Large Lists
function VirtualList({ items, itemHeight = 50 }) {
  const [scrollTop, setScrollTop] = useState(0);
  const containerHeight = 400;

  const visibleItems = items.slice(
    Math.floor(scrollTop / itemHeight),
    Math.ceil((scrollTop + containerHeight) / itemHeight) + 1
  );

  return (
    <div
      style={{ height: containerHeight, overflow: 'auto' }}
      onScroll={(e) => setScrollTop(e.target.scrollTop)}
    >
      <div style={{ height: items.length * itemHeight, position: 'relative' }}>
        {visibleItems.map((item, index) => (
          <div
            key={item.id}
            style={{
              position: 'absolute',
              top: (Math.floor(scrollTop / itemHeight) + index) * itemHeight,
              height: itemHeight,
              left: 0,
              right: 0
            }}
          >
            {item.content}
          </div>
        ))}
      </div>
    </div>
  );
}

// Error Boundary Component
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div>
          <h2>Something went wrong.</h2>
          <details>
            {this.state.error && this.state.error.toString()}
          </details>
        </div>
      );
    }

    return this.props.children;
  }
}`
  };

  const sections = [
    {
      id: "basics",
      title: "React Basics",
      content: (
        <div>
          <h3>React Fundamentals</h3>
          <p>React is a JavaScript library for building user interfaces, particularly web applications.</p>
          <CodeBlock code={codeExamples.components} language="javascript" />
          
          <h4>Key Concepts:</h4>
          <ul>
            <li><strong>Components</strong>: Reusable UI building blocks</li>
            <li><strong>JSX</strong>: Syntax extension that allows HTML-like code in JavaScript</li>
            <li><strong>Props</strong>: Data passed from parent to child components</li>
            <li><strong>State</strong>: Internal component data that can change over time</li>
          </ul>
        </div>
      )
    },
    {
      id: "hooks",
      title: "React Hooks",
      content: (
        <div>
          <h3>Hooks Overview</h3>
          <p>Hooks let you use state and other React features in functional components.</p>
          <CodeBlock code={codeExamples.hooks} language="javascript" />
          
          <h4>Common Hooks:</h4>
          <ul>
            <li><strong>useState</strong>: Manage component state</li>
            <li><strong>useEffect</strong>: Handle side effects and lifecycle events</li>
            <li><strong>useContext</strong>: Access React context</li>
            <li><strong>useReducer</strong>: Complex state management</li>
            <li><strong>useMemo</strong>: Memoize expensive calculations</li>
            <li><strong>useCallback</strong>: Memoize functions</li>
          </ul>
        </div>
      )
    },
    {
      id: "state-management",
      title: "State Management",
      content: (
        <div>
          <h3>Managing State in React</h3>
          <p>Various approaches to handle state in React applications.</p>
          <CodeBlock code={codeExamples.stateManagement} language="javascript" />
          
          <h4>State Management Patterns:</h4>
          <ul>
            <li><strong>useState</strong>: Local component state</li>
            <li><strong>useReducer</strong>: Complex state logic</li>
            <li><strong>Context API</strong>: Global state sharing</li>
            <li><strong>Custom Hooks</strong>: Reusable stateful logic</li>
            <li><strong>External Libraries</strong>: Redux, Zustand, Jotai</li>
          </ul>
        </div>
      )
    },
    {
      id: "routing",
      title: "Client-Side Routing",
      content: (
        <div>
          <h3>React Router</h3>
          <p>Create single-page applications with multiple views and navigation.</p>
          <CodeBlock code={codeExamples.routing} language="javascript" />
          
          <h4>Routing Features:</h4>
          <ul>
            <li><strong>BrowserRouter</strong>: Router wrapper component</li>
            <li><strong>Routes/Route</strong>: Define routes and their components</li>
            <li><strong>Link/NavLink</strong>: Navigation components</li>
            <li><strong>useParams</strong>: Access URL parameters</li>
            <li><strong>useNavigate</strong>: Programmatic navigation</li>
          </ul>
        </div>
      )
    },
    {
      id: "forms",
      title: "Forms and Validation",
      content: (
        <div>
          <h3>React Forms</h3>
          <p>Handle user input with controlled and uncontrolled components.</p>
          <CodeBlock code={codeExamples.forms} language="javascript" />
          
          <h4>Form Handling Techniques:</h4>
          <ul>
            <li><strong>Controlled Components</strong>: Form data controlled by React state</li>
            <li><strong>Uncontrolled Components</strong>: Form data handled by DOM</li>
            <li><strong>Form Validation</strong>: Client-side validation patterns</li>
            <li><strong>File Uploads</strong>: Handling file input</li>
          </ul>
        </div>
      )
    },
    {
      id: "performance",
      title: "Performance Optimization",
      content: (
        <div>
          <h3>React Performance</h3>
          <p>Optimize React applications for better performance and user experience.</p>
          <CodeBlock code={codeExamples.performance} language="javascript" />
          
          <h4>Optimization Techniques:</h4>
          <ul>
            <li><strong>React.memo</strong>: Prevent unnecessary re-renders</li>
            <li><strong>useMemo</strong>: Memoize expensive calculations</li>
            <li><strong>useCallback</strong>: Memoize functions</li>
            <li><strong>Code Splitting</strong>: Load components on demand</li>
            <li><strong>Virtual Scrolling</strong>: Handle large lists efficiently</li>
            <li><strong>Error Boundaries</strong>: Graceful error handling</li>
          </ul>
        </div>
      )
    },
    {
      id: "ecosystem",
      title: "React Ecosystem",
      content: (
        <div>
          <h3>React Ecosystem</h3>
          
          <h4>Development Tools:</h4>
          <ul>
            <li><strong>Create React App</strong>: Project setup tool</li>
            <li><strong>Vite</strong>: Fast build tool and dev server</li>
            <li><strong>React Developer Tools</strong>: Browser extension for debugging</li>
          </ul>
          
          <h4>State Management Libraries:</h4>
          <ul>
            <li><strong>Redux</strong>: Predictable state container</li>
            <li><strong>Zustand</strong>: Lightweight state management</li>
            <li><strong>Jotai</strong>: Atomic state management</li>
            <li><strong>Valtio</strong>: Mutable state management</li>
          </ul>
          
          <h4>UI Libraries:</h4>
          <ul>
            <li><strong>Material-UI</strong>: Google's Material Design components</li>
            <li><strong>Ant Design</strong>: Enterprise-class UI design language</li>
            <li><strong>Chakra UI</strong>: Simple, modular, and accessible components</li>
            <li><strong>Tailwind CSS</strong>: Utility-first CSS framework</li>
          </ul>
          
          <h4>Testing:</h4>
          <ul>
            <li><strong>Jest</strong>: JavaScript testing framework</li>
            <li><strong>React Testing Library</strong>: Component testing utilities</li>
            <li><strong>Cypress</strong>: End-to-end testing</li>
          </ul>
        </div>
      )
    },
    {
      id: "best-practices",
      title: "Best Practices",
      content: (
        <div>
          <h3>React Best Practices</h3>
          
          <h4>Component Design:</h4>
          <ul>
            <li>Keep components small and focused</li>
            <li>Use composition over inheritance</li>
            <li>Follow the single responsibility principle</li>
            <li>Make components as pure as possible</li>
          </ul>
          
          <h4>State Management:</h4>
          <ul>
            <li>Minimize state usage - use derived state when possible</li>
            <li>Keep state as close to where it's used as possible</li>
            <li>Use appropriate data structures</li>
            <li>Normalize complex state objects</li>
          </ul>
          
          <h4>Performance:</h4>
          <ul>
            <li>Use React.memo for pure components</li>
            <li>Implement virtual scrolling for large lists</li>
            <li>Optimize re-renders with useCallback and useMemo</li>
            <li>Use code splitting to reduce bundle size</li>
          </ul>
          
          <h4>Accessibility:</h4>
          <ul>
            <li>Use semantic HTML elements</li>
            <li>Implement proper ARIA attributes</li>
            <li>Ensure keyboard navigation support</li>
            <li>Test with screen readers</li>
          </ul>
        </div>
      )
    },
    {
      id: "troubleshooting",
      title: "Troubleshooting",
      content: (
        <div>
          <h3>Common React Issues</h3>
          
          <h4>Debugging Tools:</h4>
          <ul>
            <li><strong>React Developer Tools</strong>: Component inspector and profiler</li>
            <li><strong>Browser DevTools</strong>: Console logging and debugging</li>
            <li><strong>Error Boundaries</strong>: Catch and handle component errors</li>
          </ul>
          
          <h4>Common Problems:</h4>
          <ul>
            <li><strong>Infinite Re-renders</strong>: Check dependency arrays in useEffect</li>
            <li><strong>State Updates</strong>: Understand when and how state updates trigger re-renders</li>
            <li><strong>Props vs State</strong>: Know when to use each</li>
            <li><strong>Event Handlers</strong>: Handle event objects and prevent defaults properly</li>
            <li><strong>Asynchronous Updates</strong>: Understand batching and stale closures</li>
          </ul>
          
          <h4>Performance Issues:</h4>
          <ul>
            <li>Use React.memo for expensive components</li>
            <li>Implement proper key props in lists</li>
            <li>Optimize bundle size with tree shaking</li>
            <li>Use proper error boundaries for production</li>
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
    <div className="react-notes">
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

export default ReactNotes;