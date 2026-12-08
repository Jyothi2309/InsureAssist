import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './GuidanceModals.css';

const ENROLLMENT_STAGES = [
  { key: 'not_started', label: '1. Intent', stepNum: 1 },
  { key: 'guidance_viewed', label: '2. Overview', stepNum: 2 },
  { key: 'requirements_reviewed', label: '3. Criteria', stepNum: 3 },
  { key: 'documents_reviewed', label: '4. Documents', stepNum: 4 },
  { key: 'ready_to_enroll', label: '5. Ready', stepNum: 5 },
];

export default function EnrollmentGuidanceModal({ policyId, onClose, onUpdated, initialIntent }) {
  const navigate = useNavigate();
  const { user, getEnrollmentGuidance, updateEnrollmentProgress } = useAuth();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const [enrollmentIntent, setEnrollmentIntent] = useState(initialIntent || 'undecided');
  const [currentStatus, setCurrentStatus] = useState('guidance_viewed');
  const [completedSteps, setCompletedSteps] = useState([]);
  const [completedDocuments, setCompletedDocuments] = useState([]);
  const [activeSubTab, setActiveSubTab] = useState('checklist'); // 'checklist' | 'steps' | 'rules'

  useEffect(() => {
    let isMounted = true;
    async function loadGuidance() {
      try {
        setLoading(true);
        setError(null);
        const result = await getEnrollmentGuidance(policyId);
        if (isMounted) {
          setData(result);
          if (result.progress) {
            const hasStarted = result.progress.status && result.progress.status !== 'not_started';
            if (hasStarted) {
              setEnrollmentIntent('willing');
              setCurrentStatus(result.progress.status);
            } else if (initialIntent) {
              setEnrollmentIntent(initialIntent);
              if (initialIntent === 'willing') {
                setCurrentStatus('guidance_viewed');
              }
            }
            setCompletedSteps(result.progress.completedSteps || []);
            setCompletedDocuments(result.progress.completedDocuments || []);
          }
        }
      } catch (err) {
        if (isMounted) setError(err.message || 'Failed to load enrollment guidance');
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    if (policyId) loadGuidance();
    return () => {
      isMounted = false;
    };
  }, [policyId, initialIntent]);

  const handleConfirmIntent = async (isWilling) => {
    if (isWilling) {
      setEnrollmentIntent('willing');
      setCurrentStatus('guidance_viewed');
      try {
        await updateEnrollmentProgress(policyId, {
          status: 'guidance_viewed',
          completedSteps: completedSteps.length > 0 ? completedSteps : ['1'],
          completedDocuments,
        });
        if (onUpdated) onUpdated();
      } catch (err) {
        console.error('Error recording initial intent:', err);
      }
    } else {
      setEnrollmentIntent('comparing');
      setFeedback({
        type: 'info',
        text: 'Kept in shortlisted policies for comparison.',
      });
      if (onUpdated) onUpdated();
    }
  };

  const handleToggleDoc = (docId) => {
    setCompletedDocuments((prev) => {
      const exists = prev.includes(docId);
      const updated = exists ? prev.filter((id) => id !== docId) : [...prev, docId];
      if (!exists && updated.length >= 2 && currentStatus === 'guidance_viewed') {
        setCurrentStatus('documents_reviewed');
      }
      return updated;
    });
  };

  const handleToggleStep = (stepNumber) => {
    const stepStr = String(stepNumber);
    setCompletedSteps((prev) =>
      prev.includes(stepStr) ? prev.filter((s) => s !== stepStr) : [...prev, stepStr]
    );
  };

  const handleSaveProgress = async () => {
    try {
      setSaving(true);
      setFeedback(null);
      await updateEnrollmentProgress(policyId, {
        status: currentStatus,
        completedSteps,
        completedDocuments,
      });
      setFeedback({ type: 'success', text: 'Enrollment progress saved.' });
      if (onUpdated) onUpdated();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Failed to save progress.' });
    } finally {
      setSaving(false);
    }
  };

  const handleNavigateToAddPolicy = () => {
    onClose();
    const cleanCoverage = data?.coverageAmount ? data.coverageAmount.replace(/[^0-9]/g, '') : '';
    const queryParams = new URLSearchParams({
      action: 'add-policy',
      category: data?.category || 'health',
      policyName: data?.title || '',
      company: data?.providerName || '',
      sumInsured: cleanCoverage,
    });
    navigate(`/profile?${queryParams.toString()}`);
  };

  if (loading) {
    return (
      <div className="guidance-modal-backdrop" onClick={onClose}>
        <div className="guidance-modal" onClick={(e) => e.stopPropagation()}>
          <div className="guidance-modal-body" style={{ padding: '2.5rem', textAlign: 'center' }}>
            <div className="dashboard-spinner" style={{ margin: '0 auto 1rem' }}></div>
            <h4>Loading Enrollment Guidance...</h4>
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
            <h3 className="guidance-modal-title">Enrollment Guidance</h3>
            <button className="guidance-modal-close" onClick={onClose} aria-label="Close modal">×</button>
          </div>
          <div className="guidance-modal-body">
            <div className="guidance-alert alert-red">
              <span className="guidance-alert-title">Unable to Load Guidance</span>
              <span>{error || 'Policy guidance could not be found.'}</span>
            </div>
          </div>
          <div className="guidance-modal-footer">
            <button className="btn btn-outline btn-sm" onClick={onClose}>Close</button>
          </div>
        </div>
      </div>
    );
  }

  const { title, category, providerName, enrollmentGuidance, disclaimer } = data;
  const currentStageIndex = ENROLLMENT_STAGES.findIndex((s) => s.key === currentStatus);
  const docsTotal = enrollmentGuidance?.requiredDocumentsChecklist?.length || 0;
  const stepsTotal = enrollmentGuidance?.procedureSteps?.length || 0;
  const primaryPortal = enrollmentGuidance?.officialPortals?.[0];

  // Clear next action hint
  const nextActionText =
    completedDocuments.length < docsTotal
      ? `Gather remaining documents (${completedDocuments.length}/${docsTotal} ready).`
      : currentStatus !== 'ready_to_enroll'
      ? 'Review application steps and mark status as Ready.'
      : 'Apply externally on the official portal, then record your policy in Profile.';

  return (
    <div className="guidance-modal-backdrop" onClick={onClose}>
      <div className="guidance-modal" onClick={(e) => e.stopPropagation()}>
        <div className="guidance-modal-header">
          <div>
            <div className="guidance-header-meta">
              <span className={`badge badge-${category}`}>
                {category === 'health' ? '🩺 Health' : '🌾 Agriculture'}
              </span>
              <span className="badge badge-outline">Enrollment Guidance</span>
            </div>
            <h3 className="guidance-modal-title">{title}</h3>
            <p className="guidance-modal-subtitle">{providerName}</p>
          </div>
          <button className="guidance-modal-close" onClick={onClose} aria-label="Close modal">×</button>
        </div>

        <div className="guidance-modal-body">
          {feedback && (
            <div className={`guidance-alert alert-${feedback.type === 'success' ? 'green' : feedback.type === 'info' ? 'blue' : 'red'}`}>
              <span>{feedback.text}</span>
            </div>
          )}

          {enrollmentIntent === 'undecided' ? (
            <div className="intent-gate-container">
              <div className="intent-gate-header">
                <span className="intent-icon">🎯</span>
                <h4 className="intent-title">Are you considering enrolling in this policy?</h4>
                <p className="intent-desc">
                  Confirm whether you want personalized enrollment checklists now or prefer to keep this saved for comparison.
                </p>
              </div>

              {user && (
                <div className="intent-user-context">
                  <span className="context-label">Profile:</span>
                  <strong>{user.fullName}</strong>
                  <span className="context-sep">•</span>
                  <span>{user.categoryInterest === 'both' ? 'Health & Agriculture' : user.categoryInterest}</span>
                </div>
              )}

              <div className="intent-choices-grid">
                <div
                  className="intent-choice-card choice-enroll"
                  onClick={() => handleConfirmIntent(true)}
                  role="button"
                  tabIndex={0}
                >
                  <div className="choice-header">
                    <span className="choice-icon">🚀</span>
                    <h5 className="choice-title">Yes, prepare for enrollment</h5>
                  </div>
                  <p className="choice-desc">
                    Unlock document checklist, application steps, and official portal links.
                  </p>
                  <button type="button" className="btn btn-primary btn-sm choice-action-btn">
                    Start Guidance →
                  </button>
                </div>

                <div
                  className="intent-choice-card choice-compare"
                  onClick={() => handleConfirmIntent(false)}
                  role="button"
                  tabIndex={0}
                >
                  <div className="choice-header">
                    <span className="choice-icon">⚖️</span>
                    <h5 className="choice-title">No, keep for comparison</h5>
                  </div>
                  <p className="choice-desc">
                    Keep shortlisted in your dashboard without starting application steps yet.
                  </p>
                  <button type="button" className="btn btn-outline btn-sm choice-action-btn">
                    Keep for Comparison
                  </button>
                </div>
              </div>
            </div>
          ) : enrollmentIntent === 'comparing' ? (
            <div className="intent-comparing-view">
              <div className="guidance-alert alert-blue">
                <span className="guidance-alert-title">Shortlisted for Comparison</span>
                <span><strong>{title}</strong> is saved in your dashboard.</span>
              </div>
              <div className="comparing-actions-row">
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => handleConfirmIntent(true)}
                >
                  🚀 Start Enrollment Guidance
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => {
                    onClose();
                    navigate(`/compare?category=${category}&ids=${policyId}`);
                  }}
                >
                  ⚖️ Compare Policies
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Visual Progress Stepper */}
              <div className="guidance-tracker-box">
                <div className="tracker-header">
                  <span className="tracker-title">Enrollment Preparation</span>
                  <span className={`tracker-badge status-${currentStatus}`}>
                    {ENROLLMENT_STAGES.find((s) => s.key === currentStatus)?.label || currentStatus}
                  </span>
                </div>
                <div className="stepper-nav">
                  {ENROLLMENT_STAGES.map((st, idx) => {
                    const isCompleted = idx < currentStageIndex;
                    const isActive = idx === currentStageIndex;
                    return (
                      <button
                        key={st.key}
                        type="button"
                        className={`stepper-step ${isCompleted ? 'completed' : ''} ${isActive ? 'active' : ''}`}
                        onClick={() => setCurrentStatus(st.key)}
                      >
                        <div className="stepper-circle">{isCompleted ? '✓' : st.stepNum}</div>
                        <span className="stepper-label">{st.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Next Action + Always-Visible Official Portal Strip */}
              <div className="next-action-bar">
                <div className="next-action-text">
                  <strong>Next Action:</strong> {nextActionText}
                </div>
                {primaryPortal && (
                  <a
                    href={primaryPortal.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-outline btn-xs"
                  >
                    Official Portal ↗
                  </a>
                )}
              </div>

              {/* Progressive Disclosure Sub-Tabs */}
              <div className="pathway-tabs" role="tablist">
                <button
                  type="button"
                  className={`pathway-tab ${activeSubTab === 'checklist' ? 'active' : ''}`}
                  onClick={() => setActiveSubTab('checklist')}
                >
                  📑 Documents ({completedDocuments.length}/{docsTotal})
                </button>
                <button
                  type="button"
                  className={`pathway-tab ${activeSubTab === 'steps' ? 'active' : ''}`}
                  onClick={() => setActiveSubTab('steps')}
                >
                  👣 Steps ({completedSteps.length}/{stepsTotal})
                </button>
                <button
                  type="button"
                  className={`pathway-tab ${activeSubTab === 'rules' ? 'active' : ''}`}
                  onClick={() => setActiveSubTab('rules')}
                >
                  🌐 Portals &amp; Rules
                </button>
              </div>

              {/* TAB 1: DOCUMENTS CHECKLIST & POST-ENROLLMENT */}
              {activeSubTab === 'checklist' && (
                <div className="tab-section-stack">
                  <div className="checklist-container">
                    {enrollmentGuidance?.requiredDocumentsChecklist?.map((doc) => {
                      const isChecked = completedDocuments.includes(doc.id);
                      return (
                        <label key={doc.id} className={`checklist-item ${isChecked ? 'checked' : ''}`}>
                          <input
                            type="checkbox"
                            className="checklist-checkbox"
                            checked={isChecked}
                            onChange={() => handleToggleDoc(doc.id)}
                          />
                          <div className="checklist-content">
                            <div className="checklist-text">
                              <span>{doc.documentName}</span>
                              {doc.required ? (
                                <span className="badge-required">Mandatory</span>
                              ) : (
                                <span className="badge-optional">Optional</span>
                              )}
                            </div>
                            <div className="checklist-desc">{doc.description}</div>
                          </div>
                        </label>
                      );
                    })}
                  </div>

                  <div className="post-enrollment-card">
                    <div className="post-enrollment-content">
                      <div className="post-enrollment-icon">✓</div>
                      <div>
                        <h5 className="post-enrollment-title">Already Enrolled Externally?</h5>
                        <p className="post-enrollment-text">
                          Record this scheme under Existing Policies to activate renewal reminders and claim prep.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-primary btn-xs post-enrollment-btn"
                      onClick={handleNavigateToAddPolicy}
                    >
                      ✓ Record in My Policies
                    </button>
                  </div>
                </div>
              )}

              {/* TAB 2: APPLICATION STEPS */}
              {activeSubTab === 'steps' && (
                <div className="procedure-timeline">
                  {enrollmentGuidance?.procedureSteps?.map((step) => {
                    const isStepDone = completedSteps.includes(String(step.stepNumber));
                    return (
                      <div
                        key={step.stepNumber}
                        className={`timeline-step-card ${isStepDone ? 'done' : ''}`}
                        onClick={() => handleToggleStep(step.stepNumber)}
                        role="button"
                        tabIndex={0}
                      >
                        <div className="step-circle">{isStepDone ? '✓' : step.stepNumber}</div>
                        <div className="step-content">
                          <div className="step-title-row">
                            <span className="step-title">{step.title}</span>
                            <span className="step-time">⏱️ {step.timeEstimate}</span>
                          </div>
                          <p className="step-desc">{step.description}</p>
                          <span className="step-channel">Channel: {step.channel}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* TAB 3: PORTALS, HELPLINES & CONSIDERATIONS */}
              {activeSubTab === 'rules' && (
                <div className="tab-section-stack">
                  <div className="channels-grid">
                    {enrollmentGuidance?.officialPortals?.map((portal, idx) => (
                      <div key={idx} className={`channel-card ${portal.isPrimary ? 'primary' : ''}`}>
                        <span className="channel-label">{portal.label}</span>
                        <span className="channel-desc">{portal.description}</span>
                        <a
                          href={portal.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="channel-link"
                        >
                          Open Portal ↗
                        </a>
                      </div>
                    ))}
                  </div>

                  {enrollmentGuidance?.helplineNumbers?.length > 0 && (
                    <div className="helplines-row">
                      {enrollmentGuidance.helplineNumbers.map((h, i) => (
                        <div key={i} className="helpline-pill">
                          <span>{h.label}:</span>
                          <span className="helpline-number">📞 {h.number}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {enrollmentGuidance?.prerequisites?.length > 0 && (
                    <div className="guidance-alert alert-blue">
                      <span className="guidance-alert-title">📋 Prerequisite Considerations</span>
                      <ul className="compact-alert-list">
                        {enrollmentGuidance.prerequisites.map((p, i) => (
                          <li key={i}>{p}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {enrollmentGuidance?.importantConsiderations?.length > 0 && (
                    <div className="guidance-alert alert-amber">
                      <span className="guidance-alert-title">⚠️ Key Scheme Considerations</span>
                      <ul className="compact-alert-list">
                        {enrollmentGuidance.importantConsiderations.map((c, i) => (
                          <li key={i}>{c}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              <p className="guidance-disclaimer-text">{disclaimer}</p>
            </>
          )}
        </div>

        <div className="guidance-modal-footer">
          <div className="footer-left">
            {enrollmentIntent === 'willing' && (
              <button
                type="button"
                className="btn btn-outline btn-xs"
                onClick={() => setEnrollmentIntent('comparing')}
              >
                Switch to Compare
              </button>
            )}
          </div>
          <div className="footer-actions">
            <button type="button" className="btn btn-outline btn-sm" onClick={onClose}>Close</button>
            {enrollmentIntent === 'willing' && (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={handleSaveProgress}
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
