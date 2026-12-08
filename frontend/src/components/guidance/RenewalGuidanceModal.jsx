import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import './GuidanceModals.css';

export default function RenewalGuidanceModal({ existingPolicyId, onClose, onUpdated }) {
  const { getRenewalGuidance, updateRenewalProgress } = useAuth();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [feedback, setFeedback] = useState(null);

  // Editable review state
  const [reviewed, setReviewed] = useState(false);
  const [notes, setNotes] = useState('');
  const [checkedItems, setCheckedItems] = useState([]);

  useEffect(() => {
    let isMounted = true;
    async function loadRenewal() {
      try {
        setLoading(true);
        setError(null);
        const result = await getRenewalGuidance(existingPolicyId);
        if (isMounted) {
          setData(result);
          if (result.userRenewalProgress) {
            setReviewed(result.userRenewalProgress.reviewed || false);
            setNotes(result.userRenewalProgress.notes || '');
          }
        }
      } catch (err) {
        if (isMounted) setError(err.message || 'Failed to load renewal guidance');
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    if (existingPolicyId) {
      loadRenewal();
    }

    return () => {
      isMounted = false;
    };
  }, [existingPolicyId]);

  const handleToggleChecklist = (itemId) => {
    setCheckedItems((prev) =>
      prev.includes(itemId) ? prev.filter((id) => id !== itemId) : [...prev, itemId]
    );
  };

  const handleSaveReview = async () => {
    try {
      setSaving(true);
      setFeedback(null);
      await updateRenewalProgress(existingPolicyId, {
        reviewed,
        notes,
      });
      setFeedback({ type: 'success', text: 'Renewal review saved to your policy record!' });
      if (onUpdated) onUpdated();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Failed to update review status.' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="guidance-modal-backdrop" onClick={onClose}>
        <div className="guidance-modal" onClick={(e) => e.stopPropagation()}>
          <div className="guidance-modal-body" style={{ padding: '3rem', textAlign: 'center' }}>
            <div className="dashboard-spinner" style={{ margin: '0 auto 1rem' }}></div>
            <h4>Calculating Policy Renewal Status & Guidelines...</h4>
          </div>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="guidance-modal-backdrop" onClick={onClose}>
        <div className="guidance-modal" onClick={(e) => e.stopPropagation()}>
          <div className="guidance-modal-header">
            <h3 className="guidance-modal-title">Renewal Guidance</h3>
            <button className="guidance-modal-close" onClick={onClose} aria-label="Close modal">×</button>
          </div>
          <div className="guidance-modal-body">
            <div className="guidance-alert alert-red">
              <span className="guidance-alert-title">Unable to Load Renewal Guidance</span>
              <span>{error || 'Policy details could not be found.'}</span>
            </div>
          </div>
          <div className="guidance-modal-footer">
            <button className="btn btn-outline btn-sm" onClick={onClose}>Close</button>
          </div>
        </div>
      </div>
    );
  }

  const { policyName, insuranceCompany, category, renewalDate, renewalStatus, renewalRules } = data;
  const isHealth = category === 'health';

  return (
    <div className="guidance-modal-backdrop" onClick={onClose}>
      <div className="guidance-modal" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="guidance-modal-header">
          <div>
            <div className="guidance-header-meta">
              <span className={`badge badge-${category}`}>
                {category === 'health' ? '🩺 Health Insurance' : '🌾 Agricultural Insurance'}
              </span>
              <span className="badge badge-outline">Renewal Advisory</span>
            </div>
            <h3 className="guidance-modal-title">{policyName}</h3>
            <p className="guidance-modal-subtitle">Insurer: {insuranceCompany}</p>
          </div>
          <button className="guidance-modal-close" onClick={onClose} aria-label="Close modal">×</button>
        </div>

        {/* Body */}
        <div className="guidance-modal-body">
          {/* Feedback alert */}
          {feedback && (
            <div className={`guidance-alert alert-${feedback.type === 'success' ? 'green' : 'red'}`}>
              <span>{feedback.text}</span>
            </div>
          )}

          {/* Dynamic Renewal Status Hero */}
          <div className={`renewal-status-hero status-${renewalStatus.status}`}>
            <div className="renewal-hero-left">
              <h4>{renewalStatus.label}</h4>
              <p>{renewalStatus.description}</p>
              {renewalDate && (
                <small style={{ display: 'block', marginTop: '0.35rem', fontWeight: 600 }}>
                  Scheduled Renewal Date:{' '}
                  {new Date(renewalDate).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}
                </small>
              )}
            </div>
            {renewalStatus.daysRemaining !== null && (
              <div className="renewal-hero-right">
                <span className="renewal-days-badge">
                  {renewalStatus.daysRemaining >= 0
                    ? `${renewalStatus.daysRemaining} Days Left`
                    : `${Math.abs(renewalStatus.daysRemaining)} Days Past`}
                </span>
              </div>
            )}
          </div>

          {/* Health-Specific Renewal Rules */}
          {isHealth && renewalRules && (
            <>
              {/* Grace Period Callout */}
              <div className="guidance-alert alert-amber">
                <span className="guidance-alert-title">
                  ⏳ 30-Day IRDAI Grace Period Rules
                </span>
                <span>{renewalRules.gracePeriodNotice?.ruleDescription}</span>
              </div>

              {/* NCB Continuity */}
              <div className="guidance-alert alert-blue">
                <span className="guidance-alert-title">
                  🛡️ {renewalRules.ncbRules?.title}
                </span>
                <span>{renewalRules.ncbRules?.explanation}</span>
              </div>

              {/* Consequences of Lapse */}
              <div>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 700, margin: '0 0 0.5rem 0', color: '#991b1b' }}>
                  ⚠️ Critical Consequences of Policy Lapse:
                </h4>
                <ul style={{ margin: 0, paddingLeft: '1.25rem', fontSize: '0.85rem', color: '#475569', lineHeight: 1.6 }}>
                  {renewalRules.lapseConsequences?.map((c, i) => (
                    <li key={i}>{c}</li>
                  ))}
                </ul>
              </div>
            </>
          )}

          {/* Agriculture-Specific Renewal Rules */}
          {!isHealth && renewalRules && (
            <>
              {/* Seasonal Deadlines Callout */}
              <div className="guidance-alert alert-amber">
                <span className="guidance-alert-title">
                  🌾 Statutory Seasonal Cut-Off Dates
                </span>
                <span>{renewalRules.seasonalDeadlines?.guidance}</span>
                <div style={{ marginTop: '0.5rem', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                  <span className="badge badge-outline">Kharif Cut-Off: {renewalRules.seasonalDeadlines?.kharifCutOff}</span>
                  <span className="badge badge-outline">Rabi Cut-Off: {renewalRules.seasonalDeadlines?.rabiCutOff}</span>
                </div>
              </div>

              {/* Loanee vs Non-Loanee Rules */}
              <div className="guidance-alert alert-blue">
                <span className="guidance-alert-title">
                  🚜 Loanee vs. Non-Loanee Farmer Renewal Rules
                </span>
                <p style={{ margin: '0 0 0.5rem 0', fontSize: '0.825rem' }}>
                  <strong>Loanee Farmers (KCC):</strong> {renewalRules.loaneeVsNonLoaneeRules?.loaneeFarmers}
                </p>
                <p style={{ margin: 0, fontSize: '0.825rem' }}>
                  <strong>Non-Loanee Farmers:</strong> {renewalRules.loaneeVsNonLoaneeRules?.nonLoaneeFarmers}
                </p>
              </div>

              {/* Crop Change Notification Rule */}
              <div style={{ fontSize: '0.825rem', color: '#334155', background: '#f8fafc', padding: '0.75rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <strong>🔄 Crop Change Rule:</strong> {renewalRules.cropChangeRule}
              </div>
            </>
          )}

          {/* Renewal Checklist */}
          {renewalRules?.renewalChecklist?.length > 0 && (
            <div>
              <h4 style={{ fontSize: '1rem', fontWeight: 700, margin: '0 0 0.5rem 0', color: '#0f172a' }}>
                📑 Policy Renewal Checklist
              </h4>
              <div className="checklist-container">
                {renewalRules.renewalChecklist.map((item) => {
                  const isChecked = checkedItems.includes(item.id);
                  return (
                    <label key={item.id} className={`checklist-item ${isChecked ? 'checked' : ''}`}>
                      <input
                        type="checkbox"
                        className="checklist-checkbox"
                        checked={isChecked}
                        onChange={() => handleToggleChecklist(item.id)}
                      />
                      <div className="checklist-content">
                        <div className="checklist-text">{item.item}</div>
                        <div className="checklist-desc">{item.description}</div>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          {/* Renewal Channels */}
          {renewalRules?.renewalChannels?.length > 0 && (
            <div>
              <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#0f172a', display: 'block', marginBottom: '0.35rem' }}>
                Authorized Renewal Channels:
              </span>
              <ul style={{ margin: 0, paddingLeft: '1.25rem', fontSize: '0.825rem', color: '#475569' }}>
                {renewalRules.renewalChannels.map((ch, i) => (
                  <li key={i}>{ch}</li>
                ))}
              </ul>
            </div>
          )}

          {/* User Review & Notes Box */}
          <div style={{ background: '#f1f5f9', padding: '1rem', borderRadius: '10px', border: '1px solid #cbd5e1' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, cursor: 'pointer', color: '#1e293b' }}>
              <input
                type="checkbox"
                className="checklist-checkbox"
                checked={reviewed}
                onChange={(e) => setReviewed(e.target.checked)}
              />
              Mark renewal guidance as reviewed for this policy
            </label>
            <div style={{ marginTop: '0.75rem' }}>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#475569', display: 'block', marginBottom: '0.25rem' }}>
                Personal Renewal Notes (Optional):
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="E.g. Renewal notice received from branch, premium due ₹6,200 via netbanking..."
                rows={2}
                maxLength={500}
                style={{
                  width: '100%',
                  padding: '0.5rem',
                  borderRadius: '6px',
                  border: '1px solid #cbd5e1',
                  fontSize: '0.825rem',
                  fontFamily: 'inherit',
                }}
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="guidance-modal-footer">
          <div className="footer-left">
            {reviewed && (
              <span style={{ color: '#15803d', fontWeight: 600 }}>✓ Marked as Reviewed</span>
            )}
          </div>
          <div className="footer-actions">
            <button type="button" className="btn btn-outline btn-sm" onClick={onClose}>
              Close
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={handleSaveReview}
              disabled={saving}
            >
              {saving ? 'Saving...' : 'Save Review Status'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
