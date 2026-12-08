import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { healthPolicies, agriculturePolicies } from '../data/policiesData';
import './PolicyComparePage.css';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const CORE_HEALTH_KEYS = new Set([
  'providerName',
  'coverageAmount',
  'premium',
  'waitingPeriod',
  'roomRentCap',
  'coPayment',
]);

const CORE_AGRI_KEYS = new Set([
  'providerName',
  'coverageAmount',
  'premium',
  'subsidyShare',
  'intimationWindow',
  'payoutMechanism',
]);

export default function PolicyComparePage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const currentCategory = searchParams.get('category') === 'agriculture' ? 'agriculture' : 'health';
  const initialIds = (searchParams.get('ids') || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const [activeCategory, setActiveCategory] = useState(currentCategory);
  const [availablePolicies, setAvailablePolicies] = useState([]);
  const [selectedIds, setSelectedIds] = useState(
    initialIds.length >= 2
      ? initialIds
      : currentCategory === 'health'
      ? ['pmjay', 'arogya-sanjeevani']
      : ['pmfby', 'rwbcis']
  );

  const [comparisonData, setComparisonData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showExtendedDetails, setShowExtendedDetails] = useState(false);
  const [showDisclaimers, setShowDisclaimers] = useState(false);

  // 1. Fetch available policies for active category
  useEffect(() => {
    async function loadAvailable() {
      try {
        const res = await fetch(`${API_BASE}/api/catalogue?category=${activeCategory}`);
        if (res.ok) {
          const data = await res.json();
          setAvailablePolicies(data.policies || []);
        } else {
          const localList = activeCategory === 'health' ? healthPolicies : agriculturePolicies;
          setAvailablePolicies(localList.map((p) => ({ ...p, policyId: p.id })));
        }
      } catch (err) {
        const localList = activeCategory === 'health' ? healthPolicies : agriculturePolicies;
        setAvailablePolicies(localList.map((p) => ({ ...p, policyId: p.id })));
      }
    }

    loadAvailable();
  }, [activeCategory]);

  // 2. Perform comparison when selectedIds change
  useEffect(() => {
    async function loadComparison() {
      if (selectedIds.length < 2) {
        setComparisonData(null);
        return;
      }

      setLoading(true);

      try {
        const res = await fetch(`${API_BASE}/api/catalogue/compare`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ policyIds: selectedIds }),
        });

        if (res.ok) {
          const data = await res.json();
          setComparisonData(data);
        } else {
          setComparisonData(buildClientComparison(activeCategory, selectedIds));
        }
      } catch (err) {
        setComparisonData(buildClientComparison(activeCategory, selectedIds));
      } finally {
        setLoading(false);
      }
    }

    loadComparison();

    setSearchParams(
      { category: activeCategory, ids: selectedIds.join(',') },
      { replace: true }
    );
  }, [selectedIds, activeCategory]);

  const handleCategorySwitch = (cat) => {
    if (cat === activeCategory) return;
    setActiveCategory(cat);
    setShowExtendedDetails(false);
    const defaultIds = cat === 'health' ? ['pmjay', 'arogya-sanjeevani'] : ['pmfby', 'rwbcis'];
    setSelectedIds(defaultIds);
  };

  const togglePolicySelection = (policyId) => {
    if (selectedIds.includes(policyId)) {
      if (selectedIds.length <= 2) {
        alert('Select at least 2 policies to maintain a side-by-side comparison.');
        return;
      }
      setSelectedIds(selectedIds.filter((id) => id !== policyId));
    } else {
      if (selectedIds.length >= 4) {
        alert('You can compare up to 4 policies simultaneously.');
        return;
      }
      setSelectedIds([...selectedIds, policyId]);
    }
  };

  const buildClientComparison = (cat, ids) => {
    const pool = cat === 'health' ? healthPolicies : agriculturePolicies;
    const policies = pool
      .filter((p) => ids.includes(p.id) || ids.includes(p.policyId))
      .map((p) => ({
        ...p,
        policyId: p.id,
        providerName: p.officialSource?.name || 'Authorized Scheme Body',
      }));

    let comparisonFields = [];
    if (cat === 'health') {
      comparisonFields = [
        { key: 'providerName', label: 'Provider / Authority' },
        { key: 'coverageAmount', label: 'Coverage Limit' },
        { key: 'premium', label: 'Indicative Premium', note: 'Varies by age & city tier.' },
        { key: 'waitingPeriod', label: 'Waiting Period' },
        { key: 'roomRentCap', label: 'Room Rent Limit' },
        { key: 'coPayment', label: 'Co-Payment' },
        { key: 'cashlessNetwork', label: 'Hospital Network' },
        { key: 'estimatedMonthlyBudgeting', label: 'Monthly Equivalent', note: 'Budgeting estimate only; paid annually.' },
        { key: 'keyFeatures', label: 'Covered Benefits', isList: true },
        { key: 'exclusions', label: 'Exclusions', isList: true },
        { key: 'requiredDocuments', label: 'Required Documents', isList: true },
      ];
    } else {
      comparisonFields = [
        { key: 'providerName', label: 'Authority / Insurer' },
        { key: 'coverageAmount', label: 'Coverage Basis' },
        { key: 'premium', label: 'Farmer Contribution', note: 'Subsidized by Central & State Govts.' },
        { key: 'subsidyShare', label: 'Govt Subsidy Share' },
        { key: 'intimationWindow', label: 'Loss Alert Window' },
        { key: 'payoutMechanism', label: 'Settlement Mode' },
        { key: 'targetBeneficiary', label: 'Eligible Farmers' },
        { key: 'keyFeatures', label: 'Key Protections', isList: true },
        { key: 'exclusions', label: 'Exclusions', isList: true },
        { key: 'requiredDocuments', label: 'Required Documents', isList: true },
      ];
    }

    return { category: cat, policies, comparisonFields };
  };

  const isHealth = activeCategory === 'health';

  // Progressive disclosure: show only essential rows first unless user toggles full breakdown
  const visibleFields = useMemo(() => {
    const fields = comparisonData?.comparisonFields || [];
    if (showExtendedDetails) return fields;
    const coreSet = isHealth ? CORE_HEALTH_KEYS : CORE_AGRI_KEYS;
    return fields.filter((f) => coreSet.has(f.key));
  }, [comparisonData, showExtendedDetails, isHealth]);

  return (
    <div className="compare-page">
      <div className="container">
        {/* Compact Header & Controls */}
        <div className="compare-header-box">
          <div className="compare-title-row">
            <div>
              <h1 className="compare-title">⚖️ Side-by-Side Policy Comparison</h1>
              <p className="compare-subtitle">
                Compare verified terms across 2 to 4 schemes within the same sector.
              </p>
            </div>
            <Link to={isHealth ? '/health' : '/agriculture'} className="btn btn-outline btn-sm">
              Browse {isHealth ? 'Health' : 'Crop'} Catalogue →
            </Link>
          </div>

          <div className="compare-controls-row">
            <div className="compare-category-tabs">
              <button
                type="button"
                className={`category-tab-btn ${isHealth ? 'active-health' : ''}`}
                onClick={() => handleCategorySwitch('health')}
              >
                🩺 Health ({healthPolicies.length})
              </button>
              <button
                type="button"
                className={`category-tab-btn ${!isHealth ? 'active-agri' : ''}`}
                onClick={() => handleCategorySwitch('agriculture')}
              >
                🌾 Agriculture ({agriculturePolicies.length})
              </button>
            </div>

            <button
              type="button"
              className={`btn btn-sm ${showExtendedDetails ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setShowExtendedDetails((prev) => !prev)}
            >
              {showExtendedDetails ? 'Show Core Terms Only' : '+ Show Benefits, Exclusions & Docs'}
            </button>
          </div>

          {/* Policy Picker Chips */}
          <div className="policy-picker-strip">
            <span className="picker-label">Compare (2–4):</span>
            {availablePolicies.map((p) => {
              const pid = p.policyId || p.id;
              const isSelected = selectedIds.includes(pid);
              return (
                <label key={pid} className={`policy-chip-checkbox ${isSelected ? 'selected' : ''}`}>
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => togglePolicySelection(pid)}
                  />
                  <span>{p.shortName || p.title}</span>
                </label>
              );
            })}
          </div>
        </div>

        {loading && (
          <div className="compare-loading-bar">Updating comparison matrix...</div>
        )}

        {/* Comparison Matrix */}
        {comparisonData && comparisonData.policies && comparisonData.policies.length >= 2 ? (
          <div className="matrix-container">
            <table className="compare-matrix-table">
              <thead>
                <tr className="matrix-row-header">
                  <th className="matrix-th-label">
                    Key Attributes ({comparisonData.policies.length})
                  </th>
                  {comparisonData.policies.map((p) => (
                    <th key={p.policyId || p.id} className="matrix-th-policy">
                      <div className="policy-col-header">
                        <div className="col-header-top">
                          <span className={`badge ${isHealth ? 'badge-health' : 'badge-agri'}`}>
                            {p.schemeType === 'government' ? 'Govt Scheme' : 'Standard'}
                          </span>
                          {comparisonData.policies.length > 2 && (
                            <button
                              type="button"
                              className="btn-remove-col"
                              onClick={() => togglePolicySelection(p.policyId || p.id)}
                              title="Remove from comparison"
                            >
                              ✕
                            </button>
                          )}
                        </div>
                        <h3 className="matrix-policy-title">{p.shortName || p.title}</h3>
                        <span className="matrix-policy-provider">
                          {p.providerName || p.officialSource?.name}
                        </span>

                        <div className="col-header-actions">
                          <Link to={`/policies/${p.policyId || p.id}`} className="btn btn-outline btn-xs">
                            Details
                          </Link>
                          <Link to={`/policies/${p.policyId || p.id}#eligibility`} className="btn btn-primary btn-xs">
                            Eligibility
                          </Link>
                        </div>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {visibleFields.map((field) => (
                  <tr key={field.key} className="matrix-tr">
                    <td className="matrix-td-label">
                      <span className="field-label-main">{field.label}</span>
                      {field.note && <span className="matrix-field-note">{field.note}</span>}
                    </td>

                    {comparisonData.policies.map((p) => {
                      const val = p[field.key];
                      return (
                        <td key={p.policyId || p.id} className="matrix-td-val">
                          {field.isList ? (
                            Array.isArray(val) && val.length > 0 ? (
                              <ul className="matrix-list">
                                {val.map((item, idx) => (
                                  <li key={idx}>{item}</li>
                                ))}
                              </ul>
                            ) : (
                              <span className="val-muted">Not specified</span>
                            )
                          ) : (
                            <span>{val || <span className="val-muted">Not available</span>}</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}

                {/* Official Source Link Row */}
                <tr className="matrix-tr">
                  <td className="matrix-td-label">
                    <span className="field-label-main">Official Portal</span>
                  </td>
                  {comparisonData.policies.map((p) => (
                    <td key={p.policyId || p.id} className="matrix-td-val">
                      {p.officialSource?.url ? (
                        <a
                          href={p.officialSource.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-outline btn-xs"
                        >
                          Official Site ↗
                        </a>
                      ) : (
                        <span className="val-muted">Not available</span>
                      )}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        ) : (
          !loading && (
            <div className="compare-empty-box">
              <h3>Select At Least 2 Policies to Compare</h3>
              <p>Choose two or more schemes from the selector above.</p>
            </div>
          )
        )}

        {/* Progressive Disclosure Disclaimer Footer */}
        <div className="compare-disclaimer-footer">
          <div className="disclaimer-summary-row">
            <span>
              <strong>Guidance Notice:</strong> Official quotes &amp; underwriting remain with the insurer.
            </span>
            <button
              type="button"
              className="disclosure-toggle-btn"
              onClick={() => setShowDisclaimers((prev) => !prev)}
            >
              {showDisclaimers ? 'Hide Details ▲' : 'Read Full Disclaimers ▾'}
            </button>
          </div>
          {showDisclaimers && (
            <ul className="disclaimer-details-list">
              <li><strong>Direct Premium Quotations:</strong> Retail premiums depend on age, family count, health history, and city zone.</li>
              <li><strong>Budgeting Equivalents:</strong> Monthly figures are estimates for convenience; policies follow annual or seasonal billing.</li>
              <li><strong>Independent Guidance:</strong> InsureAssist is an educational platform and does not sell policies or broker contracts.</li>
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
