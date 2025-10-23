import React, { useState } from "react";
import { Meteor } from 'meteor/meteor';
import "../styles/pages/registration.css";

export default function Registration({ closeModal, openLogin }) {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    collegeName: ''
  });
  const [error, setError] = useState('');

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    const memberData = {
      name: formData.name,
      email: formData.email,
      password: formData.password,
      collegeName: formData.collegeName
    };

    // Create user account first
    Accounts.createUser({
      email: memberData.email,
      password: memberData.password,
      profile: {
        name: memberData.name,
      }
    }, (err) => {
      if (err) {
        setError(err.reason || 'Registration failed');
      } else {
        // After user account is created, create member record
        Meteor.call('members.create', memberData, (memberErr, memberResult) => {
          if (memberErr) {
            setError(memberErr.reason || 'Member creation failed');
          } else {
            alert('Your application is under process');
            closeModal();
          }
        });
      }
    });
  };

  return (
    <div id="register" className="registration-container">
      <div className="registration-image">
        <img src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1471&q=80" alt="Registration" />
      </div>
      <div className="registration-box">
        <div className="registration-header">
          <button className="close-modal" onClick={closeModal}>×</button>
          <h1>Create an Account</h1>
          <p>Get started with your new account.</p>
        </div>

        <form className="registration-form" onSubmit={handleSubmit}>
          {error && <div className="error-message">{error}</div>}

          <label>
            <span>Full Name</span>
            <input
              type="text"
              name="name"
              placeholder="Enter your full name"
              value={formData.name}
              onChange={handleInputChange}
              required
            />
          </label>

          <label>
            <span>Email Address</span>
            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleInputChange}
              required
            />
          </label>

          <label>
            <span>College Name</span>
            <input
              type="text"
              name="collegeName"
              placeholder="Enter your college name"
              value={formData.collegeName}
              onChange={handleInputChange}
            />
          </label>



          <label>
            <span>Password</span>
            <div className="password-field">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleInputChange}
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

          <label>
            <span>Confirm Password</span>
            <div className="password-field">
              <input
                type={showConfirmPassword ? "text" : "password"}
                name="confirmPassword"
                placeholder="Confirm your password"
                value={formData.confirmPassword}
                onChange={handleInputChange}
                required
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="toggle-password"
              >
                {showConfirmPassword ? "🙈" : "👁️"}
              </button>
            </div>
          </label>

          <button type="submit" className="register-button">
            Sign Up
          </button>
        </form>

        <div className="divider">
          <span>Or continue with</span>
        </div>

        <div className="social-buttons">
          <button className="social-btn google">
            <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/google/google-original.svg" alt="Google" />
          </button>
          <button className="social-btn github">
            <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/github/github-original.svg" alt="GitHub" />
          </button>
          <button className="social-btn linkedin">
            <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/linkedin/linkedin-original.svg" alt="LinkedIn" />
          </button>
        </div>

        <p className="terms">
          By signing up, you agree to our{" "}
          <a href="#">Terms & Conditions</a> and{" "}
          <a href="#">Privacy Policy</a>.
        </p>

        <p className="login-link">
          Already have an account? <a href="#login" onClick={(e) => { e.preventDefault(); closeModal(); openLogin(); }}>Log in</a>
        </p>
      </div>
    </div>
  );
}
