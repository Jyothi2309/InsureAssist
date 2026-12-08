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

  const [reviewed, setReviewed] = useState(false);
  const [notes, setNotes] = useState('');
  const [checkedItems, setCheckedItems] = useState([]);
  const [activeTab, setActiveTab] = useState('checklist'); // 'checklist' | 'rules'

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

    if (existingPolicyId) loadRenewal();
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
      await updateRenewalProgress(existingPolicyId, { reviewed, notes });
      setFeedback({ type: 'success', text: 'Renewal status saved.' });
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
          <div className="guidance-modal-body" style={{ padding: '2.5rem', textAlign: 'center' }}>
            <div className="dashboard-spinner" style={{ margin: '0 auto 1rem' }}></div>
            <h4>Loading Renewal Guidance...</h4>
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
        <div className="guidance-modal-header">
          <div>
            <div className="guidance-header-meta">
              <span className={`badge badge-${category}`}>
                {isHealth ? '🩺 Health' : '🌾 Agriculture'}
              </span>
              <span className="badge badge-outline">Renewal Guidance</span>
            </div>
            <h3 className="guidance-modal-title">{policyName}</h3>
            <p className="guidance-modal-subtitle">{insuranceCompany}</p>
          </div>
          <button className="guidance-modal-close" onClick={onClose} aria-label="Close modal">×</button>
        </div>

        <div className="guidance-modal-body">
          {feedback && (
            <div className={`guidance-alert alert-${feedback.type === 'success' ? 'green' : 'red'}`}>
              <span>{feedback.text}</span>
            </div>
          )}

          {/* Renewal Status Hero (Always Visible) */}
          <div className={`renewal-status-hero status-${renewalStatus.status}`}>
            <div className="renewal-hero-left">
              <h4>{renewalStatus.label}</h4>
              <p>{renewalStatus.description}</p>
              {renewalDate && (
                <small style={{ display: 'block', marginTop: '0.25rem', fontWeight: 700 }}>
                  Renewal Date:{' '}
                  {new Date(renewalDate).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}
                </small>
              )}
            </div>
            {renewalStatus.daysRemaining !== null && (
              <div className="renewal-hero-right">
                <span className="renewal-days-badge">
                  {renewalStatus.daysRemaining >= 0
                    ? `${renewalStatus.daysRemaining}d Left`
                    : `${Math.abs(renewalStatus.daysRemaining)}d Overdue`}
                </span>
              </div>
            )}
          </div>

          {/* Critical Warning Pill Always Visible */}
          <div className="guidance-alert alert-amber">
            <span className="guidance-alert-title">
              {isHealth ? '⏳ 30-Day IRDAI Grace Period' : '🌾 Seasonal Crop Cut-Offs'}
            </span>
            <span>
              {isHealth
                ? renewalRules?.gracePeriodNotice?.ruleDescription
                : `Kharif: ${renewalRules?.seasonalDeadlines?.kharifCutOff} | Rabi: ${renewalRules?.seasonalDeadlines?.rabiCutOff}`}
            </span>
          </div>

          {/* Progressive Disclosure Sub-Tabs */}
          <div className="pathway-tabs" role="tablist">
            <button
              type="button"
              className={`pathway-tab ${activeTab === 'checklist' ? 'active' : ''}`}
              onClick={() => setActiveTab('checklist')}
            >
              📑 Checklist &amp; Notes ({checkedItems.length}/{renewalRules?.renewalChecklist?.length || 0})
            </button>
            <button
              type="button"
              className={`pathway-tab ${activeTab === 'rules' ? 'active' : ''}`}
              onClick={() => setActiveTab('rules')}
            >
              📜 Statutory Rules &amp; Channels
            </button>
          </div>

          {activeTab === 'checklist' && (
            <div className="tab-section-stack">
              {renewalRules?.renewalChecklist?.length > 0 && (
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
              )}

              <div className="renewal-notes-box">
                <label className="renewal-review-toggle">
                  <input
                    type="checkbox"
                    className="checklist-checkbox"
                    checked={reviewed}
                    onChange={(e) => setReviewed(e.target.checked)}
                  />
                  Mark renewal guidance as reviewed
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Optional renewal notes (e.g. paid via portal, NCB verified)..."
                  rows={2}
                  maxLength={500}
                  className="form-input"
                  style={{ marginTop: '0.6rem', fontSize: '0.84rem' }}
                />
              </div>
            </div>
          )}

          {activeTab === 'rules' && (
            <div className="tab-section-stack">
              {isHealth && renewalRules && (
                <>
                  <div className="guidance-alert alert-blue">
                    <span className="guidance-alert-title">🛡️ {renewalRules.ncbRules?.title}</span>
                    <span>{renewalRules.ncbRules?.explanation}</span>
                  </div>

                  <div className="guidance-alert alert-red">
                    <span className="guidance-alert-title">⚠️ Consequences of Policy Lapse</span>
                    <ul className="compact-alert-list">
                      {renewalRules.lapseConsequences?.map((c, i) => (
                        <li key={i}>{c}</li>
                      ))}
                    </ul>
                  </div>
                </>
              )}

              {!isHealth && renewalRules && (
                <>
                  <div className="guidance-alert alert-blue">
                    <span className="guidance-alert-title">🚜 Loanee vs. Non-Loanee Rules</span>
                    <ul className="compact-alert-list">
                      <li><strong>Loanee (KCC):</strong> {renewalRules.loaneeVsNonLoaneeRules?.loaneeFarmers}</li>
                      <li><strong>Non-Loanee:</strong> {renewalRules.loaneeVsNonLoaneeRules?.nonLoaneeFarmers}</li>
                    </ul>
                  </div>

                  <div className="guidance-alert alert-green">
                    <span className="guidance-alert-title">🔄 Crop Change Notification</span>
                    <span>{renewalRules.cropChangeRule}</span>
                  </div>
                </>
              )}

              {renewalRules?.renewalChannels?.length > 0 && (
                <div className="channels-list-box">
                  <strong>Authorized Renewal Channels:</strong>
                  <ul className="compact-alert-list">
                    {renewalRules.renewalChannels.map((ch, i) => (
                      <li key={i}>{ch}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="guidance-modal-footer">
          <div className="footer-left">
            {reviewed && <span style={{ color: '#15803d', fontWeight: 700 }}>✓ Reviewed</span>}
          </div>
          <div className="footer-actions">
            <button type="button" className="btn btn-outline btn-sm" onClick={onClose}>Close</button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={handleSaveReview}
              disabled={saving}
            >
              {saving ? 'Saving...' : 'Save Review'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
