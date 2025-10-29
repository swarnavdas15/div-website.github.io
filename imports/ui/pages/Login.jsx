import React, { useState } from "react";
import { Meteor } from 'meteor/meteor';
import "../styles/pages/registration.css";

export default function Login({ closeModal, openRegistration }) {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    console.log('Login attempt with email:', email);
    
    Meteor.loginWithPassword(email, password, (err) => {
      if (err) {
        console.error('Login error:', err);
        setError(err.reason || 'Login failed. Please check your credentials.');
      } else {
        console.log('Login successful!');
        
        // Wait a moment for user profile to be fully loaded
        setTimeout(() => {
          const user = Meteor.user();
          console.log('User after login:', user);
          console.log('User profile:', user?.profile);
          console.log('User role:', user?.profile?.role);
          
          // Navbar update
          localStorage.setItem('authToken', 'userLoggedIn');
          window.dispatchEvent(new Event('storage'));

          // Close modal and redirect based on role
          closeModal();
          
          if (user && user.profile && user.profile.role === 'admin') {
            console.log('Admin login detected - redirecting to admin');
            window.location.href = '#admin';
          } else {
            console.log('Regular user login - redirecting to member');
            window.location.href = '#member';
          }
        }, 100);
      }
    });
  };

  return (
    <div id="login" className="registration-container">
      <div className="registration-image">
        <img
          src="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1471&q=80"
          alt="Login"
        />
      </div>

      <div className="registration-box">
        <div className="registration-header">
          <button className="close-modal" onClick={closeModal}>×</button>
          <h1>Welcome Back</h1>
          <p>Sign in to your account.</p>
        </div>

        <form className="registration-form" onSubmit={handleSubmit}>
          {error && <div className="error-message">{error}</div>}

          <label>
            <span>Email Address</span>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>

          <label>
            <span>Password</span>
            <div className="password-field">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="toggle-password"
              >
                {showPassword ? "🙈" : "👁️"}
              </button>
            </div>
          </label>

          <button type="submit" className="register-button">
            Sign In
          </button>
        </form>

        <div className="divider">
          <span>Or continue with</span>
        </div>

        <div className="social-buttons">
          <button className="social-btn google">
            <img
              src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/google/google-original.svg"
              alt="Google"
            />
          </button>
          <button className="social-btn github">
            <img
              src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/github/github-original.svg"
              alt="GitHub"
            />
          </button>
          <button className="social-btn linkedin">
            <img
              src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/linkedin/linkedin-original.svg"
              alt="LinkedIn"
            />
          </button>
        </div>

        <p className="terms">
          Forgot your password? <a href="#">Reset it</a>
        </p>

        <p className="login-link">
          Don't have an account?{" "}
          <a
            href="#login"
            onClick={(e) => {
              e.preventDefault();
              closeModal();
              openRegistration();
            }}
          >
            Sign up
          </a>
        </p>
      </div>
    </div>
  );
}
