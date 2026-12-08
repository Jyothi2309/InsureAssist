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

  const existingCount = user?.existingPolicies?.length || 0;
  const selectedCount = user?.selectedPolicies?.length || 0;

  return (
    <div className="home-page">
      {/* Compact Onboarding Prompt for Policyholders */}
      {showOnboardingBanner && (
        <aside className="onboarding-banner-wrapper" aria-label="Policy Onboarding Notification">
          <div className="container onboarding-banner-card">
            <div className="onboarding-banner-content">
              <span className="onboarding-banner-icon" aria-hidden="true">📋</span>
              <div>
                <strong className="onboarding-banner-title">
                  Complete your policy portfolio, {user.fullName}
                </strong>
                <span className="onboarding-banner-desc">
                  Record your existing policy to unlock renewal alerts and claim checklists.
                </span>
              </div>
            </div>
            <div className="onboarding-banner-actions">
              <Link to="/profile?action=add-policy" className="btn btn-primary btn-xs">
                + Add Policy
              </Link>
              <button
                type="button"
                className="btn btn-outline btn-xs"
                onClick={() => setBannerDismissed(true)}
              >
                Dismiss
              </button>
            </div>
          </div>
        </aside>
      )}

      {/* 1. COMPACT HERO SECTION */}
      <section className="hero-section">
        <div className="container hero-container">
          <div className="hero-content">
            <div className="hero-trust-badge-group">
              <span className="hero-trust-tag">
                <span className="trust-dot"></span>
                Independent Guidance
              </span>
              <span className="hero-verified-tag">Official Portals Linked</span>
            </div>

            <h1 className="hero-title">
              Clarity for <span className="hero-title-highlight">Health &amp; Crop</span> Insurance.
            </h1>

            <p className="hero-subtitle">
              Discover verified schemes, check preliminary eligibility, compare coverage side-by-side, and follow structured enrollment and claim checklists.
            </p>

            <div className="hero-cta-row">
              <a href="#insurance-categories" className="btn btn-primary btn-lg">
                Explore Policies ↓
              </a>
              {user ? (
                <Link to="/dashboard" className="hero-text-link">
                  Go to Dashboard →
                </Link>
              ) : (
                <Link to="/register" className="hero-text-link">
                  Create Free Profile →
                </Link>
              )}
            </div>

            <div className="hero-highlights-strip">
              <div className="strip-item">
                <span className="strip-icon">✓</span>
                <span>Verified Public Data</span>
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

          {/* Right-Side Visual Snapshot Card */}
          <div className="hero-card-wrapper">
            {loading ? (
              <div className="hero-snapshot-card" aria-busy="true">
                <div className="snapshot-skeleton-line wide" />
                <div className="snapshot-skeleton-line" />
                <div className="snapshot-skeleton-line" />
              </div>
            ) : user ? (
              <div className="hero-snapshot-card auth-snapshot">
                <div className="snapshot-header">
                  <div className="snapshot-avatar">
                    {user.fullName ? user.fullName.charAt(0).toUpperCase() : 'U'}
                  </div>
                  <div>
                    <span className="badge badge-verified">Active Member</span>
                    <h3 className="snapshot-title">{user.fullName}</h3>
                  </div>
                </div>

                <div className="snapshot-kpi-grid">
                  <div className="snapshot-kpi">
                    <span className="kpi-num">{existingCount}</span>
                    <span className="kpi-lbl">Existing Policies</span>
                  </div>
                  <div className="snapshot-kpi">
                    <span className="kpi-num">{selectedCount}</span>
                    <span className="kpi-lbl">Shortlisted</span>
                  </div>
                </div>

                <div className="snapshot-actions">
                  <Link to="/dashboard" className="btn btn-primary btn-sm btn-full">
                    Open Dashboard →
                  </Link>
                  <Link to="/profile" className="btn btn-outline btn-sm btn-full">
                    Profile &amp; Portfolio
                  </Link>
                </div>
              </div>
            ) : (
              <div className="hero-snapshot-card visitor-snapshot">
                <div className="snapshot-top-row">
                  <span className="badge badge-primary">Decision Support</span>
                  <span className="snapshot-free-tag">100% Free</span>
                </div>

                <div className="snapshot-pillars">
                  <Link to="/health" className="pillar-row pillar-health">
                    <span className="pillar-icon">🩺</span>
                    <div className="pillar-info">
                      <strong>Health Schemes</strong>
                      <span>PM-JAY ₹5L &amp; IRDAI Standard</span>
                    </div>
                    <span className="pillar-arrow">→</span>
                  </Link>

                  <Link to="/agriculture" className="pillar-row pillar-agri">
                    <span className="pillar-icon">🌾</span>
                    <div className="pillar-info">
                      <strong>Crop Protection</strong>
                      <span>PMFBY (1.5%–2%) &amp; RWBCIS</span>
                    </div>
                    <span className="pillar-arrow">→</span>
                  </Link>

                  <Link to="/compare" className="pillar-row pillar-compare">
                    <span className="pillar-icon">⚖️</span>
                    <div className="pillar-info">
                      <strong>Compare Side-by-Side</strong>
                      <span>Limits, waiting rules &amp; exclusions</span>
                    </div>
                    <span className="pillar-arrow">→</span>
                  </Link>
                </div>

                <Link to="/register" className="btn btn-secondary btn-sm btn-full">
                  Get Personalized Recommendations →
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 2. TWO DISTINCT INSURANCE CATEGORIES */}
      <section className="categories-section" id="insurance-categories">
        <div className="container">
          <div className="section-header-inline">
            <div>
              <h2 className="section-title">Choose Your Insurance Sector</h2>
              <p className="section-desc">
                Select a category to browse schemes, match your needs, or compare terms.
              </p>
            </div>
          </div>

          <div className="category-cards-grid">
            {/* Health Insurance Card */}
            <div className="category-card category-card-health">
              <div className="category-card-top">
                <div className="category-icon-wrapper health-icon-bg">🩺</div>
                <div>
                  <span className="badge badge-health">Health Protection</span>
                  <h3 className="category-title">Health Insurance</h3>
                </div>
              </div>

              <p className="category-description">
                Hospitalization cover, cashless networks, and transparent waiting-period rules for families and seniors.
              </p>

              <div className="category-chip-list">
                <span className="feature-chip chip-health">Cashless Care</span>
                <span className="feature-chip chip-health">PM-JAY ₹5L Cover</span>
                <span className="feature-chip chip-health">Clear Waiting Rules</span>
              </div>

              <Link to="/health" className="btn btn-health btn-full">
                Explore Health Policies →
              </Link>
            </div>

            {/* Agricultural Insurance Card */}
            <div className="category-card category-card-agri">
              <div className="category-card-top">
                <div className="category-icon-wrapper agri-icon-bg">🌾</div>
                <div>
                  <span className="badge badge-agri">Agricultural Security</span>
                  <h3 className="category-title">Agricultural Insurance</h3>
                </div>
              </div>

              <p className="category-description">
                Seasonal crop protection with subsidized farmer premiums and statutory 72-hour calamity reporting.
              </p>

              <div className="category-chip-list">
                <span className="feature-chip chip-agri">1.5%–2% Farmer Share</span>
                <span className="feature-chip chip-agri">72-Hr Calamity Window</span>
                <span className="feature-chip chip-agri">Direct DBT Payouts</span>
              </div>

              <Link to="/agriculture" className="btn btn-agri btn-full">
                Explore Crop Schemes →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 3. GUIDED USER JOURNEY (5 DISTINCT STEP DESTINATIONS) */}
      <section className="how-it-works-section" id="user-journey">
        <div className="container">
          <div className="section-header-inline">
            <div>
              <h2 className="section-title">InsureAssist Guided Journey</h2>
              <p className="section-desc">Jump straight to the step you need.</p>
            </div>
          </div>

          <div className="journey-flow-grid">
            {/* Step 1: Discover Policies */}
            <div className="journey-card">
              <div className="journey-top">
                <span className="journey-step-badge">1</span>
                <h4 className="journey-title">Discover Policies</h4>
              </div>
              <p className="journey-text">Browse verified health or crop schemes.</p>
              <div className="journey-action-group">
                <Link to="/health" className="journey-sublink health-sublink">🩺 Health</Link>
                <Link to="/agriculture" className="journey-sublink agri-sublink">🌾 Agriculture</Link>
              </div>
            </div>

            {/* Step 2: Share Requirements */}
            <div className="journey-card">
              <div className="journey-top">
                <span className="journey-step-badge">2</span>
                <h4 className="journey-title">Share Needs</h4>
              </div>
              <p className="journey-text">Set preferences for tailored matches.</p>
              <div className="journey-action-group">
                <Link to={user ? '/profile' : '/register'} className="journey-link">
                  {user ? 'Update Profile →' : 'Create Profile →'}
                </Link>
              </div>
            </div>

            {/* Step 3: Check Eligibility */}
            <div className="journey-card">
              <div className="journey-top">
                <span className="journey-step-badge">3</span>
                <h4 className="journey-title">Check Eligibility</h4>
              </div>
              <p className="journey-text">Run preliminary criteria checks.</p>
              <div className="journey-action-group">
                <Link to="/policies/pmjay#eligibility" className="journey-sublink health-sublink">🩺 PM-JAY</Link>
                <Link to="/policies/pmfby#eligibility" className="journey-sublink agri-sublink">🌾 PMFBY</Link>
              </div>
            </div>

            {/* Step 4: Compare Policies */}
            <div className="journey-card">
              <div className="journey-top">
                <span className="journey-step-badge">4</span>
                <h4 className="journey-title">Compare Options</h4>
              </div>
              <p className="journey-text">Contrast limits, premiums &amp; clauses.</p>
              <div className="journey-action-group">
                <Link to="/compare" className="journey-link">Open Matrix →</Link>
              </div>
            </div>

            {/* Step 5: Get Guidance */}
            <div className="journey-card">
              <div className="journey-top">
                <span className="journey-step-badge">5</span>
                <h4 className="journey-title">Get Guidance</h4>
              </div>
              <p className="journey-text">Enrollment, renewal &amp; claim checklists.</p>
              <div className="journey-action-group">
                <Link to={user ? '/dashboard' : '/login'} className="journey-link">
                  {user ? 'My Dashboard →' : 'Sign In →'}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. OFFICIAL PORTALS STRIP */}
      <section className="trust-section">
        <div className="container">
          <div className="trust-strip-card">
            <div className="trust-strip-meta">
              <span className="badge badge-verified">Official Portals</span>
              <span className="trust-strip-note">
                Unbiased guidance with direct links to authorized public schemes
              </span>
            </div>

            <div className="portals-grid-compact">
              <a href="https://pmjay.gov.in/" target="_blank" rel="noopener noreferrer" className="portal-pill">
                <span>🏛️ PM-JAY Portal</span>
                <span className="portal-pill-arrow">↗</span>
              </a>
              <a href="https://pmfby.gov.in/" target="_blank" rel="noopener noreferrer" className="portal-pill">
                <span>🌾 NCIP (PMFBY)</span>
                <span className="portal-pill-arrow">↗</span>
              </a>
              <a href="https://www.newindia.co.in/" target="_blank" rel="noopener noreferrer" className="portal-pill">
                <span>🛡️ New India Assurance</span>
                <span className="portal-pill-arrow">↗</span>
              </a>
              <a href="https://www.aicofindia.com/" target="_blank" rel="noopener noreferrer" className="portal-pill">
                <span>🌱 AIC of India</span>
                <span className="portal-pill-arrow">↗</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
