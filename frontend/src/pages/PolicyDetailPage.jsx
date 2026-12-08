import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { healthPolicies, agriculturePolicies } from '../data/policiesData';
import EnrollmentGuidanceModal from '../components/guidance/EnrollmentGuidanceModal';
import './PolicyDetailPage.css';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function PolicyDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, selectPolicy } = useAuth();

  const [policy, setPolicy] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Tab State: 'scope' | 'exclusions' | 'guidance' | 'eligibility'
  const isEligHash =
    window.location.hash === '#eligibility' || window.location.hash === '#eligibility-calculator';
  const [activeTab, setActiveTab] = useState(isEligHash ? 'eligibility' : 'scope');
  const [openGuidanceAccordion, setOpenGuidanceAccordion] = useState('docs');

  // Policy Selection State
  const [isSelecting, setIsSelecting] = useState(false);
  const [selectionNotice, setSelectionNotice] = useState(null);
  const [isEnrollmentModalOpen, setIsEnrollmentModalOpen] = useState(false);

  // Eligibility Assessment State
  const [eligibilityInputs, setEligibilityInputs] = useState({
    age: '',
    coverageType: 'individual',
    isDeprivedOrBpl: 'unsure',
    isPayingIncomeTax: 'no',
    isGovtEmployee: 'no',
    cropName: '',
    season: 'kharif',
    hasLandRecord: 'yes',
  });
  const [assessmentResult, setAssessmentResult] = useState(null);
  const [assessing, setAssessing] = useState(false);
  const [assessmentError, setAssessmentError] = useState(null);

  useEffect(() => {
    if (window.location.hash === '#eligibility' || window.location.hash === '#eligibility-calculator') {
      setActiveTab('eligibility');
    }
  }, [window.location.hash]);

  useEffect(() => {
    async function fetchPolicy() {
      setLoading(true);
      setError(null);

      try {
        const res = await fetch(`${API_BASE}/api/catalogue/${id}`);
        if (res.ok) {
          const data = await res.json();
          setPolicy(data.policy);
        } else {
          // Fallback to local verified policiesData
          const localMatch = [...healthPolicies, ...agriculturePolicies].find(
            (p) => p.id === id || p.policyId === id
          );
          if (localMatch) {
            setPolicy({
              ...localMatch,
              policyId: localMatch.id,
              providerName: localMatch.officialSource?.name || 'Verified Authority',
            });
          } else {
            setError('The requested insurance policy was not found.');
          }
        }
      } catch (err) {
        const localMatch = [...healthPolicies, ...agriculturePolicies].find(
          (p) => p.id === id || p.policyId === id
        );
        if (localMatch) {
          setPolicy({
            ...localMatch,
            policyId: localMatch.id,
            providerName: localMatch.officialSource?.name || 'Verified Authority',
          });
        } else {
          setError('Unable to load policy details.');
        }
      } finally {
        setLoading(false);
      }
    }

    fetchPolicy();
  }, [id]);

  const isAlreadySelected = user?.selectedPolicies?.some(
    (sp) => sp.policyId === (policy?.policyId || id)
  );

  const handleSelectThisPolicy = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    try {
      setIsSelecting(true);
      setSelectionNotice(null);
      const res = await selectPolicy(policy.policyId || id);
      if (res.isAlreadySelected) {
        setSelectionNotice({ type: 'info', text: 'This policy is already in your selected list.' });
      } else {
        setSelectionNotice({
          type: 'success',
          text: `✓ "${policy.shortName || policy.title}" added to your dashboard selected policies!`,
        });
      }
    } catch (err) {
      setSelectionNotice({ type: 'error', text: err.message || 'Could not select policy.' });
    } finally {
      setIsSelecting(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEligibilityInputs((prev) => ({ ...prev, [name]: value }));
  };

  const handleAssessmentSubmit = async (e) => {
    e.preventDefault();
    setAssessing(true);
    setAssessmentError(null);

    try {
      const res = await fetch(`${API_BASE}/api/catalogue/${policy.policyId || id}/assess-eligibility`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(eligibilityInputs),
      });

      if (res.ok) {
        const data = await res.json();
        setAssessmentResult(data.assessment);
      } else {
        const localAssessment = performClientAssessment(policy, eligibilityInputs);
        setAssessmentResult(localAssessment);
      }
    } catch (err) {
      const localAssessment = performClientAssessment(policy, eligibilityInputs);
      setAssessmentResult(localAssessment);
    } finally {
      setAssessing(false);
    }
  };

  const performClientAssessment = (pol, inp) => {
    const checks = [];
    const explanations = [];
    let hasFailures = false;
    let hasInsufficient = false;

    if (pol.category === 'health') {
      const ageNum = Number(inp.age);
      if (!inp.age || isNaN(ageNum)) {
        checks.push({ label: 'Age Eligibility', isMet: null, requirement: '18 to 65 years' });
        explanations.push('Please enter your age to check entry age limits.');
        hasInsufficient = true;
      } else if (pol.id === 'senior-mediclaim' && (ageNum < 60 || ageNum > 80)) {
        checks.push({ label: 'Age Eligibility', isMet: false, requirement: '60 to 80 years' });
        explanations.push(`Applicant age (${ageNum}) is outside senior mediclaim limits (60–80 years).`);
        hasFailures = true;
      } else if (pol.id === 'arogya-sanjeevani' && (ageNum < 18 || ageNum > 65)) {
        checks.push({ label: 'Age Eligibility', isMet: false, requirement: '18 to 65 years' });
        explanations.push(`Applicant age (${ageNum}) is outside entry limits (18–65 years).`);
        hasFailures = true;
      } else {
        checks.push({ label: 'Age Eligibility', isMet: true, requirement: 'Age criteria satisfied' });
        explanations.push(`Your stated age (${ageNum} years) satisfies entry criteria.`);
      }

      if (pol.id === 'pmjay') {
        if (inp.isPayingIncomeTax === 'yes' || inp.isGovtEmployee === 'yes') {
          checks.push({ label: 'Public Subsidy Criteria', isMet: false, requirement: 'Non-taxpayer household' });
          explanations.push('Households with tax-paying members or permanent govt employees are excluded from AB PM-JAY.');
          hasFailures = true;
        } else if (inp.isDeprivedOrBpl === 'yes') {
          checks.push({ label: 'SECC Deprivation Status', isMet: true, requirement: 'Deprived SECC category' });
          explanations.push('Self-reported SECC deprivation category satisfies scheme targeting.');
        } else if (inp.isDeprivedOrBpl === 'no') {
          checks.push({ label: 'SECC Deprivation Status', isMet: false, requirement: 'Deprived SECC category' });
          explanations.push('General income households without SECC listing do not qualify for PM-JAY subsidies.');
          hasFailures = true;
        } else {
          checks.push({ label: 'SECC Deprivation Status', isMet: null, requirement: 'Deprived SECC category' });
          explanations.push('Eligibility depends on SECC 2011 deprivation indicators. Check your name at mera.pmjay.gov.in.');
          hasInsufficient = true;
        }
      }
    } else {
      if (!inp.cropName.trim()) {
        checks.push({ label: 'Notified Crop Verification', isMet: null, requirement: 'State notified crop' });
        explanations.push('Please enter your crop name to verify seasonal scheme notification.');
        hasInsufficient = true;
      } else {
        checks.push({ label: 'Crop Notification', isMet: true, requirement: `Notified for ${inp.season.toUpperCase()}` });
        explanations.push(`Crop "${inp.cropName}" is typically notified for ${inp.season.toUpperCase()} insurance.`);
      }

      if (inp.hasLandRecord === 'no') {
        checks.push({ label: 'Land Record / Tenancy', isMet: false, requirement: 'Valid RoR or tenant agreement' });
        explanations.push('Valid land records (Khasra/Khatauni) or registered tenant certificates are statutory requirements.');
        hasFailures = true;
      } else {
        checks.push({ label: 'Land Documentation', isMet: true, requirement: 'Valid land tenancy verified' });
        explanations.push('Stated land documentation satisfies mandatory enrollment requirements.');
      }
    }

    let status = 'meets';
    let headline = 'Based on your entries, you appear to meet the key criteria.';
    if (hasFailures) {
      status = 'may_not_meet';
      headline = 'You may not meet some statutory guidelines for this scheme.';
    } else if (hasInsufficient) {
      status = 'insufficient_info';
      headline = 'Additional details are needed to confirm preliminary eligibility.';
    }

    return {
      status,
      headline,
      checks,
      explanations,
      disclaimer: 'This preliminary assessment is for informational guidance only. Official determination rests exclusively with the designated scheme authority.',
    };
  };

  if (loading) {
    return (
      <div className="policy-detail-page">
        <div className="container" style={{ textAlign: 'center', padding: '4rem 1rem' }}>
          <p style={{ color: '#64748b', fontSize: '1.1rem' }}>Loading verified policy information...</p>
        </div>
      </div>
    );
  }

  if (error || !policy) {
    return (
      <div className="policy-detail-page">
        <div className="container" style={{ textAlign: 'center', padding: '4rem 1rem' }}>
          <h2 style={{ color: '#b91c1c', marginBottom: '1rem' }}>Policy Not Found</h2>
          <p style={{ color: '#64748b', marginBottom: '2rem' }}>
            {error || 'The requested policy could not be found.'}
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
            <Link to="/health" className="btn btn-primary btn-sm">Explore Health Policies</Link>
            <Link to="/agriculture" className="btn btn-outline btn-sm">Explore Agricultural Schemes</Link>
          </div>
        </div>
      </div>
    );
  }

  const isHealth = policy.category === 'health';
  const categoryLabel = isHealth ? 'Health Insurance' : 'Agricultural Insurance';
  const categoryPath = isHealth ? '/health' : '/agriculture';

  return (
    <div className="policy-detail-page">
      <div className="container">
        {/* Breadcrumb Navigation */}
        <nav className="detail-breadcrumbs" aria-label="Breadcrumbs">
          <Link to="/">Home</Link>
          <span className="breadcrumb-sep">/</span>
          <Link to={categoryPath}>{categoryLabel}</Link>
          <span className="breadcrumb-sep">/</span>
          <span className="breadcrumb-current">{policy.shortName || policy.title}</span>
        </nav>

        {/* Header Hero Card */}
        <header className="detail-header-card">
          <div className="detail-badge-strip">
            <span className={`badge ${isHealth ? 'badge-health' : 'badge-agri'}`}>
              {isHealth ? '🩺 Health Insurance' : '🌾 Agricultural Insurance'}
            </span>
            {policy.schemeType === 'government' ? (
              <span className="badge badge-verified">🏛️ Government Scheme</span>
            ) : policy.schemeType === 'senior' ? (
              <span className="badge badge-benchmark">👴 Senior Citizen Care</span>
            ) : (
              <span className="badge badge-benchmark">📋 Standard IRDAI Retail</span>
            )}
            <span className="badge badge-verified">✓ Official Source Verified</span>
          </div>

          <h1 className="detail-title">{policy.title}</h1>

          <div className="detail-provider-line">
            <span>Administering Authority / Insurer:</span>
            <strong className="detail-provider-bold">
              {policy.providerName || policy.officialSource?.name}
            </strong>
          </div>

          {selectionNotice && (
            <div className={`detail-alert alert-${selectionNotice.type}`}>
              <span>{selectionNotice.text}</span>
              <button
                type="button"
                className="alert-close-btn"
                onClick={() => setSelectionNotice(null)}
              >
                ✕
              </button>
            </div>
          )}

          {/* Prominent Actions Bar */}
          <div className="detail-header-actions">
            {isAlreadySelected ? (
              <button type="button" className="btn btn-card-selected btn-sm" disabled>
                ✓ In Selected List
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={handleSelectThisPolicy}
                disabled={isSelecting}
              >
                {isSelecting ? 'Saving...' : '☆ Select Policy for Dashboard'}
              </button>
            )}

            <button
              type="button"
              className={`btn btn-outline btn-sm ${activeTab === 'eligibility' ? 'btn-active-tab' : ''}`}
              onClick={() => setActiveTab('eligibility')}
            >
              ⚡ Check Eligibility
            </button>

            <Link
              to={`/compare?category=${policy.category}&ids=${policy.policyId || policy.id}`}
              className="btn btn-outline btn-sm"
            >
              ⚖️ Compare with Others
            </Link>

            {policy.officialSource?.url && (
              <a
                href={policy.officialSource.url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline btn-sm"
              >
                Official Portal ↗
              </a>
            )}
          </div>
        </header>

        {/* 4 Summary Metrics Cards */}
        <div className="detail-metrics-grid">
          <div className="metric-card">
            <span className="metric-label">Coverage / Sum Insured</span>
            <span className="metric-value">{policy.coverageAmount}</span>
            <span className="metric-note">Per family / crop hectare limit</span>
          </div>

          <div className="metric-card">
            <span className="metric-label">
              {isHealth ? 'Indicative Premium' : 'Farmer Premium Share'}
            </span>
            <span className="metric-value metric-green">{policy.premium}</span>
            <span className="metric-note">
              {policy.estimatedMonthlyBudgeting || policy.premiumFrequency}
            </span>
          </div>

          <div className="metric-card">
            <span className="metric-label">
              {isHealth ? 'Pre-Existing Waiting Period' : 'Loss Alert Window'}
            </span>
            <span className="metric-value">
              {isHealth ? policy.waitingPeriod : policy.intimationWindow}
            </span>
            <span className="metric-note">
              {isHealth ? 'Statutory waiting clause' : 'Mandatory report deadline'}
            </span>
          </div>

          <div className="metric-card">
            <span className="metric-label">
              {isHealth ? 'Co-Payment & Room Rent' : 'Payout Settlement'}
            </span>
            <span className="metric-value">
              {isHealth ? `Co-Pay: ${policy.coPayment}` : 'Direct Benefit Transfer (DBT)'}
            </span>
            <span className="metric-note">
              {isHealth ? policy.roomRentCap : policy.payoutMechanism}
            </span>
          </div>
        </div>

        {/* Responsive Tab Bar (Progressive Disclosure) */}
        <div className="detail-tabs-bar" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'scope'}
            className={`detail-tab-btn ${activeTab === 'scope' ? 'active' : ''}`}
            onClick={() => setActiveTab('scope')}
          >
            📌 Scope & Benefits
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'exclusions'}
            className={`detail-tab-btn ${activeTab === 'exclusions' ? 'active' : ''}`}
            onClick={() => setActiveTab('exclusions')}
          >
            ⚠️ Exclusions & Limits
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'guidance'}
            className={`detail-tab-btn ${activeTab === 'guidance' ? 'active' : ''}`}
            onClick={() => setActiveTab('guidance')}
          >
            📋 Application & Claims
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'eligibility'}
            className={`detail-tab-btn ${activeTab === 'eligibility' ? 'active' : ''}`}
            onClick={() => setActiveTab('eligibility')}
          >
            ⚡ Check Eligibility
          </button>
        </div>

        {/* Tab Content Panes */}
        <div className="detail-tab-content">
          {/* TAB 1: SCOPE & BENEFITS */}
          {activeTab === 'scope' && (
            <div className="tab-pane">
              <div className="detail-section-card">
                <h2 className="detail-section-heading">Scheme Overview</h2>
                <p className="detail-text-p">{policy.description}</p>
                {policy.targetBeneficiary && (
                  <div className="detail-beneficiary-box">
                    <strong>Target Group:</strong> {policy.targetBeneficiary}
                  </div>
                )}
              </div>

              {policy.keyFeatures && policy.keyFeatures.length > 0 && (
                <div className="detail-section-card">
                  <h2 className="detail-section-heading">Covered Benefits & Highlights</h2>
                  <ul className="detail-benefit-list">
                    {policy.keyFeatures.map((feat, idx) => (
                      <li key={idx} className="detail-list-item">
                        <span className="detail-icon-check">✓</span>
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: EXCLUSIONS & LIMITS */}
          {activeTab === 'exclusions' && (
            <div className="tab-pane">
              {policy.exclusions && policy.exclusions.length > 0 && (
                <div className="detail-section-card">
                  <h2 className="detail-section-heading heading-warn">
                    Important Exclusions & Conditions
                  </h2>
                  <ul className="detail-exclusion-list">
                    {policy.exclusions.map((ex, idx) => (
                      <li key={idx} className="detail-list-item">
                        <span className="detail-icon-warn">⚠️</span>
                        <span>{ex}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="detail-section-card">
                <h2 className="detail-section-heading">Statutory Waiting & Sub-Limit Terms</h2>
                <div className="detail-limits-grid">
                  <div className="limit-item">
                    <strong>Waiting Period:</strong>
                    <p>{isHealth ? policy.waitingPeriod : 'Applicable across crop seasons'}</p>
                  </div>
                  <div className="limit-item">
                    <strong>Room Rent / Co-payment:</strong>
                    <p>{isHealth ? `Room: ${policy.roomRentCap} | Co-pay: ${policy.coPayment}` : 'Standard localized surveyor deductions'}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: GUIDANCE & DOCUMENTS */}
          {activeTab === 'guidance' && (
            <div className="tab-pane">
              {/* Intent-Driven Enrollment Guidance Callout */}
              <div className="detail-section-card intent-enrollment-card">
                <div className="intent-card-header">
                  <span className="badge badge-primary">Personalised Guidance</span>
                  <h3 className="intent-title">Considering Enrolling in {policy.shortName || policy.title}?</h3>
                  <p className="intent-desc">
                    Get step-by-step guidance matching your profile, check verified eligibility requirements, track your personal document checklist, and access official application portals.
                  </p>
                </div>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => {
                    if (!user) {
                      navigate('/login');
                    } else {
                      setIsEnrollmentModalOpen(true);
                    }
                  }}
                >
                  🚀 Launch Personalised Enrollment Guidance
                </button>
              </div>

              {policy.requiredDocuments && policy.requiredDocuments.length > 0 && (
                <div className="detail-section-card">
                  <button
                    type="button"
                    className="detail-accordion-trigger"
                    onClick={() => setOpenGuidanceAccordion(openGuidanceAccordion === 'docs' ? null : 'docs')}
                    aria-expanded={openGuidanceAccordion === 'docs'}
                  >
                    <h2 className="detail-section-heading" style={{ margin: 0 }}>
                      📄 Required Documents Checklist ({policy.requiredDocuments.length})
                    </h2>
                    <span>{openGuidanceAccordion === 'docs' ? '▲' : '▼'}</span>
                  </button>
                  {openGuidanceAccordion === 'docs' && (
                    <ul className="detail-doc-list" style={{ marginTop: '1rem' }}>
                      {policy.requiredDocuments.map((doc, idx) => (
                        <li key={idx} className="detail-list-item">
                          <span className="detail-icon-doc">✓</span>
                          <span>{doc}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {policy.procedureSteps && policy.procedureSteps.length > 0 && (
                <div className="detail-section-card">
                  <button
                    type="button"
                    className="detail-accordion-trigger"
                    onClick={() => setOpenGuidanceAccordion(openGuidanceAccordion === 'steps' ? null : 'steps')}
                    aria-expanded={openGuidanceAccordion === 'steps'}
                  >
                    <h2 className="detail-section-heading" style={{ margin: 0 }}>
                      👣 Application &amp; Claim Steps ({policy.procedureSteps.length})
                    </h2>
                    <span>{openGuidanceAccordion === 'steps' ? '▲' : '▼'}</span>
                  </button>
                  {openGuidanceAccordion === 'steps' && (
                    <div className="procedure-steps-list" style={{ marginTop: '1rem' }}>
                      {policy.procedureSteps.map((step, idx) => (
                        <div key={idx} className="step-card">
                          <div className="step-number-circle">{idx + 1}</div>
                          <div className="step-text">{step}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {policy.officialSource?.url && (
                <div className="detail-official-box">
                  <div>
                    <h4>Official Authority Portal</h4>
                    <p>{policy.officialSource?.name || 'Authorized Portal'}</p>
                  </div>
                  <a
                    href={policy.officialSource.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary btn-sm"
                  >
                    Open Official Website ↗
                  </a>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: CHECK ELIGIBILITY */}
          {activeTab === 'eligibility' && (
            <div className="tab-pane">
              <div className="eligibility-assessment-card">
                <div className="eligibility-card-header">
                  <h3 className="eligibility-title">⚡ Preliminary Eligibility Self-Assessment</h3>
                  <p className="eligibility-subtitle">
                    Enter your basic profile details below to assess whether you appear to satisfy documented scheme guidelines.
                  </p>
                </div>

                <form className="eligibility-form" onSubmit={handleAssessmentSubmit}>
                  {isHealth ? (
                    <div className="form-fields-grid">
                      <div className="form-field-group">
                        <label className="field-label">Applicant Age (Years)</label>
                        <input
                          type="number"
                          name="age"
                          className="field-input"
                          placeholder="e.g. 35"
                          min="0"
                          max="120"
                          value={eligibilityInputs.age}
                          onChange={handleInputChange}
                          required
                        />
                      </div>

                      <div className="form-field-group">
                        <label className="field-label">Coverage Format</label>
                        <select
                          name="coverageType"
                          className="field-select"
                          value={eligibilityInputs.coverageType}
                          onChange={handleInputChange}
                        >
                          <option value="individual">Individual Plan</option>
                          <option value="family">Family Floater</option>
                          <option value="senior">Senior Citizen</option>
                        </select>
                      </div>

                      {policy.policyId === 'pmjay' && (
                        <>
                          <div className="form-field-group">
                            <label className="field-label">BPL / SECC Deprivation Category?</label>
                            <select
                              name="isDeprivedOrBpl"
                              className="field-select"
                              value={eligibilityInputs.isDeprivedOrBpl}
                              onChange={handleInputChange}
                            >
                              <option value="unsure">Not sure / Need to check</option>
                              <option value="yes">Yes, holds Ayushman Card / BPL</option>
                              <option value="no">No, general category</option>
                            </select>
                          </div>

                          <div className="form-field-group">
                            <label className="field-label">Does household pay Income Tax?</label>
                            <select
                              name="isPayingIncomeTax"
                              className="field-select"
                              value={eligibilityInputs.isPayingIncomeTax}
                              onChange={handleInputChange}
                            >
                              <option value="no">No</option>
                              <option value="yes">Yes</option>
                            </select>
                          </div>
                        </>
                      )}
                    </div>
                  ) : (
                    <div className="form-fields-grid">
                      <div className="form-field-group">
                        <label className="field-label">Cultivated Crop Name</label>
                        <input
                          type="text"
                          name="cropName"
                          className="field-input"
                          placeholder="e.g. Paddy, Cotton, Wheat"
                          value={eligibilityInputs.cropName}
                          onChange={handleInputChange}
                          required
                        />
                      </div>

                      <div className="form-field-group">
                        <label className="field-label">Agricultural Season</label>
                        <select
                          name="season"
                          className="field-select"
                          value={eligibilityInputs.season}
                          onChange={handleInputChange}
                        >
                          <option value="kharif">Kharif (Monsoon)</option>
                          <option value="rabi">Rabi (Winter)</option>
                          <option value="summer">Summer / Zaid</option>
                          <option value="annual">Commercial / Horticulture</option>
                        </select>
                      </div>

                      <div className="form-field-group">
                        <label className="field-label">Valid Land Record / Tenancy Agreement?</label>
                        <select
                          name="hasLandRecord"
                          className="field-select"
                          value={eligibilityInputs.hasLandRecord}
                          onChange={handleInputChange}
                        >
                          <option value="yes">Yes, have land records / tenant agreement</option>
                          <option value="no">No formal land/tenancy papers</option>
                        </select>
                      </div>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="btn btn-primary btn-assess-submit"
                    disabled={assessing}
                  >
                    {assessing ? 'Evaluating Criteria...' : 'Evaluate Preliminary Eligibility'}
                  </button>
                </form>

                {/* Assessment Result */}
                {assessmentResult && (
                  <div className={`assessment-result-box result-status-${assessmentResult.status}`}>
                    <span className={`result-badge badge-${assessmentResult.status}`}>
                      {assessmentResult.status === 'meets'
                        ? '✓ Appears Eligible'
                        : assessmentResult.status === 'may_not_meet'
                        ? '⚠️ May Not Meet Criteria'
                        : 'ℹ️ Insufficient Information'}
                    </span>

                    <h4 className="result-headline">{assessmentResult.headline}</h4>

                    {assessmentResult.explanations && assessmentResult.explanations.length > 0 && (
                      <ul className="result-explanations-list">
                        {assessmentResult.explanations.map((exp, i) => (
                          <li key={i}>{exp}</li>
                        ))}
                      </ul>
                    )}

                    {assessmentResult.checks && assessmentResult.checks.length > 0 && (
                      <table className="criteria-table">
                        <thead>
                          <tr>
                            <th>Criterion</th>
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {assessmentResult.checks.map((c, i) => (
                            <tr key={i}>
                              <td>
                                <strong>{c.label}:</strong> {c.requirement}
                              </td>
                              <td>
                                {c.isMet === true ? (
                                  <span className="text-satisfied">✓ Satisfied</span>
                                ) : c.isMet === false ? (
                                  <span className="text-unmet">✗ Unmet</span>
                                ) : (
                                  <span className="text-unverified">ℹ️ Unverified</span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}

                    <p className="safety-disclaimer-note">
                      {assessmentResult.disclaimer}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Phase 7 Personalised Enrollment Guidance Modal */}
      {isEnrollmentModalOpen && (
        <EnrollmentGuidanceModal
          policyId={policy.policyId || policy.id || id}
          onClose={() => setIsEnrollmentModalOpen(false)}
        />
      )}
    </div>
  );
}
