import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './HomePage.css';

export default function HomePage() {
  const { user, loading } = useAuth();
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [heroSector, setHeroSector] = useState(
    user?.categoryInterest === 'agriculture' ? 'agriculture' : 'health'
  );

  const showOnboardingBanner =
    user &&
    user.hasExistingPolicy === 'yes' &&
    (!user.existingPolicies || user.existingPolicies.length === 0) &&
    !bannerDismissed;

  const existingCount = user?.existingPolicies?.length || 0;
  const selectedCount = user?.selectedPolicies?.length || 0;
  const isHealthPreview = heroSector === 'health';

  return (
    <div className="home-page">
      {/* Onboarding Notification Banner */}
      {showOnboardingBanner && (
        <aside className="onboarding-banner-wrapper" aria-label="Policy Onboarding Notification">
          <div className="container onboarding-banner-card">
            <div className="onboarding-banner-content">
              <span className="onboarding-banner-icon" aria-hidden="true">📋</span>
              <div>
                <strong className="onboarding-banner-title">
                  Complete your portfolio, {user.fullName}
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

      {/* 1. COMPACT INTERACTIVE HERO SECTION */}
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
              Understand Policies. <br />
              <span className="hero-title-highlight">Make Decisions.</span>
            </h1>

            <p className="hero-subtitle">
              Discover verified health and crop schemes, check preliminary eligibility, compare coverage side-by-side, and get personalized guidance without sales bias.
            </p>

            <div className="hero-cta-row">
              <a href="#insurance-categories" className="btn btn-primary btn-lg hero-primary-cta">
                Explore Policies ↓
              </a>
              {user ? (
                <Link to="/dashboard" className="btn btn-secondary btn-lg">
                  My Dashboard →
                </Link>
              ) : (
                <Link to="/register" className="hero-text-link">
                  Get Personalized Matches →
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

          {/* Interactive Dual-Sector Visual Panel */}
          <div className="hero-card-wrapper">
            <div className={`hero-interactive-visual ${isHealthPreview ? 'theme-health' : 'theme-agri'}`}>
              {/* Sector Switcher Tabs */}
              <div className="visual-sector-tabs" role="tablist" aria-label="Preview insurance sector">
                <button
                  type="button"
                  role="tab"
                  aria-selected={isHealthPreview}
                  className={`visual-tab-btn ${isHealthPreview ? 'active-health' : ''}`}
                  onClick={() => setHeroSector('health')}
                >
                  🩺 Health Insurance
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={!isHealthPreview}
                  className={`visual-tab-btn ${!isHealthPreview ? 'active-agri' : ''}`}
                  onClick={() => setHeroSector('agriculture')}
                >
                  🌾 Crop Insurance
                </button>
              </div>

              {/* Animated Visual Illustration + Highlights */}
              <div className="visual-preview-body" key={heroSector}>
                <div className="visual-artwork-row">
                  <div className={`visual-illustration ${isHealthPreview ? 'art-health' : 'art-agri'}`} aria-hidden="true">
                    {isHealthPreview ? (
                      <svg viewBox="0 0 64 64" fill="none" className="sector-svg">
                        <path
                          d="M32 6L10 15v15c0 14.5 9.4 27.6 22 31 12.6-3.4 22-16.5 22-31V15L32 6z"
                          fill="#e0f2fe"
                          stroke="#0284c7"
                          strokeWidth="2.5"
                        />
                        <path
                          d="M32 22v18M23 31h18"
                          stroke="#0284c7"
                          strokeWidth="4"
                          strokeLinecap="round"
                        />
                      </svg>
                    ) : (
                      <svg viewBox="0 0 64 64" fill="none" className="sector-svg">
                        <path
                          d="M32 6L10 15v15c0 14.5 9.4 27.6 22 31 12.6-3.4 22-16.5 22-31V15L32 6z"
                          fill="#dcfce7"
                          stroke="#059669"
                          strokeWidth="2.5"
                        />
                        <path
                          d="M32 43V23m0 10c0-6 5-10 11-10-1 6-5 10-11 10zm0 4c0-5-5-9-11-9 1 5 5 9 11 9z"
                          stroke="#059669"
                          strokeWidth="2.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    )}
                  </div>

                  <div className="visual-headline-block">
                    <span className={`badge ${isHealthPreview ? 'badge-health' : 'badge-agri'}`}>
                      {isHealthPreview ? 'Medical Protection' : 'Harvest Protection'}
                    </span>
                    <h3 className="visual-card-title">
                      {isHealthPreview ? 'Health Coverage Guide' : 'Agricultural Risk Shield'}
                    </h3>
                    <p className="visual-card-sub">
                      {isHealthPreview
                        ? 'PM-JAY ₹5L family safety net & IRDAI standard retail plans.'
                        : 'Subsidized PMFBY & weather-index cover for seasonal crops.'}
                    </p>
                  </div>
                </div>

                <div className="visual-metrics-pills">
                  {isHealthPreview ? (
                    <>
                      <div className="v-metric">
                        <span>Cashless Cover</span>
                        <strong>Up to ₹5 Lakh</strong>
                      </div>
                      <div className="v-metric">
                        <span>Waiting Rules</span>
                        <strong>Transparent</strong>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="v-metric">
                        <span>Farmer Share</span>
                        <strong>1.5% – 2.0%</strong>
                      </div>
                      <div className="v-metric">
                        <span>Loss Alert</span>
                        <strong>72-Hr Window</strong>
                      </div>
                    </>
                  )}
                </div>

                <div className="visual-card-actions">
                  <Link
                    to={isHealthPreview ? '/health' : '/agriculture'}
                    className={`btn btn-sm btn-full ${isHealthPreview ? 'btn-health' : 'btn-agri'}`}
                  >
                    {isHealthPreview ? 'Browse Health Policies →' : 'Browse Crop Schemes →'}
                  </Link>
                  <Link
                    to={isHealthPreview ? '/policies/pmjay#eligibility' : '/policies/pmfby#eligibility'}
                    className="btn btn-outline btn-sm btn-full"
                  >
                    ⚡ Check Eligibility
                  </Link>
                </div>
              </div>

              {/* Member Status Bar (when logged in) */}
              {!loading && user && (
                <div className="visual-member-strip">
                  <span>
                    <strong>{user.fullName}</strong> • {existingCount} Active • {selectedCount} Saved
                  </span>
                  <Link to="/dashboard" className="member-strip-link">
                    Dashboard →
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 2. INTERACTIVE CLICKABLE SECTOR CARDS */}
      <section className="categories-section" id="insurance-categories">
        <div className="container">
          <div className="section-header-inline">
            <span className="badge badge-primary">Choose Sector</span>
            <h2 className="section-title">Explore Insurance Categories</h2>
          </div>

          <div className="category-cards-grid">
            {/* Clickable Health Insurance Card (Blue) */}
            <Link to="/health" className="category-card category-card-health">
              <div className="category-card-top">
                <div className="category-icon-wrapper health-icon-bg" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="cat-icon-svg">
                    <path d="M12 21s-7-4.5-9-9.5C1.5 7.5 4.5 4 8.5 4c2 0 3.5 1 3.5 2.5C12 5 13.5 4 15.5 4 19.5 4 22.5 7.5 21 11.5c-2 5-9 9.5-9 9.5z" />
                    <path d="M9 12h6M12 9v6" />
                  </svg>
                </div>
                <div>
                  <span className="badge badge-health">Health Insurance</span>
                  <h3 className="category-title">Individual &amp; Family Medical Care</h3>
                </div>
              </div>

              <p className="category-description">
                Hospitalization coverage, cashless networks, and clear waiting-period rules.
              </p>

              <div className="category-chip-list">
                <span className="feature-chip chip-health">🏥 Cashless Hospitals</span>
                <span className="feature-chip chip-health">🛡️ PM-JAY ₹5L</span>
                <span className="feature-chip chip-health">⏳ Waiting Rules</span>
              </div>

              <div className="category-card-cta health-cta">
                <span>Explore Health Policies</span>
                <span className="cta-arrow">→</span>
              </div>
            </Link>

            {/* Clickable Agricultural Insurance Card (Green) */}
            <Link to="/agriculture" className="category-card category-card-agri">
              <div className="category-card-top">
                <div className="category-icon-wrapper agri-icon-bg" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="cat-icon-svg">
                    <path d="M12 22V10" />
                    <path d="M12 14c0-4.5 3.5-8 8-8 0 4.5-3.5 8-8 8z" />
                    <path d="M12 17c0-4-3-7-7-7 0 4 3 7 7 7z" />
                  </svg>
                </div>
                <div>
                  <span className="badge badge-agri">Agricultural Insurance</span>
                  <h3 className="category-title">Crop &amp; Weather Protection</h3>
                </div>
              </div>

              <p className="category-description">
                Seasonal crop protection with subsidized farmer premiums and calamity alerts.
              </p>

              <div className="category-chip-list">
                <span className="feature-chip chip-agri">🌱 1.5%–2% Share</span>
                <span className="feature-chip chip-agri">⏱️ 72-Hr Intimation</span>
                <span className="feature-chip chip-agri">💳 Direct DBT</span>
              </div>

              <div className="category-card-cta agri-cta">
                <span>Explore Agricultural Schemes</span>
                <span className="cta-arrow">→</span>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* 3. HOW INSUREASSIST WORKS + KEY FEATURES */}
      <section className="how-it-works-section" id="how-it-works">
        <div className="container">
          <div className="section-header-inline">
            <span className="badge badge-primary">Simple Process</span>
            <h2 className="section-title">How InsureAssist Works</h2>
          </div>

          <div className="journey-flow-grid">
            {/* Step 1 */}
            <div className="journey-card">
              <div className="journey-top">
                <span className="journey-step-badge">1</span>
                <h4 className="journey-title">Discover Schemes</h4>
              </div>
              <p className="journey-text">Browse verified health or crop policies.</p>
              <div className="journey-action-group">
                <Link to="/health" className="journey-sublink health-sublink">🩺 Health</Link>
                <Link to="/agriculture" className="journey-sublink agri-sublink">🌾 Agriculture</Link>
              </div>
            </div>

            {/* Step 2 */}
            <div className="journey-card">
              <div className="journey-top">
                <span className="journey-step-badge">2</span>
                <h4 className="journey-title">Share Needs</h4>
              </div>
              <p className="journey-text">Get recommendations matched to your profile.</p>
              <div className="journey-action-group">
                <Link to={user ? '/profile' : '/register'} className="journey-link">
                  {user ? 'Update Profile →' : 'Create Profile →'}
                </Link>
              </div>
            </div>

            {/* Step 3 */}
            <div className="journey-card">
              <div className="journey-top">
                <span className="journey-step-badge">3</span>
                <h4 className="journey-title">Check Eligibility</h4>
              </div>
              <p className="journey-text">Evaluate statutory criteria in seconds.</p>
              <div className="journey-action-group">
                <Link to="/policies/pmjay#eligibility" className="journey-sublink health-sublink">🩺 PM-JAY</Link>
                <Link to="/policies/pmfby#eligibility" className="journey-sublink agri-sublink">🌾 PMFBY</Link>
              </div>
            </div>

            {/* Step 4 */}
            <div className="journey-card">
              <div className="journey-top">
                <span className="journey-step-badge">4</span>
                <h4 className="journey-title">Compare Options</h4>
              </div>
              <p className="journey-text">Contrast limits, premiums &amp; exclusions.</p>
              <div className="journey-action-group">
                <Link to="/compare" className="journey-link">Compare Side-by-Side →</Link>
              </div>
            </div>

            {/* Step 5 */}
            <div className="journey-card">
              <div className="journey-top">
                <span className="journey-step-badge">5</span>
                <h4 className="journey-title">Get Guidance</h4>
              </div>
              <p className="journey-text">Follow enrollment, renewal &amp; claim steps.</p>
              <div className="journey-action-group">
                <Link to={user ? '/dashboard' : '/login'} className="journey-link">
                  {user ? 'Open Dashboard →' : 'Sign In →'}
                </Link>
              </div>
            </div>
          </div>

          {/* Compact Key Feature Highlights */}
          <div className="key-features-strip">
            <Link to={user ? '/dashboard' : '/register'} className="kf-item">
              <span className="kf-icon">🎯</span>
              <div>
                <strong>Personalized Matches</strong>
                <span>Ranked by your sector &amp; coverage gaps</span>
              </div>
            </Link>
            <Link to="/compare" className="kf-item">
              <span className="kf-icon">⚖️</span>
              <div>
                <strong>Side-by-Side Matrix</strong>
                <span>Compare up to 4 policies clearly</span>
              </div>
            </Link>
            <Link to={user ? '/dashboard' : '/login'} className="kf-item">
              <span className="kf-icon">🛡️</span>
              <div>
                <strong>Step-by-Step Checklists</strong>
                <span>Intent-based enrollment &amp; claim prep</span>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* 4. OFFICIAL PORTALS & FINAL CTA STRIP */}
      <section className="trust-section">
        <div className="container">
          <div className="trust-strip-card">
            <div className="trust-cta-header">
              <div>
                <span className="badge badge-verified">Direct Official Links</span>
                <h3 className="trust-cta-title">Ready to find the right coverage?</h3>
              </div>
              <div className="trust-cta-actions">
                <Link to={user ? '/dashboard' : '/register'} className="btn btn-primary btn-sm">
                  {user ? 'Go to Dashboard →' : 'Create Free Profile →'}
                </Link>
                <Link to="/compare" className="btn btn-outline btn-sm">
                  Compare Policies
                </Link>
              </div>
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
