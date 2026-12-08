import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import './GuidanceModals.css';

const CLAIM_STATUS_STAGES = [
  { key: 'not_started', label: '1. Start' },
  { key: 'guidance_reviewed', label: '2. Reviewed' },
  { key: 'checklist_reviewed', label: '3. Checklist' },
  { key: 'preparation_in_progress', label: '4. Preparing' },
  { key: 'ready_to_approach_insurer', label: '5. Ready' },
];

export default function ClaimPreparationModal({ existingPolicyId, onClose, onUpdated }) {
  const { getClaimGuidance, updateClaimProgress } = useAuth();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const [isSelectingSituation, setIsSelectingSituation] = useState(false);
  const [activePathway, setActivePathway] = useState('');
  const [activeSubTab, setActiveSubTab] = useState('checklist'); // 'checklist' | 'steps' | 'context'

  const [currentStatus, setCurrentStatus] = useState('guidance_reviewed');
  const [completedChecklist, setCompletedChecklist] = useState([]);
  const [incidentDate, setIncidentDate] = useState('');
  const [facilityOrSurveyNo, setFacilityOrSurveyNo] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    let isMounted = true;
    async function loadClaimGuidance() {
      try {
        setLoading(true);
        setError(null);
        const result = await getClaimGuidance(existingPolicyId);
        if (isMounted) {
          setData(result);
          const pathways = result.claimGuidance?.pathways || [];
          const savedPathway = result.userClaimProgress?.claimType;

          if (savedPathway && pathways.some((p) => p.pathwayId === savedPathway)) {
            setActivePathway(savedPathway);
            setIsSelectingSituation(false);
          } else if (pathways.length > 0) {
            setActivePathway(pathways[0].pathwayId);
            if (!result.userClaimProgress?.status || result.userClaimProgress?.status === 'not_started') {
              setIsSelectingSituation(true);
            }
          }

          if (result.userClaimProgress) {
            setCurrentStatus(
              result.userClaimProgress.status === 'not_started'
                ? 'guidance_reviewed'
                : result.userClaimProgress.status
            );
            setCompletedChecklist(result.userClaimProgress.completedChecklist || []);
            setIncidentDate(
              result.userClaimProgress.incidentDate
                ? result.userClaimProgress.incidentDate.slice(0, 10)
                : ''
            );
            setNotes(result.userClaimProgress.notes || '');
          }
        }
      } catch (err) {
        if (isMounted) setError(err.message || 'Failed to load claim preparation guidance');
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    if (existingPolicyId) loadClaimGuidance();
    return () => {
      isMounted = false;
    };
  }, [existingPolicyId]);

  const handleToggleChecklist = (itemId) => {
    setCompletedChecklist((prev) => {
      const exists = prev.includes(itemId);
      const updated = exists ? prev.filter((id) => id !== itemId) : [...prev, itemId];
      if (!exists && updated.length >= 2 && currentStatus === 'guidance_reviewed') {
        setCurrentStatus('preparation_in_progress');
      }
      return updated;
    });
  };

  const handleSaveClaimProgress = async () => {
    try {
      setSaving(true);
      setFeedback(null);
      await updateClaimProgress(existingPolicyId, {
        status: currentStatus,
        claimType: activePathway,
        completedChecklist,
        incidentDate: incidentDate || null,
        notes: notes
          ? `${facilityOrSurveyNo ? `[Location/Desk: ${facilityOrSurveyNo}] ` : ''}${notes}`
          : facilityOrSurveyNo
          ? `Location/Desk: ${facilityOrSurveyNo}`
          : '',
      });
      setFeedback({ type: 'success', text: 'Claim preparation progress saved.' });
      if (onUpdated) onUpdated();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Failed to save claim progress.' });
    } finally {
      setSaving(false);
    }
  };

  const calculateTimelineCheck = (dateStr, category, pathwayId) => {
    if (!dateStr) return null;
    const date = new Date(dateStr);
    const now = new Date();
    const diffHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

    if (category === 'agriculture' && pathwayId === 'localized_calamity') {
      if (diffHours <= 72) {
        return {
          type: 'valid',
          text: `✓ Within 72-Hour Window (${Math.floor(diffHours)}h elapsed). Report immediately.`,
        };
      }
      return {
        type: 'warning',
        text: `⚠️ Over 72 Hours (${Math.floor(diffHours / 24)}d ago). File immediately with written justification.`,
      };
    }

    if (category === 'health' && pathwayId === 'cashless' && diffHours <= 24) {
      return {
        type: 'valid',
        text: '✓ Notify hospital TPA desk within 24 hours of emergency admission.',
      };
    }
    return null;
  };

  if (loading) {
    return (
      <div className="guidance-modal-backdrop" onClick={onClose}>
        <div className="guidance-modal" onClick={(e) => e.stopPropagation()}>
          <div className="guidance-modal-body" style={{ padding: '2.5rem', textAlign: 'center' }}>
            <div className="dashboard-spinner" style={{ margin: '0 auto 1rem' }}></div>
            <h4>Loading Claim Guidance...</h4>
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
            <h3 className="guidance-modal-title">Claim Preparation</h3>
            <button className="guidance-modal-close" onClick={onClose} aria-label="Close modal">×</button>
          </div>
          <div className="guidance-modal-body">
            <div className="guidance-alert alert-red">
              <span className="guidance-alert-title">Unable to Load Guidance</span>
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

  const { policyName, insuranceCompany, category, claimGuidance, disclaimer } = data;
  const isHealth = category === 'health';
  const pathways = claimGuidance?.pathways || [];
  const selectedPathwayObj = pathways.find((p) => p.pathwayId === activePathway) || pathways[0];
  const timelineCheck = calculateTimelineCheck(incidentDate, category, activePathway);
  const checklistTotal = selectedPathwayObj?.checklist?.length || 0;

  return (
    <div className="guidance-modal-backdrop" onClick={onClose}>
      <div className="guidance-modal" onClick={(e) => e.stopPropagation()}>
        <div className="guidance-modal-header">
          <div>
            <div className="guidance-header-meta">
              <span className={`badge badge-${category}`}>
                {isHealth ? '🩺 Health' : '🌾 Agriculture'}
              </span>
              <span className="badge badge-outline">Claim Preparation</span>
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

          {isSelectingSituation ? (
            <div className="intent-gate-container">
              <div className="intent-gate-header">
                <span className="intent-icon">🛡️</span>
                <h4 className="intent-title">Select Your Claim Situation</h4>
                <p className="intent-desc">
                  Choose the scenario that matches your event to load the exact checklist and deadlines.
                </p>
              </div>

              <div className="pathway-choices-list">
                {pathways.map((pw) => (
                  <div
                    key={pw.pathwayId}
                    className={`pathway-choice-card ${activePathway === pw.pathwayId ? 'selected' : ''}`}
                    onClick={() => setActivePathway(pw.pathwayId)}
                    role="button"
                    tabIndex={0}
                  >
                    <div className="pathway-choice-radio">
                      <input
                        type="radio"
                        name="claimPathway"
                        checked={activePathway === pw.pathwayId}
                        onChange={() => setActivePathway(pw.pathwayId)}
                      />
                    </div>
                    <div className="pathway-choice-info">
                      <h5 className="pathway-choice-title">{pw.title}</h5>
                      <p className="pathway-choice-desc">{pw.overview}</p>
                      {pw.notificationWindow && (
                        <span className="pathway-window-pill">
                          ⏱️ {isHealth ? pw.notificationWindow.planned || pw.notificationWindow.emergency : pw.notificationWindow.criticalRule}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="situation-continue-bar">
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => setIsSelectingSituation(false)}
                >
                  Continue →
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Active Situation & Official Channel Strip */}
              <div className="active-situation-strip">
                <div>
                  <span className="situation-label">Situation:</span>
                  <strong className="situation-name">{selectedPathwayObj?.title}</strong>
                </div>
                <button
                  type="button"
                  className="btn btn-outline btn-xs"
                  onClick={() => setIsSelectingSituation(true)}
                >
                  Change
                </button>
              </div>

              {/* Critical Time Window Warning (Always Visible) */}
              {isHealth ? (
                <div className="guidance-alert alert-blue">
                  <span className="guidance-alert-title">⏱️ Hospital Intimation Window</span>
                  <span>
                    <strong>Planned:</strong> {selectedPathwayObj?.notificationWindow?.planned} |{' '}
                    <strong>Emergency:</strong> {selectedPathwayObj?.notificationWindow?.emergency}
                  </span>
                </div>
              ) : (
                <div className="guidance-alert alert-amber">
                  <span className="guidance-alert-title">
                    🚨 {selectedPathwayObj?.notificationWindow?.criticalRule}
                  </span>
                  <span>
                    Report via{' '}
                    <a href="https://pmfby.gov.in" target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'underline', fontWeight: 700 }}>
                      pmfby.gov.in
                    </a>{' '}
                    or Toll-Free <strong>14447</strong>.
                  </span>
                </div>
              )}

              {/* Readiness Stage Pills */}
              <div className="guidance-tracker-box">
                <div className="tracker-header">
                  <span className="tracker-title">Preparation Readiness</span>
                  <span className={`tracker-badge status-${currentStatus}`}>
                    {CLAIM_STATUS_STAGES.find((s) => s.key === currentStatus)?.label || currentStatus}
                  </span>
                </div>
                <div className="claim-stage-pills">
                  {CLAIM_STATUS_STAGES.map((st) => (
                    <button
                      key={st.key}
                      type="button"
                      className={`claim-stage-pill ${currentStatus === st.key ? 'active' : ''}`}
                      onClick={() => setCurrentStatus(st.key)}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Progressive Disclosure Sub-Tabs */}
              <div className="pathway-tabs" role="tablist">
                <button
                  type="button"
                  className={`pathway-tab ${activeSubTab === 'checklist' ? 'active' : ''}`}
                  onClick={() => setActiveSubTab('checklist')}
                >
                  📑 Documents ({completedChecklist.length}/{checklistTotal})
                </button>
                <button
                  type="button"
                  className={`pathway-tab ${activeSubTab === 'steps' ? 'active' : ''}`}
                  onClick={() => setActiveSubTab('steps')}
                >
                  👣 Steps ({selectedPathwayObj?.procedureSteps?.length || 0})
                </button>
                <button
                  type="button"
                  className={`pathway-tab ${activeSubTab === 'context' ? 'active' : ''}`}
                  onClick={() => setActiveSubTab('context')}
                >
                  📝 Incident &amp; Notes
                </button>
              </div>

              {activeSubTab === 'checklist' && selectedPathwayObj?.checklist && (
                <div className="checklist-container">
                  {selectedPathwayObj.checklist.map((item) => {
                    const isChecked = completedChecklist.includes(item.id);
                    return (
                      <label key={item.id} className={`checklist-item ${isChecked ? 'checked' : ''}`}>
                        <input
                          type="checkbox"
                          className="checklist-checkbox"
                          checked={isChecked}
                          onChange={() => handleToggleChecklist(item.id)}
                        />
                        <div className="checklist-content">
                          <div className="checklist-text">
                            <span>{item.item}</span>
                            {item.required ? (
                              <span className="badge-required">Mandatory</span>
                            ) : (
                              <span className="badge-optional">If Applicable</span>
                            )}
                          </div>
                          <div className="checklist-desc">{item.desc}</div>
                        </div>
                      </label>
                    );
                  })}
                </div>
              )}

              {activeSubTab === 'steps' && selectedPathwayObj?.procedureSteps && (
                <div className="procedure-timeline">
                  {selectedPathwayObj.procedureSteps.map((step) => (
                    <div key={step.step} className="timeline-step">
                      <div className="timeline-number">{step.step}</div>
                      <div className="timeline-card">
                        <h5 className="timeline-step-title">{step.title}</h5>
                        <p className="timeline-step-desc">{step.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeSubTab === 'context' && (
                <div className="tab-section-stack">
                  <div className="claim-context-box">
                    <div className="context-fields-grid">
                      <div>
                        <label className="context-field-label">
                          {isHealth ? 'Admission / Event Date' : 'Crop Loss Date'}
                        </label>
                        <input
                          type="date"
                          className="context-field-input"
                          value={incidentDate}
                          onChange={(e) => setIncidentDate(e.target.value)}
                        />
                        {timelineCheck && (
                          <span className={`timeline-hint ${timelineCheck.type}`}>
                            {timelineCheck.text}
                          </span>
                        )}
                      </div>
                      <div>
                        <label className="context-field-label">
                          {isHealth ? 'Hospital / TPA Desk' : 'Survey (Khasra) & Area'}
                        </label>
                        <input
                          type="text"
                          className="context-field-input"
                          placeholder={isHealth ? 'e.g. City Hospital, Desk 2' : 'e.g. 2 Ha, Khasra #142'}
                          value={facilityOrSurveyNo}
                          onChange={(e) => setFacilityOrSurveyNo(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="context-field-label">Personal Claim / Docket Notes</label>
                    <input
                      type="text"
                      className="form-input"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="e.g. Docket #98124, reported via helpline 14447"
                      maxLength={500}
                    />
                  </div>
                </div>
              )}

              <p className="guidance-disclaimer-text">{disclaimer}</p>
            </>
          )}
        </div>

        <div className="guidance-modal-footer">
          <div className="footer-left">
            <span>Preparation checklist only — insurer decides final claim</span>
          </div>
          <div className="footer-actions">
            <button type="button" className="btn btn-outline btn-sm" onClick={onClose}>Close</button>
            {!isSelectingSituation && (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={handleSaveClaimProgress}
                disabled={saving}
              >
                {saving ? 'Saving...' : 'Save Progress'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
