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

  // Intent State: 'undecided' | 'willing' | 'comparing'
  const [enrollmentIntent, setEnrollmentIntent] = useState(initialIntent || 'undecided');

  // Editable progress state
  const [currentStatus, setCurrentStatus] = useState('guidance_viewed');
  const [completedSteps, setCompletedSteps] = useState([]);
  const [completedDocuments, setCompletedDocuments] = useState([]);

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

    if (policyId) {
      loadGuidance();
    }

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
        text: 'Policy retained in your shortlisted list for comparison. You can begin enrollment guidance whenever you are ready.',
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
    setCompletedSteps((prev) => {
      const exists = prev.includes(stepStr);
      return exists ? prev.filter((s) => s !== stepStr) : [...prev, stepStr];
    });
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
      setFeedback({ type: 'success', text: 'Enrollment preparation progress saved successfully!' });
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
          <div className="guidance-modal-body" style={{ padding: '3rem', textAlign: 'center' }}>
            <div className="dashboard-spinner" style={{ margin: '0 auto 1rem' }}></div>
            <h4>Loading Policy Enrollment Guidance...</h4>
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
              <span className="badge badge-outline">Personalised Enrollment Path</span>
            </div>
            <h3 className="guidance-modal-title">{title}</h3>
            <p className="guidance-modal-subtitle">Administered by: {providerName}</p>
          </div>
          <button className="guidance-modal-close" onClick={onClose} aria-label="Close modal">×</button>
        </div>

        {/* Modal Body */}
        <div className="guidance-modal-body">
          {/* Feedback alert */}
          {feedback && (
            <div className={`guidance-alert alert-${feedback.type === 'success' ? 'green' : feedback.type === 'info' ? 'blue' : 'red'}`}>
              <span>{feedback.text}</span>
            </div>
          )}

          {/* INTENT CONFIRMATION VIEW (Activated when intent is not yet confirmed) */}
          {enrollmentIntent === 'undecided' ? (
            <div className="intent-gate-container">
              <div className="intent-gate-header">
                <span className="intent-icon">🎯</span>
                <h4 className="intent-title">Are you considering enrolling in this policy?</h4>
                <p className="intent-desc">
                  InsureAssist provides personalised guidance tailored to your intent. Confirm whether you are actively preparing to apply, or simply keeping this policy shortlisted for comparison.
                </p>
              </div>

              {user && (
                <div className="intent-user-context">
                  <span className="context-label">Applicant Profile:</span>
                  <strong>{user.fullName}</strong>
                  <span className="context-sep">•</span>
                  <span>Registered Interest: {user.categoryInterest === 'both' ? 'Health & Agriculture' : user.categoryInterest}</span>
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
                    <h5 className="choice-title">Yes, I want to prepare for enrollment</h5>
                  </div>
                  <p className="choice-desc">
                    Activate the step-by-step guidance journey with criteria checks, document checklists, and verified application portals.
                  </p>
                  <button type="button" className="btn btn-primary btn-sm choice-action-btn">
                    Start Personalised Guidance →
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
                    <h5 className="choice-title">No, just keeping saved for comparison</h5>
                  </div>
                  <p className="choice-desc">
                    Retain this policy in your shortlisted dashboard without initiating the application procedure. You can compare it with alternative schemes.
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
                <p style={{ margin: '0.25rem 0 0 0' }}>
                  <strong>{title}</strong> is saved in your selected list. You have not activated the enrollment journey yet.
                </p>
              </div>

              <div className="comparing-actions-row">
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => handleConfirmIntent(true)}
                >
                  🚀 I Am Ready to Prepare for Enrollment
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => {
                    onClose();
                    navigate(`/compare?category=${category}&ids=${policyId}`);
                  }}
                >
                  ⚖️ Compare with Other Policies
                </button>
                <button type="button" className="btn btn-outline btn-sm" onClick={onClose}>
                  Done
                </button>
              </div>
            </div>
          ) : (
            /* FULL PERSONALISED ENROLLMENT GUIDANCE JOURNEY */
            <>
              {/* User Personalisation Strip */}
              {user && (
                <div className="guidance-personal-strip">
                  <div className="strip-left">
                    <span className="strip-avatar">{user.fullName.charAt(0).toUpperCase()}</span>
                    <div>
                      <span className="strip-name">Guidance Prepared for: <strong>{user.fullName}</strong></span>
                      <span className="strip-sub">Interest: {user.categoryInterest === 'both' ? 'Health & Agriculture' : user.categoryInterest}</span>
                    </div>
                  </div>
                  <span className="badge badge-success">✓ Intent Confirmed: Enrolling</span>
                </div>
              )}

              {/* Progress Stepper */}
              <div className="guidance-tracker-box">
                <div className="tracker-header">
                  <span className="tracker-title">Your Enrollment Preparation Progress</span>
                  <span className={`tracker-badge status-${currentStatus}`}>
                    Status: {ENROLLMENT_STAGES.find((s) => s.key === currentStatus)?.label || currentStatus}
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
                        title={`Mark status as ${st.label}`}
                      >
                        <div className="stepper-circle">
                          {isCompleted ? '✓' : st.stepNum}
                        </div>
                        <span className="stepper-label">{st.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Prerequisites & Eligibility Checks */}
              {enrollmentGuidance?.prerequisites?.length > 0 && (
                <div className="guidance-alert alert-blue">
                  <span className="guidance-alert-title">📋 Prerequisite Eligibility Considerations</span>
                  <ul style={{ margin: '0.35rem 0 0 1.25rem', padding: 0 }}>
                    {enrollmentGuidance.prerequisites.map((p, i) => (
                      <li key={i}>{p}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Official Application Channels & Helplines */}
              <div>
                <h4 style={{ fontSize: '1rem', fontWeight: 700, margin: '0 0 0.5rem 0', color: '#0f172a' }}>
                  🌐 Official Application Portals & Channels
                </h4>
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
                        Open Official Portal ↗
                      </a>
                    </div>
                  ))}
                </div>

                {/* Helpline Numbers */}
                {enrollmentGuidance?.helplineNumbers?.length > 0 && (
                  <div style={{ marginTop: '0.75rem' }}>
                    <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#475569', display: 'block', marginBottom: '0.35rem' }}>
                      Toll-Free Verification Helplines:
                    </span>
                    <div className="helplines-row">
                      {enrollmentGuidance.helplineNumbers.map((h, i) => (
                        <div key={i} className="helpline-pill">
                          <span>{h.label}:</span>
                          <span className="helpline-number">📞 {h.number}</span>
                          <small style={{ color: '#64748b' }}>({h.timings})</small>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Required Documents Checklist */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <h4 style={{ fontSize: '1rem', fontWeight: 700, margin: 0, color: '#0f172a' }}>
                    📑 Required Documents Checklist ({completedDocuments.length}/{enrollmentGuidance?.requiredDocumentsChecklist?.length || 0} Ready)
                  </h4>
                </div>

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
              </div>

              {/* Step-by-Step Procedure */}
              <div>
                <h4 style={{ fontSize: '1rem', fontWeight: 700, margin: '0 0 0.75rem 0', color: '#0f172a' }}>
                  👣 Application Procedure Checklist
                </h4>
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
                          <span className="step-channel">Official Channel: {step.channel}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Policy-Specific Considerations */}
              {enrollmentGuidance?.importantConsiderations?.length > 0 && (
                <div className="guidance-alert alert-amber">
                  <span className="guidance-alert-title">⚠️ Scheme-Specific Considerations</span>
                  <ul style={{ margin: '0.35rem 0 0 1.25rem', padding: 0 }}>
                    {enrollmentGuidance.importantConsiderations.map((c, i) => (
                      <li key={i}>{c}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Post-Enrollment Transition Box */}
              <div className="post-enrollment-card">
                <div className="post-enrollment-content">
                  <div className="post-enrollment-icon">✓</div>
                  <div>
                    <h5 className="post-enrollment-title">Completed Enrollment on the Official Portal?</h5>
                    <p className="post-enrollment-text">
                      Once you have received your policy documentation or Ayushman card externally, record it under <strong>Existing Policies</strong> in your profile. This activates automatic renewal reminders and claim guidance.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-primary btn-sm post-enrollment-btn"
                  onClick={handleNavigateToAddPolicy}
                >
                  ✓ Record as Enrolled Policy in Profile
                </button>
              </div>

              {/* Statutory Disclaimer */}
              <p className="guidance-disclaimer-text">{disclaimer}</p>
            </>
          )}
        </div>

        {/* Modal Footer */}
        <div className="guidance-modal-footer">
          <div className="footer-left">
            {enrollmentIntent === 'willing' && (
              <button
                type="button"
                className="btn btn-outline btn-xs"
                onClick={() => setEnrollmentIntent('comparing')}
              >
                Switch to Compare Mode
              </button>
            )}
          </div>
          <div className="footer-right">
            <button className="btn btn-outline btn-sm" onClick={onClose}>Close</button>
            {enrollmentIntent === 'willing' && (
              <button
                className="btn btn-primary btn-sm"
                onClick={handleSaveProgress}
                disabled={saving}
              >
                {saving ? 'Saving...' : 'Save Guidance Progress'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
