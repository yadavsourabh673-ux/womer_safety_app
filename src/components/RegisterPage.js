import React, { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faUser, faEnvelope, faLock, faPhone, faMapMarkerAlt, faDroplet, faUserPlus, faArrowRight } from '@fortawesome/free-solid-svg-icons';
import '../styles/Auth.css';

const RegisterPage = ({ onRegister, onSkip, onSwitchToLogin }) => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    address: '',
    bloodGroup: '',
    emergencyContact1: '',
    emergencyContact2: ''
  });
  
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);

  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateStep1 = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }
    
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }
    
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep2 = () => {
    const newErrors = {};
    
    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (!/^\d{10}$/.test(formData.phone.replace(/\D/g, ''))) {
      newErrors.phone = 'Phone number must be 10 digits';
    }
    
    if (!formData.address.trim()) {
      newErrors.address = 'Address is required';
    }
    
    if (!formData.bloodGroup) {
      newErrors.bloodGroup = 'Blood group is required';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep3 = () => {
    const newErrors = {};
    
    if (!formData.emergencyContact1.trim()) {
      newErrors.emergencyContact1 = 'At least one emergency contact is required';
    } else if (!/^\d{10}$/.test(formData.emergencyContact1.replace(/\D/g, ''))) {
      newErrors.emergencyContact1 = 'Phone number must be 10 digits';
    }
    
    if (formData.emergencyContact2 && !/^\d{10}$/.test(formData.emergencyContact2.replace(/\D/g, ''))) {
      newErrors.emergencyContact2 = 'Phone number must be 10 digits';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (step === 1 && validateStep1()) {
      setStep(2);
    } else if (step === 2 && validateStep2()) {
      setStep(3);
    }
  };

  const handleBack = () => {
    setStep(step - 1);
    setErrors({});
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateStep3()) {
      // Save user data
      const userData = {
        ...formData,
        registeredAt: new Date().toISOString()
      };
      localStorage.setItem('userData', JSON.stringify(userData));
      onRegister(userData);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-background">
        <div className="gradient-orb orb-1"></div>
        <div className="gradient-orb orb-2"></div>
        <div className="gradient-orb orb-3"></div>
      </div>
      
      <div className="auth-content">
        <div className="auth-card">
          <div className="auth-header">
            <div className="logo-container">
              <div className="logo-shield">
                <FontAwesomeIcon icon={faUserPlus} />
              </div>
            </div>
            <h1 className="auth-title">Create Account</h1>
            <p className="auth-subtitle">Join us to stay safe and protected</p>
          </div>

          {/* Progress Indicator */}
          <div className="progress-container">
            <div className="progress-steps">
              <div className={`progress-step ${step >= 1 ? 'active' : ''} ${step > 1 ? 'completed' : ''}`}>
                <div className="step-circle">1</div>
                <span className="step-label">Account</span>
              </div>
              <div className={`progress-line ${step > 1 ? 'active' : ''}`}></div>
              <div className={`progress-step ${step >= 2 ? 'active' : ''} ${step > 2 ? 'completed' : ''}`}>
                <div className="step-circle">2</div>
                <span className="step-label">Profile</span>
              </div>
              <div className={`progress-line ${step > 2 ? 'active' : ''}`}></div>
              <div className={`progress-step ${step >= 3 ? 'active' : ''}`}>
                <div className="step-circle">3</div>
                <span className="step-label">Emergency</span>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            {/* Step 1: Basic Info */}
            {step === 1 && (
              <div className="form-step animate-slide-in">
                <div className="form-group">
                  <label htmlFor="name">
                    <FontAwesomeIcon icon={faUser} /> Full Name
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    className={errors.name ? 'error' : ''}
                  />
                  {errors.name && <span className="error-message">{errors.name}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="email">
                    <FontAwesomeIcon icon={faEnvelope} /> Email Address
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="your.email@example.com"
                    className={errors.email ? 'error' : ''}
                  />
                  {errors.email && <span className="error-message">{errors.email}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="password">
                    <FontAwesomeIcon icon={faLock} /> Password
                  </label>
                  <div className="password-input-wrapper">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      id="password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Create a strong password"
                      className={errors.password ? 'error' : ''}
                    />
                    <button
                      type="button"
                      className="toggle-password"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? '👁️' : '👁️‍🗨️'}
                    </button>
                  </div>
                  {errors.password && <span className="error-message">{errors.password}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="confirmPassword">
                    <FontAwesomeIcon icon={faLock} /> Confirm Password
                  </label>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    id="confirmPassword"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="Re-enter your password"
                    className={errors.confirmPassword ? 'error' : ''}
                  />
                  {errors.confirmPassword && <span className="error-message">{errors.confirmPassword}</span>}
                </div>

                <button type="button" onClick={handleNext} className="btn-primary btn-animated">
                  Next Step <FontAwesomeIcon icon={faArrowRight} />
                </button>
              </div>
            )}

            {/* Step 2: Profile Info */}
            {step === 2 && (
              <div className="form-step animate-slide-in">
                <div className="form-group">
                  <label htmlFor="phone">
                    <FontAwesomeIcon icon={faPhone} /> Phone Number
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="10-digit mobile number"
                    className={errors.phone ? 'error' : ''}
                  />
                  {errors.phone && <span className="error-message">{errors.phone}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="address">
                    <FontAwesomeIcon icon={faMapMarkerAlt} /> Address
                  </label>
                  <textarea
                    id="address"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="Your current address"
                    rows="3"
                    className={errors.address ? 'error' : ''}
                  />
                  {errors.address && <span className="error-message">{errors.address}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="bloodGroup">
                    <FontAwesomeIcon icon={faDroplet} /> Blood Group
                  </label>
                  <select
                    id="bloodGroup"
                    name="bloodGroup"
                    value={formData.bloodGroup}
                    onChange={handleChange}
                    className={errors.bloodGroup ? 'error' : ''}
                  >
                    <option value="">Select your blood group</option>
                    {bloodGroups.map(group => (
                      <option key={group} value={group}>{group}</option>
                    ))}
                  </select>
                  {errors.bloodGroup && <span className="error-message">{errors.bloodGroup}</span>}
                </div>

                <div className="form-actions">
                  <button type="button" onClick={handleBack} className="btn-secondary">
                    Back
                  </button>
                  <button type="button" onClick={handleNext} className="btn-primary btn-animated">
                    Next Step <FontAwesomeIcon icon={faArrowRight} />
                  </button>
                </div>
              </div>
            )}

            {/* Step 3: Emergency Contacts */}
            {step === 3 && (
              <div className="form-step animate-slide-in">
                <div className="emergency-info">
                  <p>Add emergency contacts who will be notified in case of an emergency</p>
                </div>

                <div className="form-group">
                  <label htmlFor="emergencyContact1">
                    <FontAwesomeIcon icon={faPhone} /> Emergency Contact 1 *
                  </label>
                  <input
                    type="tel"
                    id="emergencyContact1"
                    name="emergencyContact1"
                    value={formData.emergencyContact1}
                    onChange={handleChange}
                    placeholder="Primary emergency contact number"
                    className={errors.emergencyContact1 ? 'error' : ''}
                  />
                  {errors.emergencyContact1 && <span className="error-message">{errors.emergencyContact1}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="emergencyContact2">
                    <FontAwesomeIcon icon={faPhone} /> Emergency Contact 2 (Optional)
                  </label>
                  <input
                    type="tel"
                    id="emergencyContact2"
                    name="emergencyContact2"
                    value={formData.emergencyContact2}
                    onChange={handleChange}
                    placeholder="Secondary emergency contact number"
                    className={errors.emergencyContact2 ? 'error' : ''}
                  />
                  {errors.emergencyContact2 && <span className="error-message">{errors.emergencyContact2}</span>}
                </div>

                <div className="form-actions">
                  <button type="button" onClick={handleBack} className="btn-secondary">
                    Back
                  </button>
                  <button type="submit" className="btn-primary btn-animated">
                    Complete Registration <FontAwesomeIcon icon={faUserPlus} />
                  </button>
                </div>
              </div>
            )}
          </form>

          <div className="auth-footer">
            <div className="auth-divider">
              <span>Already have an account?</span>
            </div>
            <button onClick={onSwitchToLogin} className="btn-secondary btn-switch">
              Login to Your Account
            </button>
            <button onClick={onSkip} className="skip-link">
              Skip for now and explore as guest →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;