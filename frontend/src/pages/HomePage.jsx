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

      {/* 1. SPACIOUS, SIMPLE HERO SECTION */}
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
              InsureAssist helps individuals, families, and farmers explore verified health and agricultural insurance schemes, evaluate preliminary eligibility, compare coverage clearly, and follow step-by-step guidance without commercial pressure.
            </p>

            <div className="hero-cta-row">
              <a href="#insurance-categories" className="btn btn-primary btn-lg hero-primary-cta">
                Explore Policies ↓
              </a>
              {user ? (
                <Link to="/dashboard" className="btn btn-secondary btn-lg">
                  Go to Dashboard →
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

          {/* Parallel Health & Agriculture Overview Card (Simple, Spacious & Interactive) */}
          <div className="hero-card-wrapper">
            <div className="hero-guide-card">
              <div className="guide-tabs" role="tablist" aria-label="Insurance sectors overview">
                <button
                  type="button"
                  role="tab"
                  aria-selected={isHealthPreview}
                  className={`guide-tab-btn ${isHealthPreview ? 'active-health' : ''}`}
                  onClick={() => setHeroSector('health')}
                >
                  🩺 Health Insurance
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={!isHealthPreview}
                  className={`guide-tab-btn ${!isHealthPreview ? 'active-agri' : ''}`}
                  onClick={() => setHeroSector('agriculture')}
                >
                  🌾 Agricultural Insurance
                </button>
              </div>

              <div className="guide-card-body" key={heroSector}>
                <div className="guide-header-row">
                  <div className={`guide-icon-badge ${isHealthPreview ? 'icon-health' : 'icon-agri'}`} aria-hidden="true">
                    {isHealthPreview ? (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="guide-svg">
                        <path d="M12 21s-7-4.5-9-9.5C1.5 7.5 4.5 4 8.5 4c2 0 3.5 1 3.5 2.5C12 5 13.5 4 15.5 4 19.5 4 22.5 7.5 21 11.5c-2 5-9 9.5-9 9.5z" />
                        <path d="M9 12h6M12 9v6" />
                      </svg>
                    ) : (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="guide-svg">
                        <path d="M12 22V10" />
                        <path d="M12 14c0-4.5 3.5-8 8-8 0 4.5-3.5 8-8 8z" />
                        <path d="M12 17c0-4-3-7-7-7 0 4 3 7 7 7z" />
                      </svg>
                    )}
                  </div>
                  <div>
                    <h2 className="guide-card-title">
                      {isHealthPreview ? 'Health Coverage Guidance' : 'Crop & Farm Protection'}
                    </h2>
                    <span className="guide-card-tag">
                      {isHealthPreview
                        ? 'Public safety nets & standard IRDAI plans'
                        : 'Subsidized seasonal schemes for farmers'}
                    </span>
                  </div>
                </div>

                <p className="guide-card-summary">
                  {isHealthPreview
                    ? 'Understand hospitalization limits, cashless treatment networks, and waiting periods before choosing coverage for yourself or your family.'
                    : 'Protect seasonal Kharif and Rabi harvests against yield loss, prevented sowing, and weather events with clear claim intimation rules.'}
                </p>

                <ul className="guide-points-list">
                  {isHealthPreview ? (
                    <>
                      <li>
                        <span className="point-check check-health">✓</span>
                        <span>Up to ₹5 Lakh cashless family cover under Ayushman Bharat PM-JAY</span>
                      </li>
                      <li>
                        <span className="point-check check-health">✓</span>
                        <span>Clear pre-existing disease waiting periods &amp; room-rent rules</span>
                      </li>
                      <li>
                        <span className="point-check check-health">✓</span>
                        <span>Instant preliminary eligibility check &amp; side-by-side comparison</span>
                      </li>
                    </>
                  ) : (
                    <>
                      <li>
                        <span className="point-check check-agri">✓</span>
                        <span>Subsidized farmer share: 2.0% Kharif and 1.5% Rabi under PMFBY</span>
                      </li>
                      <li>
                        <span className="point-check check-agri">✓</span>
                        <span>Automated weather-index &amp; localized 72-hour calamity guidance</span>
                      </li>
                      <li>
                        <span className="point-check check-agri">✓</span>
                        <span>Direct Benefit Transfer (DBT) payout rules &amp; crop eligibility checks</span>
                      </li>
                    </>
                  )}
                </ul>

                <div className="guide-card-footer">
                  <Link
                    to={isHealthPreview ? '/health' : '/agriculture'}
                    className={`btn btn-full ${isHealthPreview ? 'btn-health' : 'btn-agri'}`}
                  >
                    {isHealthPreview ? 'Explore Health Insurance →' : 'Explore Agricultural Insurance →'}
                  </Link>
                  <Link
                    to={isHealthPreview ? '/policies/pmjay#eligibility' : '/policies/pmfby#eligibility'}
                    className="guide-secondary-link"
                  >
                    ⚡ Check Preliminary Eligibility →
                  </Link>
                </div>
              </div>

              {!loading && user && (
                <div className="guide-member-bar">
                  <span>
                    <strong>{user.fullName}</strong> • {existingCount} Existing • {selectedCount} Saved
                  </span>
                  <Link to="/dashboard" className="member-strip-link">
                    Open Dashboard →
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 2. INSURANCE CATEGORIES */}
      <section className="categories-section" id="insurance-categories">
        <div className="container">
          <div className="section-header-clean">
            <span className="badge badge-primary">Insurance Sectors</span>
            <h2 className="section-title">Choose Your Coverage Focus</h2>
            <p className="section-desc">
              Explore verified schemes tailored for household medical protection and agricultural livelihoods.
            </p>
          </div>

          <div className="category-cards-grid">
            {/* Health Insurance Card */}
            <div className="category-card category-card-health">
              <div className="category-card-top">
                <div className="category-icon-wrapper health-icon-bg" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="cat-icon-svg">
                    <path d="M12 21s-7-4.5-9-9.5C1.5 7.5 4.5 4 8.5 4c2 0 3.5 1 3.5 2.5C12 5 13.5 4 15.5 4 19.5 4 22.5 7.5 21 11.5c-2 5-9 9.5-9 9.5z" />
                    <path d="M9 12h6M12 9v6" />
                  </svg>
                </div>
                <div>
                  <span className="badge badge-health">Health Protection</span>
                  <h3 className="category-title">Health Insurance</h3>
                </div>
              </div>

              <p className="category-description">
                Hospitalization cover, cashless treatment networks, and clear waiting-period rules for individuals, families, and senior citizens.
              </p>

              <div className="category-chip-list">
                <span className="feature-chip chip-health">Cashless Care</span>
                <span className="feature-chip chip-health">PM-JAY ₹5L</span>
                <span className="feature-chip chip-health">IRDAI Standard</span>
              </div>

              <Link to="/health" className="btn btn-health btn-full category-btn">
                Explore Health Policies →
              </Link>
            </div>

            {/* Agricultural Insurance Card */}
            <div className="category-card category-card-agri">
              <div className="category-card-top">
                <div className="category-icon-wrapper agri-icon-bg" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="cat-icon-svg">
                    <path d="M12 22V10" />
                    <path d="M12 14c0-4.5 3.5-8 8-8 0 4.5-3.5 8-8 8z" />
                    <path d="M12 17c0-4-3-7-7-7 0 4 3 7 7 7z" />
                  </svg>
                </div>
                <div>
                  <span className="badge badge-agri">Agricultural Security</span>
                  <h3 className="category-title">Agricultural Insurance</h3>
                </div>
              </div>

              <p className="category-description">
                Seasonal crop protection with government premium subsidies, weather-index payouts, and statutory 72-hour calamity guidance.
              </p>

              <div className="category-chip-list">
                <span className="feature-chip chip-agri">1.5%–2% Farmer Share</span>
                <span className="feature-chip chip-agri">72-Hr Intimation</span>
                <span className="feature-chip chip-agri">Direct DBT</span>
              </div>

              <Link to="/agriculture" className="btn btn-agri btn-full category-btn">
                Explore Agricultural Schemes →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 3. HOW INSUREASSIST WORKS */}
      <section className="how-it-works-section" id="how-it-works">
        <div className="container">
          <div className="section-header-clean">
            <span className="badge badge-primary">Guided Flow</span>
            <h2 className="section-title">How InsureAssist Works</h2>
            <p className="section-desc">
              Move cleanly from exploring options to personalized recommendations and checklists.
            </p>
          </div>

          <div className="journey-flow-grid">
            <div className="journey-card">
              <div className="journey-step-num">1</div>
              <h4 className="journey-title">Discover Policies</h4>
              <p className="journey-text">Browse verified health or crop schemes in plain language.</p>
              <div className="journey-action-group">
                <Link to="/health" className="journey-sublink health-sublink">🩺 Health</Link>
                <Link to="/agriculture" className="journey-sublink agri-sublink">🌾 Agriculture</Link>
              </div>
            </div>

            <div className="journey-card">
              <div className="journey-step-num">2</div>
              <h4 className="journey-title">Share Needs</h4>
              <p className="journey-text">Set preferences to get matched policy recommendations.</p>
              <div className="journey-action-group">
                <Link to={user ? '/profile' : '/register'} className="journey-link">
                  {user ? 'Update Profile →' : 'Create Profile →'}
                </Link>
              </div>
            </div>

            <div className="journey-card">
              <div className="journey-step-num">3</div>
              <h4 className="journey-title">Check Eligibility</h4>
              <p className="journey-text">Test preliminary criteria for major public schemes.</p>
              <div className="journey-action-group">
                <Link to="/policies/pmjay#eligibility" className="journey-sublink health-sublink">🩺 PM-JAY</Link>
                <Link to="/policies/pmfby#eligibility" className="journey-sublink agri-sublink">🌾 PMFBY</Link>
              </div>
            </div>

            <div className="journey-card">
              <div className="journey-step-num">4</div>
              <h4 className="journey-title">Compare Options</h4>
              <p className="journey-text">Contrast limits, waiting periods &amp; exclusions side-by-side.</p>
              <div className="journey-action-group">
                <Link to="/compare" className="journey-link">Open Matrix →</Link>
              </div>
            </div>

            <div className="journey-card">
              <div className="journey-step-num">5</div>
              <h4 className="journey-title">Get Guidance</h4>
              <p className="journey-text">Track enrollment, renewals, and claim-prep checklists.</p>
              <div className="journey-action-group">
                <Link to={user ? '/dashboard' : '/login'} className="journey-link">
                  {user ? 'Open Dashboard →' : 'Sign In →'}
                </Link>
              </div>
            </div>
          </div>

          {/* Clean Borderless Key Highlights */}
          <div className="key-pillars-row">
            <div className="key-pillar">
              <span className="pillar-badge-icon">🎯</span>
              <div>
                <strong>Personalized Matches</strong>
                <p>Ranked transparently based on your profile and existing coverage gaps.</p>
              </div>
            </div>
            <div className="key-pillar">
              <span className="pillar-badge-icon">⚖️</span>
              <div>
                <strong>Clear Side-by-Side Comparison</strong>
                <p>Focus on essential terms first without hidden fine print.</p>
              </div>
            </div>
            <div className="key-pillar">
              <span className="pillar-badge-icon">🛡️</span>
              <div>
                <strong>Intent-Based Guidance</strong>
                <p>Actionable enrollment and claim checklists when you need them.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. OFFICIAL PORTALS & CTA STRIP */}
      <section className="trust-section">
        <div className="container">
          <div className="trust-strip-card">
            <div className="trust-cta-header">
              <div>
                <span className="badge badge-verified">Direct Official Links</span>
                <h3 className="trust-cta-title">Ready to explore verified insurance coverage?</h3>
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
