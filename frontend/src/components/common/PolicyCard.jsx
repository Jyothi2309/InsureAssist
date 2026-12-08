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
      setSelectFeedback('✓ Selected');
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
  } = policy;

  const isHealth = category === 'health';
  const isGovt = schemeType === 'government';
  const providerName = officialSource?.name || (isGovt ? 'Government of India' : 'Authorized Insurer');

  // One-line concise purpose
  const oneLinePurpose = description ? description.split('.')[0] + '.' : 'Verified insurance scheme.';

  return (
    <article className={`policy-card ${isHealth ? 'policy-card-health' : 'policy-card-agri'}`}>
      {/* 1. Header Badges & Compare Toggle */}
      <div className="policy-card-header">
        <div className="policy-badge-group">
          <span className={`badge ${isHealth ? 'badge-health' : 'badge-agri'}`}>
            {isHealth ? '🩺 Health' : '🌾 Agriculture'}
          </span>
          {recommendationBadge && (
            <span className={`badge ${recommendationBadge.toLowerCase().includes('strong') ? 'badge-verified' : 'badge-primary'}`}>
              ★ {recommendationBadge}
            </span>
          )}
          {eligibilityStatus && (
            <span className="badge badge-benchmark">
              {eligibilityStatus}
            </span>
          )}
        </div>

        {onToggleCompare && (
          <label className={`card-compare-label ${isSelectedForCompare ? 'is-selected' : ''}`} title="Select for side-by-side comparison">
            <input
              type="checkbox"
              checked={!!isSelectedForCompare}
              onChange={() => onToggleCompare(policy.id)}
              aria-label={`Compare ${title}`}
            />
            <span>{isSelectedForCompare ? '✓ Compared' : '+ Compare'}</span>
          </label>
        )}
      </div>

      {/* 2. Policy Title & Provider */}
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

      {/* 3. One-line Purpose */}
      <p className="policy-card-desc">{oneLinePurpose}</p>

      {/* 4. Essential Highlights (Coverage & Premium) */}
      <div className="policy-metrics-strip">
        <div className="metric-col">
          <span className="metric-label">Coverage</span>
          <span className="metric-value metric-coverage">{coverageAmount || 'Standard Limit'}</span>
        </div>
        <div className="metric-col">
          <span className="metric-label">{isHealth ? 'Premium' : 'Contribution'}</span>
          <span className="metric-value metric-premium">{premium || 'Subsidized'}</span>
        </div>
      </div>

      {/* 5. Compact Actions Footer */}
      <div className="policy-card-footer">
        <div className="card-actions-row">
          <Link
            to={`/policies/${policy.id}`}
            className={`btn ${isHealth ? 'btn-health' : 'btn-agri'} btn-sm card-btn-primary`}
          >
            View Details →
          </Link>

          {user && (
            isAlreadySelected || selectFeedback === '✓ Selected' ? (
              <span className="badge badge-verified card-saved-pill" title="Saved to your dashboard selected list">
                ✓ Saved
              </span>
            ) : (
              <button
                type="button"
                className="btn btn-outline btn-sm card-btn-select"
                onClick={handleQuickSelect}
                disabled={isSelecting}
                title="Save to your exploratory dashboard"
              >
                {isSelecting ? '...' : '+ Select'}
              </button>
            )
          )}
        </div>
      </div>
    </article>
  );
}
