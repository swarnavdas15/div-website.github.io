import React, { useState } from "react";
import CodeBlock from "../../components/CodeBlock";

const PythonNotes = ({ searchTerm = "" }) => {
  const [theme, setTheme] = useState('light');

  const codeExamples = {
    basic: `# Basic Python syntax
name = "Python"
version = 3.10
is_dynamic = True

print(f"Welcome to {name} {version}!")`,
    
    functions: `# Function definition and usage
def greet_user(name, age=None):
    """Greet a user with optional age"""
    if age:
        return f"Hello {name}, you are {age} years old!"
    else:
        return f"Hello {name}!"

# Usage examples
print(greet_user("Alice"))
print(greet_user("Bob", 25))`,
    
    classes: `# Class definition and inheritance
class Animal:
    def __init__(self, name, species):
        self.name = name
        self.species = species
    
    def make_sound(self):
        return "Some generic sound"

class Dog(Animal):
    def __init__(self, name):
        super().__init__(name, "Dog")
    
    def make_sound(self):
        return "Woof! Woof!"

# Usage
my_dog = Dog("Buddy")
print(f"{my_dog.name} says: {my_dog.make_sound()}")`,
    
    lists: `# List operations
fruits = ["apple", "banana", "cherry"]
numbers = [1, 2, 3, 4, 5]

# List methods
fruits.append("orange")
fruits.remove("banana")
print(f"Fruits: {fruits}")

# List comprehensions
squared = [x**2 for x in numbers]
evens = [x for x in numbers if x % 2 == 0]
print(f"Squared: {squared}")
print(f"Evens: {evens}")`,
    
    dictionaries: `# Dictionary operations
person = {
    "name": "John",
    "age": 30,
    "city": "New York"
}

# Accessing and modifying
print(person["name"])
person["email"] = "john@email.com"
print(person.keys())
print(person.values())`,
    
    errorHandling: `# Exception handling
def divide_numbers(a, b):
    try:
        result = a / b
        return result
    except ZeroDivisionError:
        return "Cannot divide by zero!"
    except TypeError:
        return "Invalid input types!"
    finally:
        print("Division attempt completed")

print(divide_numbers(10, 2))
print(divide_numbers(10, 0))`
  };

  const sections = [
    {
      id: "basics",
      title: "Python Basics",
      content: (
        <div>
          <h3>Variables and Data Types</h3>
          <p>Python is dynamically typed, meaning you don't need to declare variable types explicitly.</p>
          <CodeBlock code={codeExamples.basic} language="python" />
          
          <h4>Common Data Types:</h4>
          <ul>
            <li><strong>int</strong>: Integer numbers (42, -17)</li>
            <li><strong>float</strong>: Decimal numbers (3.14, -0.5)</li>
            <li><strong>str</strong>: Strings ("Hello", 'World')</li>
            <li><strong>bool</strong>: Boolean (True, False)</li>
            <li><strong>list</strong>: Ordered mutable collections [1, 2, 3]</li>
            <li><strong>dict</strong>: Key-value pairs {"{key: value}"}</li>
          </ul>
        </div>
      )
    },
    {
      id: "functions",
      title: "Functions",
      content: (
        <div>
          <h3>Function Definition</h3>
          <p>Functions are reusable blocks of code that perform specific tasks.</p>
          <CodeBlock code={codeExamples.functions} language="python" />
          
          <h4>Function Features:</h4>
          <ul>
            <li>Default parameters</li>
            <li>Keyword arguments</li>
            <li>Variable arguments (*args, **kwargs)</li>
            <li>Lambda functions</li>
            <li>Decorators</li>
          </ul>
        </div>
      )
    },
    {
      id: "oop",
      title: "Object-Oriented Programming",
      content: (
        <div>
          <h3>Classes and Objects</h3>
          <p>Python supports object-oriented programming with classes and inheritance.</p>
          <CodeBlock code={codeExamples.classes} language="python" />
          
          <h4>OOP Concepts:</h4>
          <ul>
            <li><strong>Encapsulation</strong>: Bundle data and methods</li>
            <li><strong>Inheritance</strong>: Create new classes from existing ones</li>
            <li><strong>Polymorphism</strong>: Same interface, different implementations</li>
            <li><strong>Abstraction</strong>: Hide complex implementation details</li>
          </ul>
        </div>
      )
    },
    {
      id: "collections",
      title: "Data Structures",
      content: (
        <div>
          <h3>Lists and List Comprehensions</h3>
          <CodeBlock code={codeExamples.lists} language="python" />
          
          <h3>Dictionaries</h3>
          <CodeBlock code={codeExamples.dictionaries} language="python" />
          
          <h4>Other Important Collections:</h4>
          <ul>
            <li><strong>Tuples</strong>: Immutable ordered collections</li>
            <li><strong>Sets</strong>: Unordered unique elements</li>
            <li><strong>Strings</strong>: Text data with many useful methods</li>
          </ul>
        </div>
      )
    },
    {
      id: "error-handling",
      title: "Error Handling",
      content: (
        <div>
          <h3>Exception Handling</h3>
          <p>Proper error handling makes your code more robust and user-friendly.</p>
          <CodeBlock code={codeExamples.errorHandling} language="python" />
          
          <h4>Common Exceptions:</h4>
          <ul>
            <li><strong>ZeroDivisionError</strong>: Division by zero</li>
            <li><strong>TypeError</strong>: Wrong data type operation</li>
            <li><strong>KeyError</strong>: Dictionary key not found</li>
            <li><strong>IndexError</strong>: List index out of range</li>
            <li><strong>FileNotFoundError</strong>: File doesn't exist</li>
          </ul>
        </div>
      )
    },
    {
      id: "libraries",
      title: "Popular Libraries",
      content: (
        <div>
          <h3>Essential Python Libraries</h3>
          
          <h4>Data Science:</h4>
          <ul>
            <li><strong>pandas</strong>: Data manipulation and analysis</li>
            <li><strong>numpy</strong>: Numerical computing</li>
            <li><strong>matplotlib</strong>: Data visualization</li>
            <li><strong>scikit-learn</strong>: Machine learning</li>
          </ul>
          
          <h4>Web Development:</h4>
          <ul>
            <li><strong>Django</strong>: Full-stack web framework</li>
            <li><strong>Flask</strong>: Lightweight web framework</li>
            <li><strong>FastAPI</strong>: Modern async web framework</li>
          </ul>
          
          <h4>Other Useful Libraries:</h4>
          <ul>
            <li><strong>requests</strong>: HTTP library</li>
            <li><strong>datetime</strong>: Date and time handling</li>
            <li><strong>json</strong>: JSON data processing</li>
            <li><strong>os</strong>: Operating system interface</li>
          </ul>
        </div>
      )
    },
    {
      id: "best-practices",
      title: "Best Practices",
      content: (
        <div>
          <h3>Python Best Practices</h3>
          
          <h4>Code Style (PEP 8):</h4>
          <ul>
            <li>Use 4 spaces for indentation</li>
            <li>Limit lines to 79 characters</li>
            <li>Use meaningful variable names</li>
            <li>Add docstrings to functions and classes</li>
            <li>Follow naming conventions</li>
          </ul>
          
          <h4>Performance Tips:</h4>
          <ul>
            <li>Use list comprehensions when appropriate</li>
            <li>Prefer built-in functions over custom implementations</li>
            <li>Use generators for large datasets</li>
            <li>Avoid global variables</li>
          </ul>
          
          <h4>Security:</h4>
          <ul>
            <li>Validate input data</li>
            <li>Use parameterized queries for databases</li>
            <li>Keep dependencies updated</li>
            <li>Use environment variables for secrets</li>
          </ul>
        </div>
      )
    },
    {
      id: "troubleshooting",
      title: "Troubleshooting",
      content: (
        <div>
          <h3>Common Issues and Solutions</h3>
          
          <h4>Import Errors:</h4>
          <ul>
            <li>Check if the module is installed: <code>pip list</code></li>
            <li>Install missing packages: <code>pip install package_name</code></li>
            <li>Verify Python path and environment</li>
          </ul>
          
          <h4>Performance Issues:</h4>
          <ul>
            <li>Profile code with <code>cProfile</code></li>
            <li>Use timeit for micro-benchmarks</li>
            <li>Consider algorithmic optimizations</li>
          </ul>
          
          <h4>Debugging Techniques:</h4>
          <ul>
            <li>Use print statements strategically</li>
            <li>Use debugger: <code>pdb.set_trace()</code></li>
            <li>IDE debugging features</li>
            <li>Logging for production issues</li>
          </ul>
        </div>
      )
    }
  ];

  // Filter sections based on search term
  const filteredSections = searchTerm 
    ? sections.filter(section => 
        section.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        section.content.props.children.props.children.some(child => 
          typeof child === 'string' && child.toLowerCase().includes(searchTerm.toLowerCase())
        )
      )
    : sections;

  return (
    <div className="python-notes">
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

export default PythonNotes;