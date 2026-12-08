import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import EnrollmentGuidanceModal from '../components/guidance/EnrollmentGuidanceModal';
import RenewalGuidanceModal from '../components/guidance/RenewalGuidanceModal';
import ClaimPreparationModal from '../components/guidance/ClaimPreparationModal';
import './DashboardPage.css';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function DashboardPage() {
  const { user, selectPolicy, removeSelectedPolicy } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionMsg, setActionMsg] = useState(null);

  // Modal / Confirm state for removal
  const [policyToRemove, setPolicyToRemove] = useState(null);
  const [isRemoving, setIsRemoving] = useState(false);
  const [selectingPolicyId, setSelectingPolicyId] = useState(null);

  // Phase 7 Guidance Modal States
  const [activeEnrollmentPolicyId, setActiveEnrollmentPolicyId] = useState(null);
  const [activeRenewalPolicyId, setActiveRenewalPolicyId] = useState(null);
  const [activeClaimPolicyId, setActiveClaimPolicyId] = useState(null);

  // Filter tabs for recommendations: 'all' | 'health' | 'agriculture'
  const [activeCategoryFilter, setActiveCategoryFilter] = useState('all');

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch(`${API_BASE}/api/dashboard`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });

      if (!res.ok) {
        throw new Error('Failed to load your insurance dashboard data.');
      }

      const data = await res.json();
      setDashboardData(data);
    } catch (err) {
      setError(err.message || 'Error loading dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  // Deep-linking support via query parameters (?guidance=enrollment&policyId=pmjay)
  useEffect(() => {
    const guidanceType = searchParams.get('guidance');
    const policyIdParam = searchParams.get('policyId');
    if (guidanceType && policyIdParam) {
      if (guidanceType === 'enrollment') {
        setActiveEnrollmentPolicyId(policyIdParam);
      } else if (guidanceType === 'renewal') {
        setActiveRenewalPolicyId(policyIdParam);
      } else if (guidanceType === 'claim') {
        setActiveClaimPolicyId(policyIdParam);
      }
    }
  }, [searchParams]);

  // Helper to calculate dynamic renewal badge status
  const getRenewalBadge = (renewalDate) => {
    if (!renewalDate) {
      return { text: 'Renewal: Not Set', className: 'renewal-badge-none' };
    }
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const rDate = new Date(renewalDate);
    const target = new Date(rDate.getFullYear(), rDate.getMonth(), rDate.getDate());
    const diffDays = Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays > 30) {
      return { text: `Upcoming (${diffDays}d)`, className: 'renewal-badge-upcoming' };
    } else if (diffDays >= 0) {
      return { text: diffDays === 0 ? 'Due Today' : `Due in ${diffDays}d`, className: 'renewal-badge-approaching' };
    } else {
      return { text: `Overdue (${Math.abs(diffDays)}d ago)`, className: 'renewal-badge-overdue' };
    }
  };

  // Handle Select Policy
  const handleSelectPolicy = async (policyId, policyTitle) => {
    try {
      setSelectingPolicyId(policyId);
      setActionMsg(null);
      const res = await selectPolicy(policyId);

      if (res.isAlreadySelected) {
        setActionMsg({
          type: 'info',
          text: `"${policyTitle || policyId}" is already in your selected list.`,
        });
      } else {
        setActionMsg({
          type: 'success',
          text: `"${policyTitle || policyId}" added to your selected policies list!`,
        });
        // Refresh dashboard data to ensure synchronized state
        fetchDashboard();
      }
    } catch (err) {
      setActionMsg({
        type: 'error',
        text: err.message || 'Could not select policy. Please try again.',
      });
    } finally {
      setSelectingPolicyId(null);
    }
  };

  // Handle Remove Selected Policy
  const confirmRemovePolicy = async () => {
    if (!policyToRemove) return;
    try {
      setIsRemoving(true);
      setActionMsg(null);
      await removeSelectedPolicy(policyToRemove.policyId || policyToRemove._id);
      setActionMsg({
        type: 'success',
        text: `Removed "${policyToRemove.policyDetails?.title || policyToRemove.policyId}" from your selected policies.`,
      });
      setPolicyToRemove(null);
      fetchDashboard();
    } catch (err) {
      setActionMsg({
        type: 'error',
        text: err.message || 'Failed to remove selected policy.',
      });
    } finally {
      setIsRemoving(false);
    }
  };

  if (loading) {
    return (
      <div className="dashboard-page">
        <div className="container dashboard-loading-wrapper">
          <div className="dashboard-spinner"></div>
          <h3>Loading your personalized insurance dashboard...</h3>
          <p className="text-muted">Fetching your policy portfolio and recommendations</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-page">
        <div className="container dashboard-error-wrapper">
          <div className="alert-error">
            <h4>Unable to Load Dashboard</h4>
            <p>{error}</p>
            <button type="button" className="btn btn-primary btn-sm mt-3" onClick={fetchDashboard}>
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  const existingPolicies = dashboardData?.existingPolicies || [];
  const selectedPolicies = dashboardData?.selectedPolicies || [];
  const allRecommendations = dashboardData?.recommendations || [];

  const filteredRecommendations =
    activeCategoryFilter === 'all'
      ? allRecommendations
      : allRecommendations.filter((r) => r.category === activeCategoryFilter);

  const selectedPolicyIdSet = new Set(selectedPolicies.map((p) => p.policyId));

  return (
    <div className="dashboard-page">
      <div className="container dashboard-container">
        {/* Flash Message Banner */}
        {actionMsg && (
          <div className={`dashboard-alert alert-${actionMsg.type}`} role="alert">
            <span>{actionMsg.text}</span>
            <button
              type="button"
              className="alert-close-btn"
              onClick={() => setActionMsg(null)}
              aria-label="Close"
            >
              ×
            </button>
          </div>
        )}

        {/* SECTION A: Welcome and Profile Overview */}
        <section className="dashboard-welcome-card" aria-label="Welcome and Profile Overview">
          <div className="welcome-header-grid">
            <div className="welcome-avatar">
              {user?.fullName ? user.fullName.charAt(0).toUpperCase() : 'U'}
            </div>
            <div className="welcome-main-text">
              <div className="welcome-badge-row">
                <span className="badge badge-primary">InsureAssist Dashboard</span>
                <span className="badge badge-verified">Active Member</span>
              </div>
              <h1 className="welcome-title">Welcome back, {user?.fullName}!</h1>
              <p className="welcome-desc">
                Your central hub for tracking existing coverage, exploring selected policies, and discovering tailored recommendations.
              </p>
            </div>
            <div className="welcome-profile-actions">
              <Link to="/profile" className="btn btn-outline btn-sm">
                👤 View / Edit Profile
              </Link>
            </div>
          </div>

          {/* User Metrics & Profile Summary Row */}
          <div className="welcome-meta-strip">
            <div className="meta-strip-item">
              <span className="meta-strip-label">Registered Email</span>
              <span className="meta-strip-val">{user?.email}</span>
            </div>
            <div className="meta-strip-item">
              <span className="meta-strip-label">Primary Interest</span>
              <span className="meta-strip-val">
                {user?.categoryInterest === 'health'
                  ? '🩺 Health Insurance'
                  : user?.categoryInterest === 'agriculture'
                  ? '🌾 Agricultural Insurance'
                  : '🩺 Health & 🌾 Agriculture'}
              </span>
            </div>
            <div className="meta-strip-item">
              <span className="meta-strip-label">Recorded Portfolio</span>
              <span className="meta-strip-val">
                {existingPolicies.length} Existing Scheme{existingPolicies.length !== 1 ? 's' : ''}
              </span>
            </div>
            <div className="meta-strip-item">
              <span className="meta-strip-label">Exploring</span>
              <span className="meta-strip-val">
                {selectedPolicies.length} Selected Polic{selectedPolicies.length !== 1 ? 'ies' : 'y'}
              </span>
            </div>
          </div>
        </section>

        {/* SECTION E: Quick Navigation Bar */}
        <nav className="dashboard-quick-nav" aria-label="Quick Navigation">
          <span className="quick-nav-label">Quick Actions:</span>
          <div className="quick-nav-links">
            <Link to="/health" className="quick-nav-chip">
              🩺 Explore Health Insurance
            </Link>
            <Link to="/agriculture" className="quick-nav-chip">
              🌾 Explore Agricultural Insurance
            </Link>
            <Link to="/compare" className="quick-nav-chip">
              ⚖️ Compare Policies
            </Link>
            <Link to="/profile?action=add-policy" className="quick-nav-chip">
              + Record Existing Policy
            </Link>
          </div>
        </nav>

        {/* SECTION B: My Existing Policies (Phase 4 Records) */}
        <section className="dashboard-section existing-policies-section" aria-labelledby="existing-policies-title">
          <div className="section-header-row">
            <div>
              <div className="section-tag-row">
                <span className="badge badge-verified">Recorded Portfolio</span>
              </div>
              <h2 id="existing-policies-title" className="dash-section-title">
                My Existing Insurance Policies
              </h2>
              <p className="dash-section-desc">
                Policies you are already enrolled in and have registered in your InsureAssist portfolio.
              </p>
            </div>
            <Link to="/profile" className="btn btn-outline btn-sm">
              Manage in Profile →
            </Link>
          </div>

          {/* Situational Claim Guidance Callout */}
          <div className="claim-assistance-callout">
            <div className="callout-icon">🛡️</div>
            <div className="callout-body">
              <h4 className="callout-title">Need Assistance with an Insurance Claim?</h4>
              <p className="callout-text">
                Claim procedures depend strictly on your situation: Emergency Hospitalization requires intimation within 24 hours, Planned Procedures require pre-authorization 48–72 hours prior, and Agricultural Calamity requires reporting within <strong>72 hours</strong>. Click <strong>"🛡️ Prepare Claim"</strong> on your policy below to initiate your step-by-step guidance.
              </p>
            </div>
          </div>

          {existingPolicies.length === 0 ? (
            <div className="dashboard-empty-card">
              <span className="empty-card-icon">📋</span>
              <h4 className="empty-card-title">No Existing Policies Recorded</h4>
              <p className="empty-card-text">
                If you already have a health insurance policy or crop protection cover, record its terms and renewal date to track them centrally.
              </p>
              <Link to="/profile?action=add-policy" className="btn btn-primary btn-sm">
                + Add Current Insurance
              </Link>
            </div>
          ) : (
            <div className="existing-policies-grid">
              {existingPolicies.map((p) => {
                const renewalBadge = getRenewalBadge(p.renewalDate);
                return (
                  <div key={p._id} className={`existing-policy-card category-${p.category}`}>
                    <div className="existing-card-top">
                      <span className={`badge badge-${p.category}`}>
                        {p.category === 'health' ? '🩺 Health' : '🌾 Agriculture'}
                      </span>
                      <span className={`renewal-badge-status ${renewalBadge.className}`}>
                        {renewalBadge.text}
                      </span>
                    </div>
                    <h4 className="existing-policy-name">{p.policyName}</h4>
                    {p.policyNumber && (
                      <div className="policy-num-text">
                        <strong>Policy No:</strong> {p.policyNumber}
                      </div>
                    )}
                    <div className="existing-card-metrics">
                      {p.sumInsured && (
                        <div className="metric-col">
                          <span className="metric-label">Sum Insured</span>
                          <span className="metric-val">₹{Number(p.sumInsured).toLocaleString('en-IN')}</span>
                        </div>
                      )}
                      {p.renewalDate && (
                        <div className="metric-col">
                          <span className="metric-label">Renewal Date</span>
                          <span className="metric-val">
                            {new Date(p.renewalDate).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })}
                          </span>
                        </div>
                      )}
                      {p.category === 'health' && p.coverageType && (
                        <div className="metric-col">
                          <span className="metric-label">Plan Format</span>
                          <span className="metric-val capitalize">{p.coverageType}</span>
                        </div>
                      )}
                      {p.category === 'agriculture' && p.cropName && (
                        <div className="metric-col">
                          <span className="metric-label">Crop Name</span>
                          <span className="metric-val">{p.cropName}</span>
                        </div>
                      )}
                    </div>

                    {/* Phase 7 Guidance Actions */}
                    <div className="existing-card-actions">
                      <button
                        type="button"
                        className="btn btn-outline btn-xs"
                        onClick={() => setActiveRenewalPolicyId(p._id)}
                        title="View renewal timeline, IRDAI grace period or seasonal cut-offs"
                      >
                        🔄 Renewal Guidance
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline btn-xs"
                        onClick={() => setActiveClaimPolicyId(p._id)}
                        title="Access cashless/reimbursement checklists or 72-hour crop loss steps"
                      >
                        🛡️ Prepare Claim
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* SECTION C: My Selected Policies (Phase 6 Selections) */}
        <section className="dashboard-section selected-policies-section" aria-labelledby="selected-policies-title">
          <div className="section-header-row">
            <div>
              <div className="section-tag-row">
                <span className="badge badge-primary">Shortlisted for Review</span>
              </div>
              <h2 id="selected-policies-title" className="dash-section-title">
                My Selected Policies (Intent to Explore)
              </h2>
              <p className="dash-section-desc">
                Policies from the verified catalogue you have saved to explore further, compare, and prepare documentation for. Selecting a policy does not commit you or complete enrollment.
              </p>
            </div>
            <span className="count-pill">{selectedPolicies.length} Selected</span>
          </div>

          {selectedPolicies.length === 0 ? (
            <div className="dashboard-empty-card">
              <span className="empty-card-icon">📌</span>
              <h4 className="empty-card-title">No Policies Selected Yet</h4>
              <p className="empty-card-text">
                Browse our verified national health and agricultural schemes below, and click <strong>"Select Policy"</strong> to save them here for easy comparison and step-by-step guidance.
              </p>
              <div className="empty-card-actions">
                <Link to="/health" className="btn btn-outline btn-sm">
                  Browse Health Policies
                </Link>
                <Link to="/agriculture" className="btn btn-outline btn-sm">
                  Browse Crop Schemes
                </Link>
              </div>
            </div>
          ) : (
            <div className="selected-policies-grid">
              {selectedPolicies.map((sp) => {
                const details = sp.policyDetails;
                return (
                  <div key={sp._id} className="selected-policy-card">
                    <div className="selected-card-header">
                      <div className="selected-badges">
                        <span className={`badge badge-${details?.category || 'primary'}`}>
                          {details?.category === 'health' ? '🩺 Health' : '🌾 Agriculture'}
                        </span>
                        <span className="badge badge-outline">
                          {details?.schemeType || 'Verified Scheme'}
                        </span>
                      </div>
                      <span className="selection-date-text">
                        Selected{' '}
                        {new Date(sp.selectedAt).toLocaleDateString('en-IN', {
                          month: 'short',
                          day: 'numeric',
                        })}
                      </span>
                    </div>

                    <h4 className="selected-card-title">
                      {details?.title || sp.policyId}
                    </h4>
                    <p className="selected-card-provider">
                      🏛️ {details?.providerName || 'Government / Regulatory Authority'}
                    </p>

                    <p className="selected-card-desc">
                      {details?.description || 'Verified insurance scheme with standardized benefits.'}
                    </p>

                    <div className="selected-card-numbers">
                      <div className="stat-pill">
                        <span className="stat-label">Coverage</span>
                        <span className="stat-val">{details?.coverageAmount || 'Standard'}</span>
                      </div>
                      <div className="stat-pill">
                        <span className="stat-label">Premium / Cost</span>
                        <span className="stat-val">{details?.premium || 'Subsidized'}</span>
                      </div>
                    </div>

                    {/* Intent-Driven Enrollment & Guidance Section */}
                    {(!sp.enrollmentProgress || sp.enrollmentProgress?.status === 'not_started') ? (
                      <div className="intent-prompt-box">
                        <div className="intent-prompt-top">
                          <span className="intent-prompt-icon">🎯</span>
                          <span className="intent-prompt-title">Considering enrolling in this policy?</span>
                        </div>
                        <p className="intent-prompt-desc">
                          Currently kept for exploratory comparison. Confirm your intent to initiate personalized document checklist and application steps.
                        </p>
                        <div className="intent-prompt-btns">
                          <button
                            type="button"
                            className="btn btn-primary btn-xs"
                            onClick={() => setActiveEnrollmentPolicyId(sp.policyId)}
                          >
                            🚀 Yes, Prepare Enrollment
                          </button>
                          <span className="intent-tag-compare">⚖️ Saved for Comparison</span>
                        </div>
                      </div>
                    ) : (
                      <div className="intent-active-box">
                        <div className="intent-active-header">
                          <span className="badge badge-verified">✓ Intent Confirmed: Enrolling</span>
                          <span className={`status-chip chip-${sp.enrollmentProgress?.status}`}>
                            {sp.enrollmentProgress?.status?.replace(/_/g, ' ')}
                          </span>
                        </div>
                        <p className="intent-active-summary">
                          {sp.enrollmentProgress?.completedSteps?.length || 0} step(s) &amp; {sp.enrollmentProgress?.completedDocuments?.length || 0} document(s) verified.
                        </p>
                        <div className="intent-active-actions">
                          <button
                            type="button"
                            className="btn btn-outline btn-xs"
                            onClick={() => setActiveEnrollmentPolicyId(sp.policyId)}
                          >
                            📘 Continue Guidance Checklist
                          </button>
                          <Link
                            to={`/profile?action=add-policy&category=${details?.category || 'health'}&policyName=${encodeURIComponent(details?.title || sp.policyId)}&company=${encodeURIComponent(details?.providerName || '')}&sumInsured=${encodeURIComponent(details?.coverageAmount || '')}`}
                            className="btn btn-success-subtle btn-xs"
                            title="Enrollment complete externally? Record in My Policies"
                          >
                            ✓ Enrolled? Move to My Policies
                          </Link>
                        </div>
                      </div>
                    )}

                    <div className="selected-card-actions">
                      <Link
                        to={`/policies/${sp.policyId}`}
                        className="btn btn-outline btn-sm"
                      >
                        View Details →
                      </Link>
                      <button
                        type="button"
                        className="btn-remove-selection"
                        onClick={() => setPolicyToRemove(sp)}
                        title="Remove from your selected list"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* SECTION D: Recommended Policies */}
        <section className="dashboard-section recommendations-section" aria-labelledby="recommendations-title">
          <div className="section-header-row">
            <div>
              <div className="section-tag-row">
                <span className="badge badge-warning">Personalized Recommendations</span>
              </div>
              <h2 id="recommendations-title" className="dash-section-title">
                Recommended Policies for You
              </h2>
              <p className="dash-section-desc">
                Suggested schemes tailored to your registered category interest, existing insurance status, and portfolio gap analysis.
              </p>
            </div>

            {/* Category Filter Pills */}
            <div className="recs-filter-group">
              <button
                type="button"
                className={`filter-pill ${activeCategoryFilter === 'all' ? 'active' : ''}`}
                onClick={() => setActiveCategoryFilter('all')}
              >
                All Schemes ({allRecommendations.length})
              </button>
              <button
                type="button"
                className={`filter-pill ${activeCategoryFilter === 'health' ? 'active' : ''}`}
                onClick={() => setActiveCategoryFilter('health')}
              >
                Health
              </button>
              <button
                type="button"
                className={`filter-pill ${activeCategoryFilter === 'agriculture' ? 'active' : ''}`}
                onClick={() => setActiveCategoryFilter('agriculture')}
              >
                Agriculture
              </button>
            </div>
          </div>

          <div className="recommendations-grid">
            {filteredRecommendations.map((rec) => {
              const isSelected = selectedPolicyIdSet.has(rec.policyId);

              return (
                <div key={rec.policyId} className={`recommendation-card match-${rec.suitabilityBadge.toLowerCase().replace(' ', '-')}`}>
                  <div className="rec-card-top">
                    <span className={`badge badge-${rec.category}`}>
                      {rec.category === 'health' ? '🩺 Health' : '🌾 Agriculture'}
                    </span>
                    <span className={`suitability-badge badge-${rec.suitabilityBadge.toLowerCase().replace(' ', '-')}`}>
                      ★ {rec.suitabilityBadge}
                    </span>
                  </div>

                  <h3 className="rec-policy-title">{rec.title}</h3>
                  <p className="rec-provider-text">🏛️ {rec.providerName}</p>

                  {/* Why this policy is recommended for you */}
                  <div className="rec-reasons-box">
                    <div className="reasons-box-header">
                      <span className="reasons-box-icon">💡</span>
                      <strong>Why this policy is recommended for you:</strong>
                    </div>
                    <ul className="reasons-list">
                      {rec.reasons.map((reason, idx) => (
                        <li key={idx}>{reason}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="rec-specs-row">
                    <div className="rec-spec">
                      <span className="spec-label">Coverage</span>
                      <span className="spec-val">{rec.coverageAmount}</span>
                    </div>
                    <div className="rec-spec">
                      <span className="spec-label">Premium</span>
                      <span className="spec-val">{rec.premium}</span>
                    </div>
                  </div>

                  {rec.keyFeatures && rec.keyFeatures.length > 0 && (
                    <ul className="rec-features-list">
                      {rec.keyFeatures.map((f, idx) => (
                        <li key={idx}>✓ {f}</li>
                      ))}
                    </ul>
                  )}

                  <div className="rec-disclaimer-note">
                    {rec.disclaimer}
                  </div>

                  <div className="rec-card-actions">
                    <Link to={`/policies/${rec.policyId}`} className="btn btn-outline btn-sm">
                      View Details →
                    </Link>
                    <Link
                      to={`/policies/${rec.policyId}#eligibility-calculator`}
                      className="btn btn-outline-secondary btn-sm"
                      title="Run preliminary eligibility test"
                    >
                      ⚡ Check Eligibility
                    </Link>
                    {isSelected ? (
                      <button
                        type="button"
                        className="btn btn-selected-state btn-sm"
                        disabled
                      >
                        ✓ In Selected List
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        disabled={selectingPolicyId === rec.policyId}
                        onClick={() => handleSelectPolicy(rec.policyId, rec.shortName || rec.title)}
                      >
                        {selectingPolicyId === rec.policyId ? 'Saving...' : '+ Select Policy'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Confirmation Modal for Removing Selection */}
      {policyToRemove && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="modal-title">
          <div className="modal-content">
            <h3 id="modal-title" className="modal-heading">Remove Selected Policy</h3>
            <p className="modal-text">
              Are you sure you want to remove{' '}
              <strong>"{policyToRemove.policyDetails?.title || policyToRemove.policyId}"</strong>{' '}
              from your selected policies?
            </p>
            <p className="modal-subtext">
              Note: This only removes the scheme from your exploratory dashboard list. It does not affect any existing policies you hold.
            </p>
            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setPolicyToRemove(null)}
                disabled={isRemoving}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={confirmRemovePolicy}
                disabled={isRemoving}
              >
                {isRemoving ? 'Removing...' : 'Yes, Remove Selection'}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Phase 7 Guidance Modals */}
      {activeEnrollmentPolicyId && (
        <EnrollmentGuidanceModal
          policyId={activeEnrollmentPolicyId}
          onClose={() => setActiveEnrollmentPolicyId(null)}
          onUpdated={fetchDashboard}
        />
      )}

      {activeRenewalPolicyId && (
        <RenewalGuidanceModal
          existingPolicyId={activeRenewalPolicyId}
          onClose={() => setActiveRenewalPolicyId(null)}
          onUpdated={fetchDashboard}
        />
      )}

      {activeClaimPolicyId && (
        <ClaimPreparationModal
          existingPolicyId={activeClaimPolicyId}
          onClose={() => setActiveClaimPolicyId(null)}
          onUpdated={fetchDashboard}
        />
      )}
    </div>
  );
}
