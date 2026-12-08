import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './HomePage.css';

export default function HomePage() {
  const { user, loading } = useAuth();
  const [bannerDismissed, setBannerDismissed] = useState(false);

  const showOnboardingBanner =
    user &&
    user.hasExistingPolicy === 'yes' &&
    (!user.existingPolicies || user.existingPolicies.length === 0) &&
    !bannerDismissed;

  return (
    <div className="home-page">
      {/* Onboarding Notification Banner */}
      {showOnboardingBanner && (
        <aside className="onboarding-banner-wrapper" aria-label="Policy Onboarding Notification">
          <div className="container onboarding-banner-card">
            <div className="onboarding-banner-content">
              <span className="onboarding-banner-icon">📋</span>
              <div>
                <h2 className="onboarding-banner-title">
                  Welcome, {user.fullName}! Complete your policy portfolio
                </h2>
                <p className="onboarding-banner-desc">
                  You indicated that you hold existing insurance policies. Record their details to track renewals and claim preparation checklists.
                </p>
              </div>
            </div>
            <div className="onboarding-banner-actions">
              <Link to="/profile?action=add-policy" className="btn btn-primary btn-sm">
                + Record Policy Details
              </Link>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setBannerDismissed(true)}
              >
                Dismiss
              </button>
            </div>
          </div>
        </aside>
      )}

      {/* 1. HERO SECTION (Concise & Focused) */}
      <section className="hero-section">
        <div className="container hero-container">
          <div className="hero-content">
            <div className="hero-trust-badge-group">
              <span className="hero-trust-tag">
                <span className="trust-dot"></span>
                <span>Independent Decision Support</span>
              </span>
              <span className="hero-verified-tag">
                <span>🏛️ Official Portals Linked</span>
              </span>
            </div>

            <h1 className="hero-title">
              Understand Insurance. <br />
              <span className="hero-title-highlight">Make Confident Decisions.</span>
            </h1>

            <p className="hero-subtitle">
              InsureAssist simplifies health and agricultural insurance through objective policy discovery, preliminary eligibility assessment, side-by-side comparison, and personalized guidance.
            </p>

            <div className="hero-cta-group">
              <a href="#insurance-categories" className="btn btn-primary btn-lg">
                Explore Policies ↓
              </a>
              {user ? (
                <Link to="/dashboard" className="btn btn-outline btn-lg">
                  <span>Go to Dashboard →</span>
                </Link>
              ) : (
                <Link to="/register" className="btn btn-outline btn-lg">
                  <span>Create Free Profile →</span>
                </Link>
              )}
            </div>

            <div className="hero-highlights-strip">
              <div className="strip-item">
                <span className="strip-icon">✓</span>
                <span>Verified Statutory Data</span>
              </div>
              <div className="strip-item">
                <span className="strip-icon">✓</span>
                <span>Plain-Language Terms</span>
              </div>
              <div className="strip-item">
                <span className="strip-icon">✓</span>
                <span>Zero Sales Bias</span>
              </div>
            </div>
          </div>

          {/* Right-Side Summary Card */}
          <div className="hero-card-wrapper">
            {loading ? (
              <div className="help-summary-card card-loading-skeleton" aria-busy="true">
                <div className="skeleton-badge-row">
                  <div className="skeleton-shimmer skeleton-badge"></div>
                </div>
                <div className="skeleton-shimmer skeleton-title"></div>
                <div className="skeleton-shimmer skeleton-intro"></div>
              </div>
            ) : user ? (
              <div className="help-summary-card authenticated-welcome-card">
                <div className="card-badge-row">
                  <span className="badge badge-primary">Personalised Workspace</span>
                  <span className="badge badge-verified">Active Member</span>
                </div>

                <div className="auth-welcome-header">
                  <div className="auth-welcome-avatar">
                    {user.fullName ? user.fullName.charAt(0).toUpperCase() : 'U'}
                  </div>
                  <div className="auth-welcome-text">
                    <h3 className="help-card-title">Welcome back, {user.fullName}!</h3>
                    <p className="auth-user-greeting">
                      Interest: <strong>{user.categoryInterest === 'health' ? 'Health Insurance' : user.categoryInterest === 'agriculture' ? 'Agricultural Insurance' : 'Health & Agriculture'}</strong>
                    </p>
                  </div>
                </div>

                <p className="help-card-intro">
                  Access tailored policy recommendations, manage your recorded portfolio, and prepare enrollment or claim documents.
                </p>

                <div className="auth-welcome-actions">
                  <Link to="/dashboard" className="btn btn-primary btn-block">
                    Open My Personalised Dashboard →
                  </Link>
                  <Link to="/profile" className="btn btn-outline btn-block mt-2">
                    Manage Profile &amp; Existing Policies
                  </Link>
                </div>
              </div>
            ) : (
              <div className="help-summary-card visitor-guidance-card">
                <div className="card-badge-row">
                  <span className="badge badge-primary">Guiding Principles</span>
                  <span className="badge badge-verified">100% Free &amp; Unbiased</span>
                </div>

                <h3 className="help-card-title">How InsureAssist Empowers You</h3>
                <p className="help-card-intro">
                  An objective decision-support platform designed to help you navigate policies without commercial pressure.
                </p>

                <div className="help-benefits-list">
                  <div className="help-benefit-item">
                    <div className="benefit-icon-box box-blue"><span>🔍</span></div>
                    <div className="benefit-text">
                      <h4 className="benefit-title">1. Clear Discovery</h4>
                      <p className="benefit-desc">Compare coverage limits, premiums, and subsidies in plain language.</p>
                    </div>
                  </div>
                  <div className="help-benefit-item">
                    <div className="benefit-icon-box box-teal"><span>⚡</span></div>
                    <div className="benefit-text">
                      <h4 className="benefit-title">2. Eligibility Checks</h4>
                      <p className="benefit-desc">Evaluate preliminary criteria for government schemes like PM-JAY and PMFBY.</p>
                    </div>
                  </div>
                  <div className="help-benefit-item">
                    <div className="benefit-icon-box box-emerald"><span>📋</span></div>
                    <div className="benefit-text">
                      <h4 className="benefit-title">3. Actionable Guidance</h4>
                      <p className="benefit-desc">Verified checklists for cashless admissions, 72-hr crop loss, and claims.</p>
                    </div>
                  </div>
                </div>

                <div className="help-card-footer">
                  <Link to="/register" className="btn btn-primary btn-block">
                    Get Started Free →
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 2. TWO COMPACT CATEGORY CARDS */}
      <section className="categories-section" id="insurance-categories">
        <div className="container">
          <div className="section-header text-center">
            <div className="section-subtitle-tag">
              <span className="badge badge-primary">Insurance Sectors</span>
            </div>
            <h2 className="section-title">Core Insurance Categories</h2>
            <p className="section-desc">
              Select a sector to explore verified policies, check preliminary eligibility, and compare options.
            </p>
          </div>

          <div className="category-cards-grid">
            {/* Health Card */}
            <div className="category-card category-card-health">
              <div className="category-card-top">
                <div className="category-icon-wrapper health-icon-bg">
                  <span className="category-icon">🩺</span>
                </div>
                <div className="category-meta">
                  <span className="badge badge-health">Health Protection</span>
                  <span className="category-tagline">Individual &amp; Family Care</span>
                </div>
              </div>

              <h3 className="category-title">Health Insurance</h3>
              <p className="category-description">
                Explore government safety nets like Ayushman Bharat (PM-JAY) and IRDAI standard retail plans with verified cashless hospital terms and clear waiting period rules.
              </p>

              <div className="category-action">
                <Link to="/health" className="btn btn-health btn-block">
                  Explore Health Policies →
                </Link>
              </div>
            </div>

            {/* Agriculture Card */}
            <div className="category-card category-card-agri">
              <div className="category-card-top">
                <div className="category-icon-wrapper agri-icon-bg">
                  <span className="category-icon">🌾</span>
                </div>
                <div className="category-meta">
                  <span className="badge badge-agri">Agricultural Security</span>
                  <span className="category-tagline">Farmers &amp; Rural Livelihoods</span>
                </div>
              </div>

              <h3 className="category-title">Agricultural Insurance</h3>
              <p className="category-description">
                Protect crops against adverse weather and natural calamities under PMFBY and weather-index schemes with subsidized farmer contributions and statutory 72-hour loss intimation.
              </p>

              <div className="category-action">
                <Link to="/agriculture" className="btn btn-agri btn-block">
                  Explore Agricultural Schemes →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. PERSONALISED ASSISTANCE & THE USER JOURNEY (CRITICAL NAVIGATION FIX) */}
      <section className="how-it-works-section" id="user-journey">
        <div className="container">
          <div className="section-header text-center">
            <div className="section-subtitle-tag">
              <span className="badge badge-primary">Guided Decision Support</span>
            </div>
            <h2 className="section-title">The InsureAssist User Journey</h2>
            <p className="section-desc">
              Each step guides you toward its specific destination—empowering you to explore, evaluate, compare, and receive personalised assistance.
            </p>
          </div>

          <div className="journey-flow-grid">
            {/* Step 1: Discover Policies -> Distinct Choice: Health vs Agriculture */}
            <div className="journey-card">
              <div className="journey-step-badge">Step 1</div>
              <div className="journey-icon">🔍</div>
              <h4 className="journey-title">Discover Policies</h4>
              <p className="journey-text">
                Browse verified health or agricultural insurance schemes with plain-language terms.
              </p>
              <div className="journey-action-group">
                <Link to="/health" className="journey-sublink health-sublink" title="Explore Health Policies">
                  🩺 Health
                </Link>
                <Link to="/agriculture" className="journey-sublink agri-sublink" title="Explore Agricultural Schemes">
                  🌾 Agriculture
                </Link>
              </div>
            </div>

            {/* Step 2: Share Requirements -> Profile or Registration */}
            <div className="journey-card">
              <div className="journey-step-badge">Step 2</div>
              <div className="journey-icon">📝</div>
              <h4 className="journey-title">Share Requirements</h4>
              <p className="journey-text">
                Provide basic details to receive tailored scheme recommendations.
              </p>
              <div className="journey-action-group">
                {user ? (
                  <Link to="/profile" className="journey-link" title="Update profile and interests">
                    Manage Profile &amp; Needs →
                  </Link>
                ) : (
                  <Link to="/register" className="journey-link" title="Create a profile to share requirements">
                    Set Up Profile →
                  </Link>
                )}
              </div>
            </div>

            {/* Step 3: Check Eligibility -> Direct Statutory Assessment */}
            <div className="journey-card">
              <div className="journey-step-badge">Step 3</div>
              <div className="journey-icon">⚡</div>
              <h4 className="journey-title">Check Eligibility</h4>
              <p className="journey-text">
                Assess preliminary eligibility criteria for government-backed safety nets.
              </p>
              <div className="journey-action-group">
                <Link to="/policies/pmjay#eligibility" className="journey-sublink health-sublink" title="PM-JAY Eligibility Assessment">
                  🩺 PM-JAY
                </Link>
                <Link to="/policies/pmfby#eligibility" className="journey-sublink agri-sublink" title="PMFBY Crop Scheme Eligibility">
                  🌾 PMFBY
                </Link>
              </div>
            </div>

            {/* Step 4: Compare Policies -> Compare Page */}
            <div className="journey-card">
              <div className="journey-step-badge">Step 4</div>
              <div className="journey-icon">⚖️</div>
              <h4 className="journey-title">Compare Policies</h4>
              <p className="journey-text">
                Compare coverage limits, premiums, deductibles, and waiting periods side-by-side.
              </p>
              <div className="journey-action-group">
                <Link to="/compare" className="journey-link" title="Open Policy Comparison Matrix">
                  Compare Side-by-Side →
                </Link>
              </div>
            </div>

            {/* Step 5: Get Guidance -> Personalised Dashboard / Sign In */}
            <div className="journey-card">
              <div className="journey-step-badge">Step 5</div>
              <div className="journey-icon">🛡️</div>
              <h4 className="journey-title">Get Guidance</h4>
              <p className="journey-text">
                Step-by-step document checklists for enrollment, renewal, and claims.
              </p>
              <div className="journey-action-group">
                {user ? (
                  <Link to="/dashboard" className="journey-link" title="Access enrollment and claim guidance">
                    Guidance Dashboard →
                  </Link>
                ) : (
                  <Link to="/login" className="journey-link" title="Sign in to access guidance">
                    Sign In for Guidance →
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. TRUST & OFFICIAL PORTALS STRIP (Compact) */}
      <section className="trust-section">
        <div className="container">
          <div className="trust-strip-card">
            <div className="trust-strip-header">
              <span className="badge badge-verified">Direct Statutory Access</span>
              <h3 className="trust-strip-title">Official Government &amp; Regulatory Portals</h3>
              <p className="trust-strip-subtitle">
                InsureAssist provides independent guidance with direct links to verified public authorities:
              </p>
            </div>

            <div className="portals-grid-compact">
              <a href="https://pmjay.gov.in/" target="_blank" rel="noopener noreferrer" className="portal-pill">
                <span className="portal-pill-icon">🏛️</span>
                <span className="portal-pill-name">PM-JAY (pmjay.gov.in)</span>
                <span className="portal-pill-arrow">↗</span>
              </a>

              <a href="https://pmfby.gov.in/" target="_blank" rel="noopener noreferrer" className="portal-pill">
                <span className="portal-pill-icon">🌾</span>
                <span className="portal-pill-name">NCIP Portal (pmfby.gov.in)</span>
                <span className="portal-pill-arrow">↗</span>
              </a>

              <a href="https://www.newindia.co.in/" target="_blank" rel="noopener noreferrer" className="portal-pill">
                <span className="portal-pill-icon">🛡️</span>
                <span className="portal-pill-name">New India Assurance</span>
                <span className="portal-pill-arrow">↗</span>
              </a>

              <a href="https://www.aicofindia.com/" target="_blank" rel="noopener noreferrer" className="portal-pill">
                <span className="portal-pill-icon">🌱</span>
                <span className="portal-pill-name">AIC of India</span>
                <span className="portal-pill-arrow">↗</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
