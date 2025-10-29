import React, { useState } from "react";
import CodeBlock from "../../components/CodeBlock";

const JavaScriptNotes = ({ searchTerm = "" }) => {
  const [theme, setTheme] = useState('light');

  const codeExamples = {
    basics: `// JavaScript Basics
const name = "JavaScript";
let version = "ES2023";
var isDynamic = true;

console.log(\`Welcome to \${name} \${version}!\`);

// Data Types
const string = "Hello World";
const number = 42;
const boolean = true;
const nullValue = null;
const undefinedValue = undefined;
const array = [1, 2, 3, 4, 5];
const object = {
  name: "John",
  age: 30,
  isEmployed: true
};

// Operators
const sum = 10 + 5; // Addition
const difference = 10 - 5; // Subtraction
const product = 10 * 5; // Multiplication
const quotient = 10 / 5; // Division
const remainder = 10 % 3; // Modulo

// Comparison Operators
console.log(10 === 10); // Strict equality
console.log(10 == '10'); // Loose equality
console.log(10 !== 10); // Strict inequality
console.log(10 > 5); // Greater than`,
    
    functions: `// Function Declarations and Expressions
function greet(name) {
  return \`Hello, \${name}!\`;
}

const greetArrow = (name) => \`Hello, \${name}!\`;

const add = (a, b) => {
  const result = a + b;
  return result;
};

// Default Parameters
function greetUser(name = "Guest") {
  return \`Welcome, \${name}!\`;
}

// Rest Parameters
function sumAll(...numbers) {
  return numbers.reduce((total, num) => total + num, 0);
}

console.log(sumAll(1, 2, 3, 4, 5)); // 15

// Higher-Order Functions
const numbers = [1, 2, 3, 4, 5];

const doubled = numbers.map(num => num * 2);
const even = numbers.filter(num => num % 2 === 0);
const sum = numbers.reduce((total, num) => total + num, 0);

console.log({ doubled, even, sum });`,
    
    dom: `// DOM Manipulation
document.addEventListener('DOMContentLoaded', () => {
  // Selecting Elements
  const element = document.getElementById('myElement');
  const elements = document.querySelectorAll('.myClass');
  
  // Creating Elements
  const newDiv = document.createElement('div');
  newDiv.textContent = 'Hello World';
  newDiv.className = 'greeting';
  
  // Appending Elements
  document.body.appendChild(newDiv);
  
  // Event Listeners
  element.addEventListener('click', (event) => {
    console.log('Element clicked!', event);
    event.target.style.color = 'red';
  });
  
  // Removing Elements
  const toRemove = document.querySelector('.remove-me');
  if (toRemove) {
    toRemove.remove();
  }
  
  // Modifying Styles
  element.style.backgroundColor = 'blue';
  element.style.padding = '10px';
  
  // Working with Classes
  element.classList.add('active');
  element.classList.remove('hidden');
  element.classList.toggle('expanded');
  
  // Getting and Setting Attributes
  const link = document.querySelector('a');
  console.log(link.getAttribute('href'));
  link.setAttribute('target', '_blank');
});`,
    
    async: `// Async/Await and Promises
// Promise Creation
const fetchData = new Promise((resolve, reject) => {
  setTimeout(() => {
    const success = Math.random() > 0.5;
    if (success) {
      resolve('Data fetched successfully!');
    } else {
      reject(new Error('Failed to fetch data'));
    }
  }, 1000);
});

// Using Promises
fetchData
  .then(data => console.log('Success:', data))
  .catch(error => console.error('Error:', error))
  .finally(() => console.log('Request completed'));

// Async/Await
async function fetchUserData(userId) {
  try {
    const response = await fetch(\`/api/users/\${userId}\`);
    
    if (!response.ok) {
      throw new Error('User not found');
    }
    
    const userData = await response.json();
    return userData;
  } catch (error) {
    console.error('Error fetching user:', error);
    throw error;
  }
}

// Parallel Async Operations
async function fetchAllData() {
  try {
    const [users, posts, comments] = await Promise.all([
      fetch('/api/users').then(res => res.json()),
      fetch('/api/posts').then(res => res.json()),
      fetch('/api/comments').then(res => res.json())
    ]);
    
    return { users, posts, comments };
  } catch (error) {
    console.error('Error fetching data:', error);
  }
}`,
    
    es6: `// ES6+ Features

// Destructuring Assignment
const person = {
  name: 'Alice',
  age: 25,
  job: 'Developer',
  address: {
    street: '123 Main St',
    city: 'Anytown'
  }
};

const { name, age, job } = person;
const { street, city } = person.address;

const [first, second, ...rest] = [1, 2, 3, 4, 5];

// Template Literals
const greeting = \`Hello, my name is \${name} and I'm \${age} years old.\`;

// Spread Operator
const arr1 = [1, 2, 3];
const arr2 = [4, 5, 6];
const combined = [...arr1, ...arr2];

const obj1 = { a: 1, b: 2 };
const obj2 = { c: 3, d: 4 };
const mergedObj = { ...obj1, ...obj2 };

// Map and Set
const myMap = new Map();
myMap.set('key1', 'value1');
myMap.set('key2', 'value2');

const mySet = new Set([1, 2, 3, 4, 5]);

// Classes
class Animal {
  constructor(name, species) {
    this.name = name;
    this.species = species;
  }
  
  makeSound() {
    return \`\${this.name} makes a sound\`;
  }
  
  static getSpeciesInfo() {
    return 'Animals are living beings';
  }
}

class Dog extends Animal {
  constructor(name, breed) {
    super(name, 'Dog');
    this.breed = breed;
  }
  
  makeSound() {
    return \`\${this.name} barks!\`;
  }
}

// Modules
// Export: export default function myFunction() {}
// Import: import myFunction from './myModule.js';`,
    
    bestPractices: `// JavaScript Best Practices

// 1. Use const/let instead of var
const API_URL = 'https://api.example.com'; // Constants
let currentUser = null; // Variables that change

// 2. Use meaningful variable names
const userEmailAddress = 'user@example.com';
const isUserLoggedIn = true;
const userRolePermissions = ['read', 'write', 'delete'];

// 3. Write self-documenting code
function calculateUserAge(birthYear, currentYear = new Date().getFullYear()) {
  return currentYear - birthYear;
}

// 4. Use early returns
function processUser(user) {
  if (!user) {
    return { error: 'User not provided' };
  }
  
  if (!user.isActive) {
    return { error: 'User account is inactive' };
  }
  
  // Process active user
  return { success: true, data: user };
}

// 5. Handle errors gracefully
function safeJsonParse(jsonString) {
  try {
    return JSON.parse(jsonString);
  } catch (error) {
    console.error('Invalid JSON:', error);
    return null;
  }
}

// 6. Use array methods instead of loops
const numbers = [1, 2, 3, 4, 5];

// Bad
const doubled = [];
for (let i = 0; i < numbers.length; i++) {
  doubled.push(numbers[i] * 2);
}

// Good
const doubledGood = numbers.map(num => num * 2);

// 7. Debounce and throttle for performance
function debounce(func, delay) {
  let timeoutId;
  return (...args) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func.apply(null, args), delay);
  };
}

// 8. Use modern JS features
const userProfile = {
  name: 'John Doe',
  email: 'john@example.com',
  ...(userPreferences.theme && { theme: userPreferences.theme })
};`
  };

  const sections = [
    {
      id: "basics",
      title: "JavaScript Basics",
      content: (
        <div>
          <h3>Core JavaScript Concepts</h3>
          <p>JavaScript is a versatile programming language that powers the web.</p>
          <CodeBlock code={codeExamples.basics} language="javascript" />
          
          <h4>Data Types:</h4>
          <ul>
            <li><strong>Primitive Types</strong>: string, number, boolean, null, undefined, symbol, bigint</li>
            <li><strong>Reference Types</strong>: object, array, function</li>
            <li><strong>Operators</strong>: arithmetic, comparison, logical, assignment</li>
          </ul>
        </div>
      )
    },
    {
      id: "functions",
      title: "Functions & Scope",
      content: (
        <div>
          <h3>Function Fundamentals</h3>
          <p>Functions are reusable blocks of code that perform specific tasks.</p>
          <CodeBlock code={codeExamples.functions} language="javascript" />
          
          <h4>Function Types:</h4>
          <ul>
            <li><strong>Function Declaration</strong>: Traditional function syntax</li>
            <li><strong>Arrow Functions</strong>: ES6 concise syntax</li>
            <li><strong>Higher-Order Functions</strong>: Functions that take or return functions</li>
            <li><strong>Closures</strong>: Functions with preserved data</li>
          </ul>
        </div>
      )
    },
    {
      id: "dom",
      title: "DOM Manipulation",
      content: (
        <div>
          <h3>Document Object Model</h3>
          <p>Interact with HTML elements and create dynamic web pages.</p>
          <CodeBlock code={codeExamples.dom} language="javascript" />
          
          <h4>Common DOM Operations:</h4>
          <ul>
            <li><strong>Selection</strong>: getElementById, querySelector, querySelectorAll</li>
            <li><strong>Manipulation</strong>: createElement, appendChild, removeChild</li>
            <li><strong>Events</strong>: addEventListener, removeEventListener</li>
            <li><strong>Styling</strong>: style property, classList</li>
          </ul>
        </div>
      )
    },
    {
      id: "async",
      title: "Asynchronous JavaScript",
      content: (
        <div>
          <h3>Async Programming</h3>
          <p>Handle operations that take time without blocking the main thread.</p>
          <CodeBlock code={codeExamples.async} language="javascript" />
          
          <h4>Async Patterns:</h4>
          <ul>
            <li><strong>Callbacks</strong>: Traditional async pattern</li>
            <li><strong>Promises</strong>: Modern async pattern with better error handling</li>
            <li><strong>Async/Await</strong>: Syntactic sugar for Promises</li>
            <li><strong>Promise.all</strong>: Handle multiple async operations</li>
          </ul>
        </div>
      )
    },
    {
      id: "es6",
      title: "ES6+ Features",
      content: (
        <div>
          <h3>Modern JavaScript</h3>
          <p>ECMAScript 2015 and later versions brought significant improvements.</p>
          <CodeBlock code={codeExamples.es6} language="javascript" />
          
          <h4>Key ES6+ Features:</h4>
          <ul>
            <li><strong>Destructuring</strong>: Extract values from arrays/objects</li>
            <li><strong>Spread Operator</strong>: Expand arrays/objects</li>
            <li><strong>Template Literals</strong>: String interpolation</li>
            <li><strong>Classes</strong>: Object-oriented programming syntax</li>
            <li><strong>Modules</strong>: Import/export functionality</li>
          </ul>
        </div>
      )
    },
    {
      id: "best-practices",
      title: "Best Practices",
      content: (
        <div>
          <h3>JavaScript Best Practices</h3>
          <CodeBlock code={codeExamples.bestPractices} language="javascript" />
          
          <h4>Code Quality Tips:</h4>
          <ul>
            <li>Use const/let instead of var</li>
            <li>Write descriptive variable and function names</li>
            <li>Use strict equality (===) over loose equality (==)</li>
            <li>Handle errors gracefully with try-catch</li>
            <li>Use modern array methods (map, filter, reduce)</li>
            <li>Implement proper error boundaries</li>
            <li>Write modular, reusable code</li>
          </ul>
        </div>
      )
    },
    {
      id: "libraries",
      title: "Popular Libraries",
      content: (
        <div>
          <h3>Essential JavaScript Libraries</h3>
          
          <h4>Frontend Frameworks:</h4>
          <ul>
            <li><strong>React</strong>: Component-based UI library</li>
            <li><strong>Vue.js</strong>: Progressive framework</li>
            <li><strong>Angular</strong>: Full-featured framework</li>
          </ul>
          
          <h4>Utility Libraries:</h4>
          <ul>
            <li><strong>Lodash</strong>: Utility functions</li>
            <li><strong>Moment.js</strong>: Date manipulation</li>
            <li><strong>Axios</strong>: HTTP client</li>
            <li><strong>D3.js</strong>: Data visualization</li>
          </ul>
          
          <h4>Development Tools:</h4>
          <ul>
            <li><strong>Webpack</strong>: Module bundler</li>
            <li><strong>Babel</strong>: JavaScript compiler</li>
            <li><strong>ESLint</strong>: Code linting</li>
            <li><strong>Prettier</strong>: Code formatting</li>
          </ul>
        </div>
      )
    },
    {
      id: "troubleshooting",
      title: "Debugging & Troubleshooting",
      content: (
        <div>
          <h3>JavaScript Debugging</h3>
          
          <h4>Debugging Techniques:</h4>
          <ul>
            <li><strong>Console Methods</strong>: console.log(), console.error(), console.table()</li>
            <li><strong>Debugger Statement</strong>: Pause execution with debugger;</li>
            <li><strong>Browser DevTools</strong>: Inspect variables, network, performance</li>
            <li><strong>Error Boundaries</strong>: Catch and handle React errors</li>
          </ul>
          
          <h4>Common Issues:</h4>
          <ul>
            <li><strong>Type Errors</strong>: Check variable types and conversions</li>
            <li><strong>Async Issues</strong>: Handle promises and async/await properly</li>
            <li><strong>Scope Problems</strong>: Understand variable scoping rules</li>
            <li><strong>Memory Leaks</strong>: Clean up event listeners and references</li>
          </ul>
          
          <h4>Performance Optimization:</h4>
          <ul>
            <li>Minimize DOM manipulations</li>
            <li>Use event delegation</li>
            <li>Implement debouncing and throttling</li>
            <li>Optimize loops and iterations</li>
            <li>Use proper data structures</li>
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
    <div className="javascript-notes">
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

export default JavaScriptNotes;