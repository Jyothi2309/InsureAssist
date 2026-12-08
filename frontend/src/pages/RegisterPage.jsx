import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './AuthPages.css';

export default function RegisterPage() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    mobileNumber: '',
    password: '',
    confirmPassword: '',
    categoryInterest: 'both',
    hasExistingPolicy: 'no',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedMessage, setSubmittedMessage] = useState(null);

  const validate = () => {
    const errs = {};

    if (!formData.fullName.trim()) {
      errs.fullName = 'Full Name is required.';
    } else if (formData.fullName.trim().length < 2) {
      errs.fullName = 'Full Name must be at least 2 characters.';
    }

    if (!formData.email.trim()) {
      errs.email = 'Email address is required.';
    } else if (!/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,})+$/.test(formData.email.trim())) {
      errs.email = 'Please enter a valid email address.';
    }

    if (!formData.mobileNumber.trim()) {
      errs.mobileNumber = 'Mobile number is required.';
    } else if (!/^[6-9]\d{9}$/.test(formData.mobileNumber.trim())) {
      errs.mobileNumber = 'Please enter a valid 10-digit Indian mobile number (e.g. 9876543210).';
    }

    if (!formData.password) {
      errs.password = 'Password is required.';
    } else if (formData.password.length < 6) {
      errs.password = 'Password must be at least 6 characters.';
    }

    if (formData.password !== formData.confirmPassword) {
      errs.confirmPassword = 'Passwords do not match.';
    }

    return errs;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
    if (apiError) {
      setApiError(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setSubmittedMessage(null);
      return;
    }

    setErrors({});
    setApiError(null);
    setIsSubmitting(true);

    try {
      await register({
        fullName: formData.fullName.trim(),
        email: formData.email.trim().toLowerCase(),
        mobileNumber: formData.mobileNumber.trim(),
        password: formData.password,
        confirmPassword: formData.confirmPassword,
        categoryInterest: formData.categoryInterest,
        hasExistingPolicy: formData.hasExistingPolicy,
      });

      const isPolicyHolder = formData.hasExistingPolicy === 'yes';
      setSubmittedMessage({
        type: 'success',
        text: isPolicyHolder
          ? `Account successfully created! Redirecting to record your existing policies...`
          : `Account successfully created! Redirecting to your dashboard...`,
      });

      setTimeout(() => {
        if (isPolicyHolder) {
          navigate('/profile?action=add-policy');
        } else {
          navigate('/dashboard');
        }
      }, 1200);
    } catch (err) {
      setApiError(err.message || 'Registration failed. Please try again.');
      setSubmittedMessage(null);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card auth-card-wide">
        <div className="auth-card-header">
          <div className="auth-icon-badge" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" className="auth-svg">
              <path
                d="M12 2L4 5v6.5C4 16.5 7.5 21 12 22c4.5-1 8-5.5 8-10.5V5l-8-3z"
                fill="#2563eb"
                fillOpacity="0.15"
                stroke="#2563eb"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="m9 12 2 2 4-4"
                stroke="#10b981"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <h2 className="auth-title">Create Your Account</h2>
          <p className="auth-subtitle">
            Personalize your health and crop insurance discovery.
          </p>
        </div>

        {apiError && <div className="auth-alert-box alert-error">{apiError}</div>}

        {submittedMessage && (
          <div className="auth-alert-box alert-success">{submittedMessage.text}</div>
        )}

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          {/* Full Name */}
          <div className="form-group">
            <label htmlFor="fullName" className="form-label">
              Full Name <span className="required-star">*</span>
            </label>
            <input
              id="fullName"
              type="text"
              name="fullName"
              placeholder="e.g. Rajesh Kumar"
              className={`form-input ${errors.fullName ? 'input-error' : ''}`}
              value={formData.fullName}
              onChange={handleChange}
              disabled={isSubmitting}
              autoComplete="name"
            />
            {errors.fullName && <span className="error-text">{errors.fullName}</span>}
          </div>

          {/* Email & Mobile Row */}
          <div className="form-row-2col">
            <div className="form-group">
              <label htmlFor="email" className="form-label">
                Email Address <span className="required-star">*</span>
              </label>
              <input
                id="email"
                type="email"
                name="email"
                placeholder="e.g. rajesh@example.com"
                className={`form-input ${errors.email ? 'input-error' : ''}`}
                value={formData.email}
                onChange={handleChange}
                disabled={isSubmitting}
                autoComplete="email"
              />
              {errors.email && <span className="error-text">{errors.email}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="mobileNumber" className="form-label">
                Mobile Number <span className="required-star">*</span>
              </label>
              <input
                id="mobileNumber"
                type="tel"
                name="mobileNumber"
                placeholder="10 digits (e.g. 9876543210)"
                maxLength={10}
                className={`form-input ${errors.mobileNumber ? 'input-error' : ''}`}
                value={formData.mobileNumber}
                onChange={handleChange}
                disabled={isSubmitting}
                autoComplete="tel"
              />
              {errors.mobileNumber && <span className="error-text">{errors.mobileNumber}</span>}
            </div>
          </div>

          {/* Password & Confirm Password Row */}
          <div className="form-row-2col">
            <div className="form-group">
              <label htmlFor="password" className="form-label">
                Password <span className="required-star">*</span>
              </label>
              <div className="password-input-wrapper">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  placeholder="Min. 6 characters"
                  className={`form-input ${errors.password ? 'input-error' : ''}`}
                  value={formData.password}
                  onChange={handleChange}
                  disabled={isSubmitting}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                  ) : (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>
              {errors.password && <span className="error-text">{errors.password}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="confirmPassword" className="form-label">
                Confirm Password <span className="required-star">*</span>
              </label>
              <div className="password-input-wrapper">
                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  placeholder="Re-enter password"
                  className={`form-input ${errors.confirmPassword ? 'input-error' : ''}`}
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  disabled={isSubmitting}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                >
                  {showConfirmPassword ? (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                  ) : (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>
              {errors.confirmPassword && (
                <span className="error-text">{errors.confirmPassword}</span>
              )}
            </div>
          </div>

          {/* Primary Area of Interest */}
          <div className="form-group">
            <label htmlFor="categoryInterest" className="form-label">
              Primary Area of Interest
            </label>
            <select
              id="categoryInterest"
              name="categoryInterest"
              className="form-select"
              value={formData.categoryInterest}
              onChange={handleChange}
              disabled={isSubmitting}
            >
              <option value="both">Both Health & Agricultural Insurance</option>
              <option value="health">Health Insurance (Family & Inpatient Care)</option>
              <option value="agriculture">Agricultural & Crop Insurance (Farming)</option>
            </select>
          </div>

          {/* Onboarding Status Selector */}
          <div className="form-group onboarding-selector-card">
            <label className="form-label font-bold">
              Do you already hold any existing health or crop insurance policies?
            </label>
            <div className="onboarding-options-grid">
              <label
                className={`onboarding-option-box ${
                  formData.hasExistingPolicy === 'yes' ? 'selected' : ''
                }`}
              >
                <input
                  type="radio"
                  name="hasExistingPolicy"
                  value="yes"
                  checked={formData.hasExistingPolicy === 'yes'}
                  onChange={handleChange}
                  disabled={isSubmitting}
                />
                <div className="option-content">
                  <span className="option-title">Yes, I hold existing policies</span>
                  <span className="option-desc">
                    Record policies to track renewal timelines and claim checklists.
                  </span>
                </div>
              </label>

              <label
                className={`onboarding-option-box ${
                  formData.hasExistingPolicy === 'no' ? 'selected' : ''
                }`}
              >
                <input
                  type="radio"
                  name="hasExistingPolicy"
                  value="no"
                  checked={formData.hasExistingPolicy === 'no'}
                  onChange={handleChange}
                  disabled={isSubmitting}
                />
                <div className="option-content">
                  <span className="option-title">No, I am exploring policies</span>
                  <span className="option-desc">
                    Discover suitable schemes, compare options, and assess eligibility.
                  </span>
                </div>
              </label>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-auth-submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Creating Your Account...' : 'Complete Account Registration'}
          </button>
        </form>

        <div className="auth-card-footer">
          <p>
            Already have an account?{' '}
            <Link to="/login" className="auth-switch-link">
              Sign In Instead
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
