import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import './GuidanceModals.css';

const CLAIM_STATUS_STAGES = [
  { key: 'not_started', label: '1. Not Started' },
  { key: 'guidance_reviewed', label: '2. Guidance Reviewed' },
  { key: 'checklist_reviewed', label: '3. Checklist Checked' },
  { key: 'preparation_in_progress', label: '4. In Progress' },
  { key: 'ready_to_approach_insurer', label: '5. Ready to Approach Insurer' },
];

export default function ClaimPreparationModal({ existingPolicyId, onClose, onUpdated }) {
  const { user, getClaimGuidance, updateClaimProgress } = useAuth();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [feedback, setFeedback] = useState(null);

  // Situation Selection State: true if user is currently choosing situation
  const [isSelectingSituation, setIsSelectingSituation] = useState(false);

  // Active pathway / situation
  const [activePathway, setActivePathway] = useState('');

  // Editable claim preparation state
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
            // If user hasn't previously saved a situation, present situation selection step first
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

    if (existingPolicyId) {
      loadClaimGuidance();
    }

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
        notes: notes ? `${facilityOrSurveyNo ? `[Location/Desk: ${facilityOrSurveyNo}] ` : ''}${notes}` : facilityOrSurveyNo ? `Location/Desk: ${facilityOrSurveyNo}` : '',
      });
      setFeedback({ type: 'success', text: 'Claim preparation progress and checklist saved successfully!' });
      if (onUpdated) onUpdated();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Failed to save claim progress.' });
    } finally {
      setSaving(false);
    }
  };

  // Helper to calculate timeline compliance for incident date
  const calculateTimelineCheck = (dateStr, category, pathwayId) => {
    if (!dateStr) return null;
    const date = new Date(dateStr);
    const now = new Date();
    const diffHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

    if (category === 'agriculture' && pathwayId === 'localized_calamity') {
      if (diffHours <= 72) {
        return {
          type: 'valid',
          text: `✓ Within Statutory 72-Hour Window (${Math.floor(diffHours)} hours elapsed). Intimate immediately to secure surveyor inspection.`,
        };
      } else {
        return {
          type: 'warning',
          text: `⚠️ Over 72 Hours Elapsed (${Math.floor(diffHours / 24)} days ago). Statutory rules require intimation within 72 hours. File immediately with justification.`,
        };
      }
    }

    if (category === 'health' && pathwayId === 'cashless') {
      if (diffHours <= 24) {
        return {
          type: 'valid',
          text: `✓ Emergency Admission: Notify hospital TPA desk within 24 hours of hospital admission.`,
        };
      }
    }

    return null;
  };

  if (loading) {
    return (
      <div className="guidance-modal-backdrop" onClick={onClose}>
        <div className="guidance-modal" onClick={(e) => e.stopPropagation()}>
          <div className="guidance-modal-body" style={{ padding: '3rem', textAlign: 'center' }}>
            <div className="dashboard-spinner" style={{ margin: '0 auto 1rem' }}></div>
            <h4>Loading Claim Preparation Dossier...</h4>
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
            <h3 className="guidance-modal-title">Claim Preparation Guidance</h3>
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

  return (
    <div className="guidance-modal-backdrop" onClick={onClose}>
      <div className="guidance-modal" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="guidance-modal-header">
          <div>
            <div className="guidance-header-meta">
              <span className={`badge badge-${category}`}>
                {isHealth ? '🩺 Health Insurance' : '🌾 Agricultural Insurance'}
              </span>
              <span className="badge badge-outline">Personalised Claim Preparation</span>
            </div>
            <h3 className="guidance-modal-title">{policyName}</h3>
            <p className="guidance-modal-subtitle">Insurer / Authority: {insuranceCompany}</p>
          </div>
          <button className="guidance-modal-close" onClick={onClose} aria-label="Close modal">×</button>
        </div>

        {/* Body */}
        <div className="guidance-modal-body">
          {feedback && (
            <div className={`guidance-alert alert-${feedback.type === 'success' ? 'green' : 'red'}`}>
              <span>{feedback.text}</span>
            </div>
          )}

          {/* STEP 1: SITUATION & CLAIM NEED INQUIRY */}
          {isSelectingSituation ? (
            <div className="intent-gate-container">
              <div className="intent-gate-header">
                <span className="intent-icon">🛡️</span>
                <h4 className="intent-title">What is your claim situation?</h4>
                <p className="intent-desc">
                  InsureAssist personalises claim checklists, statutory deadlines, and submission workflows based on your exact medical or agricultural event. Select the option that best describes your need.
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
                  Continue with Selected Situation →
                </button>
              </div>
            </div>
          ) : (
            /* STEP 2 & 3: PERSONALISED CLAIM PREPARATION JOURNEY */
            <>
              {/* Active Situation Badge & Change Button */}
              <div className="active-situation-strip">
                <div>
                  <span className="situation-label">Active Claim Situation:</span>
                  <strong className="situation-name">{selectedPathwayObj?.title}</strong>
                </div>
                <button
                  type="button"
                  className="btn btn-outline btn-xs"
                  onClick={() => setIsSelectingSituation(true)}
                >
                  Change Situation
                </button>
              </div>

              {/* Time-Sensitive Statutory Notification Alert */}
              {isHealth ? (
                <div className="guidance-alert alert-blue">
                  <span className="guidance-alert-title">⏱️ Hospitalization Intimation Guidelines</span>
                  <div style={{ fontSize: '0.85rem', marginTop: '0.25rem' }}>
                    <strong>Planned Hospitalization:</strong> {selectedPathwayObj?.notificationWindow?.planned}
                  </div>
                  <div style={{ fontSize: '0.85rem', marginTop: '0.15rem' }}>
                    <strong>Emergency Admission:</strong> {selectedPathwayObj?.notificationWindow?.emergency}
                  </div>
                </div>
              ) : (
                <div className="guidance-alert alert-amber">
                  <span className="guidance-alert-title">
                    🚨 {selectedPathwayObj?.notificationWindow?.criticalRule}
                  </span>
                  <p style={{ margin: '0.25rem 0 0.5rem 0', fontSize: '0.86rem' }}>
                    {selectedPathwayObj?.notificationWindow?.warning}
                  </p>
                  <div style={{ fontSize: '0.82rem', fontWeight: 600 }}>
                    <strong>Official Reporting Channels:</strong> Crop Insurance App (pmfby.gov.in), Toll-Free 14447, or local Revenue / Agriculture Officer.
                  </div>
                </div>
              )}

              {/* Minimum Situational Context Form */}
              <div className="claim-context-box">
                <h5 className="context-box-title">Event & Incident Details</h5>
                <div className="context-fields-grid">
                  <div>
                    <label className="context-field-label">
                      {isHealth ? 'Hospital Admission / Event Date:' : 'Crop Loss Occurrence Date:'}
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
                      {isHealth ? 'Hospital Name / Empanelled TPA Desk:' : 'Affected Acreage / Survey (Khasra) Number:'}
                    </label>
                    <input
                      type="text"
                      className="context-field-input"
                      placeholder={isHealth ? 'e.g. City Care Hospital, TPA Desk 3' : 'e.g. 2.5 Hectares, Khasra #142/3'}
                      value={facilityOrSurveyNo}
                      onChange={(e) => setFacilityOrSurveyNo(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* Readiness Status Selector */}
              <div className="guidance-tracker-box">
                <div className="tracker-header">
                  <span className="tracker-title">Your Claim Preparation Readiness</span>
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

              {/* Situation-Specific Document Checklist */}
              {selectedPathwayObj?.checklist?.length > 0 && (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <h4 style={{ fontSize: '1rem', fontWeight: 700, margin: 0, color: '#0f172a' }}>
                      📑 Required Claim Document Checklist ({completedChecklist.length}/{selectedPathwayObj.checklist.length} Ready)
                    </h4>
                  </div>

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
                </div>
              )}

              {/* Step-by-Step Procedure */}
              {selectedPathwayObj?.procedureSteps?.length > 0 && (
                <div>
                  <h4 style={{ fontSize: '1rem', fontWeight: 700, margin: '0 0 0.75rem 0', color: '#0f172a' }}>
                    👣 Steps to Follow for {selectedPathwayObj.title}
                  </h4>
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
                </div>
              )}

              {/* Official Submission Channels & Helplines */}
              <div className="official-claim-channels">
                <h5 className="channels-title">Official Intimation & Claim Channels</h5>
                <div className="channels-grid">
                  {isHealth ? (
                    <>
                      <div className="channel-card primary">
                        <span className="channel-label">Hospital TPA Helpdesk</span>
                        <span className="channel-desc">Submit Ayushman card or policy number at the hospital network TPA admission desk.</span>
                      </div>
                      <div className="channel-card">
                        <span className="channel-label">Insurer Grievance / Customer Care</span>
                        <span className="channel-desc">Toll-free 24/7 authorization support for {insuranceCompany}.</span>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="channel-card primary">
                        <span className="channel-label">National Crop Insurance Portal (NCIP)</span>
                        <span className="channel-desc">Online crop loss intimation at pmfby.gov.in or official Android/iOS app.</span>
                        <a href="https://pmfby.gov.in" target="_blank" rel="noopener noreferrer" className="channel-link">
                          Open pmfby.gov.in ↗
                        </a>
                      </div>
                      <div className="channel-card">
                        <span className="channel-label">PMFBY Kisan Call Centre</span>
                        <span className="channel-desc">Toll-free 14447 (Direct 72-hour Calamity Intimation).</span>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* User Notes & Docket Tracking */}
              <div>
                <label style={{ fontSize: '0.84rem', fontWeight: 700, color: '#334155', display: 'block', marginBottom: '0.35rem' }}>
                  Personal Docket / Claim Reference Notes:
                </label>
                <input
                  type="text"
                  className="form-input"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="E.g. Ticket #98124, Intimated via 14447 on 12th Nov, Surveyor Mr. Sharma assigned"
                  maxLength={500}
                />
              </div>

              {/* Mandatory Statutory Disclaimer */}
              <p className="guidance-disclaimer-text">{disclaimer}</p>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="guidance-modal-footer">
          <div className="footer-left">
            <span>Checklist state saved to your private portfolio</span>
          </div>
          <div className="footer-actions">
            <button type="button" className="btn btn-outline btn-sm" onClick={onClose}>
              Close
            </button>
            {!isSelectingSituation && (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={handleSaveClaimProgress}
                disabled={saving}
              >
                {saving ? 'Saving...' : 'Save Claim Progress'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
