import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './PolicyCard.css';

export default function PolicyCard({
  policy,
  isSelectedForCompare,
  onToggleCompare,
  recommendationBadge,
  eligibilityStatus,
}) {
  const { user, selectPolicy } = useAuth();
  const navigate = useNavigate();
  const [isSelecting, setIsSelecting] = useState(false);
  const [selectFeedback, setSelectFeedback] = useState(null);
  const [showHighlights, setShowHighlights] = useState(false);

  const policyKey = policy.policyId || policy.id;
  const isAlreadySelected = user?.selectedPolicies?.some((sp) => sp.policyId === policyKey);

  const handleQuickSelect = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      navigate('/login');
      return;
    }
    try {
      setIsSelecting(true);
      await selectPolicy(policyKey);
      setSelectFeedback('✓ Saved');
    } catch (err) {
      setSelectFeedback('Error');
    } finally {
      setIsSelecting(false);
    }
  };

  const {
    title,
    category,
    schemeType,
    officialSource,
    description,
    coverageAmount,
    premium,
    waitingPeriod,
    intimationWindow,
    keyFeatures,
  } = policy;

  const isHealth = category === 'health';
  const isGovt = schemeType === 'government';
  const providerName = officialSource?.name || (isGovt ? 'Government of India' : 'Authorized Insurer');
  const oneLinePurpose = description ? description.split('.')[0] + '.' : 'Verified insurance scheme.';
  const highlights = Array.isArray(keyFeatures) ? keyFeatures.slice(0, 3) : [];

  return (
    <article className={`policy-card ${isHealth ? 'policy-card-health' : 'policy-card-agri'}`}>
      {/* 1. Top Badges & Compare Toggle */}
      <div className="policy-card-header">
        <div className="policy-badge-group">
          <span className={`badge ${isGovt ? 'badge-verified' : 'badge-benchmark'}`}>
            {isGovt ? '🏛️ Govt Scheme' : '📋 Standard'}
          </span>
          {recommendationBadge && (
            <span className={`badge ${recommendationBadge.toLowerCase().includes('strong') ? 'badge-primary' : 'badge-outline'}`}>
              ★ {recommendationBadge}
            </span>
          )}
          {eligibilityStatus && (
            <span className="badge badge-benchmark">{eligibilityStatus}</span>
          )}
        </div>

        {onToggleCompare && (
          <label className={`card-compare-label ${isSelectedForCompare ? 'is-selected' : ''}`} title="Compare side-by-side">
            <input
              type="checkbox"
              checked={!!isSelectedForCompare}
              onChange={() => onToggleCompare(policy.id)}
              aria-label={`Compare ${title}`}
            />
            <span>{isSelectedForCompare ? '✓ Compare' : '+ Compare'}</span>
          </label>
        )}
      </div>

      {/* 2. Title & Verified Provider */}
      <div className="policy-title-block">
        <h3 className="policy-card-title">
          <Link to={`/policies/${policy.id}`}>{title}</Link>
        </h3>
        <p className="policy-provider-line">
          <span className="provider-name">{providerName}</span>
          {officialSource?.isVerified && (
            <span className="provider-verified-icon" title="Official source verified">✓</span>
          )}
        </p>
      </div>

      {/* 3. One-Line Purpose */}
      <p className="policy-card-desc">{oneLinePurpose}</p>

      {/* 4. Scannable Key Specs */}
      <div className="policy-metrics-strip">
        <div className="metric-col">
          <span className="metric-label">Coverage</span>
          <span className="metric-value metric-coverage">{coverageAmount || 'Standard'}</span>
        </div>
        <div className="metric-col">
          <span className="metric-label">{isHealth ? 'Premium' : 'Farmer Share'}</span>
          <span className="metric-value metric-premium">{premium || 'Subsidized'}</span>
        </div>
      </div>

      <div className="policy-spec-chip-row">
        <span className="policy-spec-chip">
          {isHealth
            ? `⏳ Wait: ${waitingPeriod || 'Standard'}`
            : `⏱️ Loss Alert: ${intimationWindow || '72 Hours'}`}
        </span>
      </div>

      {/* 5. Progressive Disclosure: Expandable Highlights */}
      {highlights.length > 0 && (
        <div className="card-disclosure-block">
          <button
            type="button"
            className="disclosure-toggle-btn"
            onClick={() => setShowHighlights((prev) => !prev)}
            aria-expanded={showHighlights}
          >
            <span>{showHighlights ? 'Hide Key Benefits ▲' : `Key Benefits (${highlights.length}) ▾`}</span>
          </button>

          {showHighlights && (
            <ul className="card-highlights-list">
              {highlights.map((feat, idx) => (
                <li key={idx}>✓ {feat}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* 6. Clean Footer Actions */}
      <div className="policy-card-footer">
        <div className="card-actions-row">
          <Link
            to={`/policies/${policy.id}`}
            className={`btn ${isHealth ? 'btn-health' : 'btn-agri'} btn-sm card-btn-primary`}
          >
            View Details →
          </Link>

          {user && (
            isAlreadySelected || selectFeedback === '✓ Saved' ? (
              <span className="badge badge-verified card-saved-pill" title="Saved to dashboard">
                ✓ Saved
              </span>
            ) : (
              <button
                type="button"
                className="btn btn-outline btn-sm card-btn-select"
                onClick={handleQuickSelect}
                disabled={isSelecting}
                title="Save to your dashboard"
              >
                {isSelecting ? '...' : '+ Save'}
              </button>
            )
          )}
        </div>
      </div>
    </article>
  );
}
