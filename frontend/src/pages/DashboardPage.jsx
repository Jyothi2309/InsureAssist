import React, { useState, useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import EnrollmentGuidanceModal from '../components/guidance/EnrollmentGuidanceModal';
import RenewalGuidanceModal from '../components/guidance/RenewalGuidanceModal';
import ClaimPreparationModal from '../components/guidance/ClaimPreparationModal';
import './DashboardPage.css';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const ENROLLMENT_PERCENT_MAP = {
  not_started: 0,
  guidance_viewed: 25,
  requirements_reviewed: 50,
  documents_reviewed: 75,
  ready_to_enroll: 100,
};

const CLAIM_PERCENT_MAP = {
  not_started: 0,
  guidance_reviewed: 25,
  checklist_reviewed: 50,
  preparation_in_progress: 75,
  ready_to_approach_insurer: 100,
};

export default function DashboardPage() {
  const { user, selectPolicy, removeSelectedPolicy } = useAuth();
  const [searchParams] = useSearchParams();

  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionMsg, setActionMsg] = useState(null);

  const [policyToRemove, setPolicyToRemove] = useState(null);
  const [isRemoving, setIsRemoving] = useState(false);
  const [selectingPolicyId, setSelectingPolicyId] = useState(null);

  // Guidance Modals
  const [activeEnrollmentPolicyId, setActiveEnrollmentPolicyId] = useState(null);
  const [activeRenewalPolicyId, setActiveRenewalPolicyId] = useState(null);
  const [activeClaimPolicyId, setActiveClaimPolicyId] = useState(null);

  // Recommendation filter & disclosure
  const [activeCategoryFilter, setActiveCategoryFilter] = useState('all');
  const [expandedRecIds, setExpandedRecIds] = useState({});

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

  useEffect(() => {
    const guidanceType = searchParams.get('guidance');
    const policyIdParam = searchParams.get('policyId');
    if (guidanceType && policyIdParam) {
      if (guidanceType === 'enrollment') setActiveEnrollmentPolicyId(policyIdParam);
      else if (guidanceType === 'renewal') setActiveRenewalPolicyId(policyIdParam);
      else if (guidanceType === 'claim') setActiveClaimPolicyId(policyIdParam);
    }
  }, [searchParams]);

  const getRenewalBadge = (renewalDate) => {
    if (!renewalDate) {
      return { text: 'Renewal Not Set', className: 'renewal-badge-none', urgent: false };
    }
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = new Date(renewalDate);
    target.setHours(0, 0, 0, 0);
    const diffDays = Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays > 30) {
      return { text: `Active (${diffDays}d)`, className: 'renewal-badge-upcoming', urgent: false };
    } else if (diffDays >= 0) {
      return {
        text: diffDays === 0 ? 'Due Today' : `Due in ${diffDays}d`,
        className: 'renewal-badge-approaching',
        urgent: true,
      };
    }
    return {
      text: `Overdue (${Math.abs(diffDays)}d)`,
      className: 'renewal-badge-overdue',
      urgent: true,
    };
  };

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
          text: `"${policyTitle || policyId}" saved to your shortlisted policies.`,
        });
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

  const confirmRemovePolicy = async () => {
    if (!policyToRemove) return;
    try {
      setIsRemoving(true);
      setActionMsg(null);
      await removeSelectedPolicy(policyToRemove.policyId || policyToRemove._id);
      setActionMsg({
        type: 'success',
        text: `Removed "${policyToRemove.policyDetails?.title || policyToRemove.policyId}" from shortlisted policies.`,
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

  const existingPolicies = dashboardData?.existingPolicies || [];
  const selectedPolicies = dashboardData?.selectedPolicies || [];
  const allRecommendations = dashboardData?.recommendations || [];

  // Derive visual Pending Actions list
  const pendingActions = useMemo(() => {
    const actions = [];
    for (const p of existingPolicies) {
      const renewal = getRenewalBadge(p.renewalDate);
      if (renewal.urgent) {
        actions.push({
          id: `renew-${p._id}`,
          type: 'renewal',
          badge: renewal.text,
          title: `Renew ${p.policyName}`,
          actionLabel: 'Review Renewal',
          onAction: () => setActiveRenewalPolicyId(p._id),
        });
      }
      const claimStatus = p.claimPreparation?.status;
      if (claimStatus && claimStatus !== 'not_started') {
        actions.push({
          id: `claim-${p._id}`,
          type: 'claim',
          badge: `${CLAIM_PERCENT_MAP[claimStatus] || 25}% Ready`,
          title: `Claim Prep: ${p.policyName}`,
          actionLabel: 'Resume Checklist',
          onAction: () => setActiveClaimPolicyId(p._id),
        });
      }
    }
    for (const sp of selectedPolicies) {
      const enrollStatus = sp.enrollmentProgress?.status;
      if (enrollStatus && enrollStatus !== 'not_started' && enrollStatus !== 'ready_to_enroll') {
        actions.push({
          id: `enroll-${sp.policyId}`,
          type: 'enrollment',
          badge: `${ENROLLMENT_PERCENT_MAP[enrollStatus] || 25}% Ready`,
          title: `Enrollment: ${sp.policyDetails?.shortName || sp.policyId}`,
          actionLabel: 'Continue Guidance',
          onAction: () => setActiveEnrollmentPolicyId(sp.policyId),
        });
      }
    }
    return actions;
  }, [existingPolicies, selectedPolicies]);

  if (loading) {
    return (
      <div className="dashboard-page">
        <div className="container dashboard-loading-wrapper">
          <div className="dashboard-spinner"></div>
          <h3>Loading your workspace...</h3>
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

  const filteredRecommendations =
    activeCategoryFilter === 'all'
      ? allRecommendations
      : allRecommendations.filter((r) => r.category === activeCategoryFilter);

  const selectedPolicyIdSet = new Set(selectedPolicies.map((p) => p.policyId));
  const hasExisting = existingPolicies.length > 0;

  const renderExistingPoliciesSection = () => (
    <section className="dashboard-section existing-policies-section" aria-labelledby="existing-policies-title">
      <div className="section-header-row">
        <div>
          <div className="section-tag-row">
            <span className="badge badge-verified">Active Portfolio</span>
          </div>
          <h2 id="existing-policies-title" className="dash-section-title">
            My Existing Policies
          </h2>
        </div>
        <div className="section-header-actions">
          <Link to="/profile?action=add-policy" className="btn btn-outline btn-sm">
            + Add Policy
          </Link>
          <Link to="/profile" className="btn btn-outline btn-sm">
            Manage in Profile →
          </Link>
        </div>
      </div>

      {!hasExisting ? (
        <div className="compact-record-prompt">
          <span>📋 Already holding a health or crop policy? Record it to unlock renewal &amp; claim checklists.</span>
          <Link to="/profile?action=add-policy" className="btn btn-primary btn-xs">
            + Record Policy
          </Link>
        </div>
      ) : (
        <div className="existing-policies-grid">
          {existingPolicies.map((p) => {
            const renewalBadge = getRenewalBadge(p.renewalDate);
            const claimStatus = p.claimPreparation?.status || 'not_started';
            const claimPercent = CLAIM_PERCENT_MAP[claimStatus] || 0;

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

                <div>
                  <h4 className="existing-policy-name">{p.policyName}</h4>
                  <span className="policy-provider-tag">{p.insuranceCompany}</span>
                </div>

                <div className="existing-card-metrics">
                  {p.sumInsured && (
                    <div className="metric-col">
                      <span className="metric-label">Sum Insured</span>
                      <span className="metric-val">₹{Number(p.sumInsured).toLocaleString('en-IN')}</span>
                    </div>
                  )}
                  {p.renewalDate && (
                    <div className="metric-col">
                      <span className="metric-label">Renewal</span>
                      <span className="metric-val">
                        {new Date(p.renewalDate).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </span>
                    </div>
                  )}
                </div>

                {/* Claim Preparation Visual Progress (only shown if initiated) */}
                {claimStatus !== 'not_started' && (
                  <div className="card-progress-wrap">
                    <div className="progress-meta-row">
                      <span>Claim Prep</span>
                      <strong>{claimPercent}%</strong>
                    </div>
                    <div className="progress-track">
                      <div
                        className={`progress-fill ${p.category === 'health' ? 'fill-health' : 'fill-agri'}`}
                        style={{ width: `${claimPercent}%` }}
                      />
                    </div>
                  </div>
                )}

                <div className="existing-card-actions">
                  <button
                    type="button"
                    className="btn btn-outline btn-xs"
                    onClick={() => setActiveRenewalPolicyId(p._id)}
                  >
                    🔄 Renewal
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline btn-xs"
                    onClick={() => setActiveClaimPolicyId(p._id)}
                  >
                    🛡️ {claimStatus === 'not_started' ? 'Need Help with Claim?' : 'Resume Claim'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );

  const renderSelectedPoliciesSection = () => (
    <section className="dashboard-section selected-policies-section" aria-labelledby="selected-policies-title">
      <div className="section-header-row">
        <div>
          <div className="section-tag-row">
            <span className="badge badge-primary">Shortlisted</span>
          </div>
          <h2 id="selected-policies-title" className="dash-section-title">
            Selected Policies
          </h2>
        </div>
        <span className="count-pill">{selectedPolicies.length} Saved</span>
      </div>

      {selectedPolicies.length === 0 ? (
        <div className="compact-record-prompt">
          <span>📌 Save schemes from Recommendations or the Health/Agriculture pages to track enrollment steps here.</span>
          <div className="empty-card-actions" style={{ marginTop: 0 }}>
            <Link to="/health" className="btn btn-outline btn-xs">Health</Link>
            <Link to="/agriculture" className="btn btn-outline btn-xs">Agriculture</Link>
          </div>
        </div>
      ) : (
        <div className="selected-policies-grid">
          {selectedPolicies.map((sp) => {
            const details = sp.policyDetails;
            const enrollStatus = sp.enrollmentProgress?.status || 'not_started';
            const enrollPercent = ENROLLMENT_PERCENT_MAP[enrollStatus] || 0;
            const isHealthCat = details?.category === 'health';

            return (
              <div key={sp._id} className="selected-policy-card">
                <div className="selected-card-header">
                  <span className={`badge badge-${details?.category || 'primary'}`}>
                    {isHealthCat ? '🩺 Health' : '🌾 Agriculture'}
                  </span>
                  <span className="selection-date-text">
                    {new Date(sp.selectedAt).toLocaleDateString('en-IN', {
                      month: 'short',
                      day: 'numeric',
                    })}
                  </span>
                </div>

                <div>
                  <h4 className="selected-card-title">{details?.title || sp.policyId}</h4>
                  <p className="selected-card-provider">{details?.providerName || 'Verified Scheme'}</p>
                </div>

                <div className="selected-card-numbers">
                  <div className="stat-pill">
                    <span className="stat-label">Coverage</span>
                    <span className="stat-val">{details?.coverageAmount || 'Standard'}</span>
                  </div>
                  <div className="stat-pill">
                    <span className="stat-label">Premium</span>
                    <span className="stat-val">{details?.premium || 'Subsidized'}</span>
                  </div>
                </div>

                {/* Intent Gate vs Visual Progress Bar */}
                {enrollStatus === 'not_started' ? (
                  <div className="intent-prompt-box">
                    <span className="intent-prompt-title">🎯 Interested in enrolling?</span>
                    <div className="intent-prompt-btns">
                      <button
                        type="button"
                        className="btn btn-primary btn-xs"
                        onClick={() => setActiveEnrollmentPolicyId(sp.policyId)}
                      >
                        🚀 Prepare Enrollment
                      </button>
                      <span className="intent-tag-compare">Keeping for comparison</span>
                    </div>
                  </div>
                ) : (
                  <div className="intent-active-box">
                    <div className="progress-meta-row">
                      <span className="intent-confirmed-lbl">✓ Enrollment Readiness</span>
                      <strong>{enrollPercent}%</strong>
                    </div>
                    <div className="progress-track">
                      <div
                        className={`progress-fill ${isHealthCat ? 'fill-health' : 'fill-agri'}`}
                        style={{ width: `${enrollPercent}%` }}
                      />
                    </div>
                    <div className="intent-active-actions">
                      <button
                        type="button"
                        className="btn btn-outline btn-xs"
                        onClick={() => setActiveEnrollmentPolicyId(sp.policyId)}
                      >
                        📘 Resume Steps
                      </button>
                      <Link
                        to={`/profile?action=add-policy&category=${details?.category || 'health'}&policyName=${encodeURIComponent(details?.title || sp.policyId)}&company=${encodeURIComponent(details?.providerName || '')}&sumInsured=${encodeURIComponent(details?.coverageAmount || '')}`}
                        className="btn btn-success-subtle btn-xs"
                      >
                        ✓ Record as Enrolled
                      </Link>
                    </div>
                  </div>
                )}

                <div className="selected-card-actions">
                  <Link to={`/policies/${sp.policyId}`} className="btn btn-outline btn-xs">
                    Details →
                  </Link>
                  <button
                    type="button"
                    className="btn-remove-selection"
                    onClick={() => setPolicyToRemove(sp)}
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
  );

  return (
    <div className="dashboard-page">
      <div className="container dashboard-container">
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

        {/* COMPACT WORKSPACE HEADER & KPI STRIP */}
        <section className="dashboard-welcome-card" aria-label="Workspace Summary">
          <div className="welcome-header-grid">
            <div className="welcome-avatar">
              {user?.fullName ? user.fullName.charAt(0).toUpperCase() : 'U'}
            </div>
            <div className="welcome-main-text">
              <div className="welcome-badge-row">
                <span className="badge badge-primary">Workspace</span>
                <span className="badge badge-outline">
                  {user?.categoryInterest === 'health'
                    ? '🩺 Health Focus'
                    : user?.categoryInterest === 'agriculture'
                    ? '🌾 Agriculture Focus'
                    : '🩺 Health & 🌾 Agriculture'}
                </span>
              </div>
              <h1 className="welcome-title">Welcome back, {user?.fullName}</h1>
            </div>
            <div className="welcome-profile-actions">
              <Link to="/profile" className="btn btn-outline btn-sm">
                👤 Profile &amp; Settings
              </Link>
            </div>
          </div>

          <div className="dashboard-kpi-grid">
            <div className="dash-kpi-tile">
              <span className="dash-kpi-num">{existingPolicies.length}</span>
              <span className="dash-kpi-lbl">Existing Policies</span>
            </div>
            <div className="dash-kpi-tile">
              <span className="dash-kpi-num">{selectedPolicies.length}</span>
              <span className="dash-kpi-lbl">Shortlisted</span>
            </div>
            <div className={`dash-kpi-tile ${pendingActions.length > 0 ? 'kpi-attention' : ''}`}>
              <span className="dash-kpi-num">{pendingActions.length}</span>
              <span className="dash-kpi-lbl">Pending Actions</span>
            </div>
            <div className="dash-kpi-tile">
              <span className="dash-kpi-num">{allRecommendations.length}</span>
              <span className="dash-kpi-lbl">Recommendations</span>
            </div>
          </div>
        </section>

        {/* PENDING ACTIONS STRIP (Dynamic) */}
        {pendingActions.length > 0 && (
          <section className="pending-actions-banner" aria-label="Pending Actions">
            <div className="pending-header">
              <strong>⚡ Priority Next Actions ({pendingActions.length})</strong>
            </div>
            <div className="pending-items-grid">
              {pendingActions.map((act) => (
                <div key={act.id} className="pending-action-item">
                  <div className="pending-item-meta">
                    <span className={`badge ${act.type === 'renewal' ? 'badge-warning' : 'badge-primary'}`}>
                      {act.badge}
                    </span>
                    <span className="pending-item-title">{act.title}</span>
                  </div>
                  <button
                    type="button"
                    className="btn btn-primary btn-xs"
                    onClick={act.onAction}
                  >
                    {act.actionLabel} →
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* QUICK NAVIGATION CHIPS */}
        <nav className="dashboard-quick-nav" aria-label="Quick Actions">
          <span className="quick-nav-label">Quick Actions:</span>
          <div className="quick-nav-links">
            <Link to="/health" className="quick-nav-chip">🩺 Health Catalogue</Link>
            <Link to="/agriculture" className="quick-nav-chip">🌾 Crop Schemes</Link>
            <Link to="/compare" className="quick-nav-chip">⚖️ Compare Matrix</Link>
            <Link to="/profile?action=add-policy" className="quick-nav-chip">+ Record Policy</Link>
          </div>
        </nav>

        {/* DYNAMIC PRIORITY ORDER */}
        {hasExisting ? (
          <>
            {renderExistingPoliciesSection()}
            {renderSelectedPoliciesSection()}
          </>
        ) : (
          <>
            {renderSelectedPoliciesSection()}
            {renderExistingPoliciesSection()}
          </>
        )}

        {/* RECOMMENDED POLICIES */}
        <section className="dashboard-section recommendations-section" aria-labelledby="recommendations-title">
          <div className="section-header-row">
            <div>
              <div className="section-tag-row">
                <span className="badge badge-warning">Tailored Matches</span>
              </div>
              <h2 id="recommendations-title" className="dash-section-title">
                Recommended for Your Profile
              </h2>
            </div>

            <div className="recs-filter-group">
              <button
                type="button"
                className={`filter-pill ${activeCategoryFilter === 'all' ? 'active' : ''}`}
                onClick={() => setActiveCategoryFilter('all')}
              >
                All ({allRecommendations.length})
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
              const isExpanded = !!expandedRecIds[rec.policyId];
              const topReasons = rec.reasons?.slice(0, isExpanded ? undefined : 1) || [];

              return (
                <div
                  key={rec.policyId}
                  className={`recommendation-card match-${rec.suitabilityBadge.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  <div className="rec-card-top">
                    <span className={`badge badge-${rec.category}`}>
                      {rec.category === 'health' ? '🩺 Health' : '🌾 Agriculture'}
                    </span>
                    <span className={`suitability-badge badge-${rec.suitabilityBadge.toLowerCase().replace(/\s+/g, '-')}`}>
                      ★ {rec.suitabilityBadge}
                    </span>
                  </div>

                  <div>
                    <h3 className="rec-policy-title">{rec.title}</h3>
                    <p className="rec-provider-text">{rec.providerName}</p>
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

                  {/* Concise Match Reason + Disclosure */}
                  <div className="rec-reasons-box">
                    <ul className="reasons-list">
                      {topReasons.map((reason, idx) => (
                        <li key={idx}>{reason}</li>
                      ))}
                    </ul>
                    {rec.reasons && rec.reasons.length > 1 && (
                      <button
                        type="button"
                        className="disclosure-toggle-btn"
                        onClick={() =>
                          setExpandedRecIds((prev) => ({
                            ...prev,
                            [rec.policyId]: !prev[rec.policyId],
                          }))
                        }
                      >
                        {isExpanded ? 'Show less ▲' : `Why matched (+${rec.reasons.length - 1}) ▾`}
                      </button>
                    )}
                  </div>

                  <div className="rec-card-actions">
                    <Link to={`/policies/${rec.policyId}`} className="btn btn-outline btn-xs">
                      Details →
                    </Link>
                    <Link to={`/policies/${rec.policyId}#eligibility`} className="btn btn-outline btn-xs">
                      ⚡ Eligibility
                    </Link>
                    {isSelected ? (
                      <span className="badge badge-verified">✓ Selected</span>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-primary btn-xs"
                        disabled={selectingPolicyId === rec.policyId}
                        onClick={() => handleSelectPolicy(rec.policyId, rec.shortName || rec.title)}
                      >
                        {selectingPolicyId === rec.policyId ? '...' : '+ Select'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Confirmation Modal */}
      {policyToRemove && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="modal-title">
          <div className="modal-content">
            <h3 id="modal-title" className="modal-heading">Remove Shortlisted Policy</h3>
            <p className="modal-text">
              Remove <strong>"{policyToRemove.policyDetails?.title || policyToRemove.policyId}"</strong> from your selected policies?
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
                {isRemoving ? 'Removing...' : 'Confirm Remove'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Guidance Modals */}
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
