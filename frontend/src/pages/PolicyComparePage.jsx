import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { healthPolicies, agriculturePolicies } from '../data/policiesData';
import './PolicyComparePage.css';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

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
  const [errorMessage, setErrorMessage] = useState(null);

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
      setErrorMessage(null);

      try {
        const res = await fetch(`${API_BASE}/api/catalogue/compare`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ policyIds: selectedIds }),
        });

        if (res.ok) {
          const data = await res.json();
          setComparisonData(data);
        } else {
          const errData = await res.json();
          // Fallback to client-side comparison matrix
          const clientData = buildClientComparison(activeCategory, selectedIds);
          setComparisonData(clientData);
        }
      } catch (err) {
        // Fallback to client-side comparison
        const clientData = buildClientComparison(activeCategory, selectedIds);
        setComparisonData(clientData);
      } finally {
        setLoading(false);
      }
    }

    loadComparison();

    // Keep URL synchronized
    setSearchParams(
      { category: activeCategory, ids: selectedIds.join(',') },
      { replace: true }
    );
  }, [selectedIds, activeCategory]);

  // Category Switcher
  const handleCategorySwitch = (cat) => {
    if (cat === activeCategory) return;
    setActiveCategory(cat);
    const defaultIds = cat === 'health' ? ['pmjay', 'arogya-sanjeevani'] : ['pmfby', 'rwbcis'];
    setSelectedIds(defaultIds);
  };

  // Toggle Policy Selection
  const togglePolicySelection = (policyId) => {
    if (selectedIds.includes(policyId)) {
      if (selectedIds.length <= 2) {
        alert('You need at least 2 policies to maintain a side-by-side comparison.');
        return;
      }
      setSelectedIds(selectedIds.filter((id) => id !== policyId));
    } else {
      if (selectedIds.length >= 4) {
        alert('You can compare a maximum of 4 policies simultaneously.');
        return;
      }
      setSelectedIds([...selectedIds, policyId]);
    }
  };

  // Client-side comparison builder fallback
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
        { key: 'providerName', label: 'Insurance Provider / Authority' },
        { key: 'coverageAmount', label: 'Sum Insured / Annual Coverage' },
        {
          key: 'premium',
          label: 'Premium Terms',
          note: 'Retail premiums vary by age and city tier. Formal quotation required.',
        },
        {
          key: 'estimatedMonthlyBudgeting',
          label: 'Estimated Monthly Budgeting Equivalent',
          note: 'Estimated monthly figure for personal budgeting only; paid annually.',
        },
        { key: 'waitingPeriod', label: 'Pre-Existing Disease Waiting Period' },
        { key: 'roomRentCap', label: 'Room Rent / ICU Room Limit' },
        { key: 'coPayment', label: 'Mandatory Co-Payment' },
        { key: 'cashlessNetwork', label: 'Hospital Network Availability' },
        { key: 'keyFeatures', label: 'Major Benefits', isList: true },
        { key: 'exclusions', label: 'Important Exclusions', isList: true },
        { key: 'requiredDocuments', label: 'Required Documents', isList: true },
      ];
    } else {
      comparisonFields = [
        { key: 'providerName', label: 'Implementing Authority / Insurer' },
        { key: 'coverageAmount', label: 'Coverage Calculation Basis' },
        {
          key: 'premium',
          label: 'Farmer Premium Contribution',
          note: 'Statutorily subsidized. Central & State Govts contribute balance premium.',
        },
        { key: 'subsidyShare', label: 'Government Subsidy Share' },
        { key: 'targetBeneficiary', label: 'Eligible Farmer Categories' },
        { key: 'intimationWindow', label: 'Loss Intimation Window' },
        { key: 'payoutMechanism', label: 'Settlement & Payout Mechanism' },
        { key: 'keyFeatures', label: 'Key Risk Protections', isList: true },
        { key: 'exclusions', label: 'Standard Exclusions', isList: true },
        { key: 'requiredDocuments', label: 'Mandatory Documentation', isList: true },
      ];
    }

    return { category: cat, policies, comparisonFields };
  };

  const isHealth = activeCategory === 'health';

  return (
    <div className="compare-page">
      <div className="container">
        {/* Header Box */}
        <div className="compare-header-box">
          <div className="compare-title-row">
            <div>
              <h1 className="compare-title">⚖️ Side-by-Side Policy Comparison</h1>
              <p className="compare-subtitle">
                Compare verified policy frameworks, transparent coverage terms, waiting periods, and exclusions to make informed insurance decisions.
              </p>
            </div>
            <Link
              to={isHealth ? '/health' : '/agriculture'}
              className="btn btn-outline btn-sm"
            >
              Browse All {isHealth ? 'Health' : 'Crop'} Policies →
            </Link>
          </div>

          {/* Category Switcher Tabs */}
          <div className="compare-category-tabs">
            <button
              type="button"
              className={`category-tab-btn ${isHealth ? 'active-health' : ''}`}
              onClick={() => handleCategorySwitch('health')}
            >
              🏥 Health Insurance ({healthPolicies.length} Policies)
            </button>
            <button
              type="button"
              className={`category-tab-btn ${!isHealth ? 'active-agri' : ''}`}
              onClick={() => handleCategorySwitch('agriculture')}
            >
              🌾 Agricultural Insurance ({agriculturePolicies.length} Schemes)
            </button>
          </div>

          {/* Policy Selector Chips */}
          <div className="policy-picker-strip">
            <span className="picker-label">Select to Compare (2–4):</span>
            {availablePolicies.map((p) => {
              const pid = p.policyId || p.id;
              const isSelected = selectedIds.includes(pid);
              return (
                <label
                  key={pid}
                  className={`policy-chip-checkbox ${isSelected ? 'selected' : ''}`}
                >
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

        {/* Loading Indicator */}
        {loading && (
          <div style={{ textAlign: 'center', padding: '2rem' }}>
            <p style={{ color: '#64748b' }}>Updating comparison matrix...</p>
          </div>
        )}

        {/* Comparison Matrix Table */}
        {comparisonData && comparisonData.policies && comparisonData.policies.length >= 2 ? (
          <div className="matrix-container">
            <table className="compare-matrix-table">
              <thead>
                <tr className="matrix-row-header">
                  <th className="matrix-th-label">
                    Comparison Attributes ({comparisonData.policies.length} Policies)
                  </th>
                  {comparisonData.policies.map((p) => (
                    <th key={p.policyId || p.id} className="matrix-th-policy">
                      <div className="policy-col-header">
                        <span className={`badge-tag ${isHealth ? 'badge-primary' : 'badge-success'}`}>
                          {p.schemeType === 'government' ? 'Government Scheme' : 'Standard Framework'}
                        </span>
                        <h3 className="matrix-policy-title">{p.shortName || p.title}</h3>
                        <span className="matrix-policy-provider">
                          {p.providerName || p.officialSource?.name}
                        </span>

                        <div style={{ display: 'flex', gap: '0.4rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
                          <Link
                            to={`/policies/${p.policyId || p.id}`}
                            className="btn btn-outline btn-sm"
                            style={{ padding: '0.25rem 0.55rem', fontSize: '0.78rem' }}
                          >
                            Full Details
                          </Link>
                          <Link
                            to={`/policies/${p.policyId || p.id}#eligibility`}
                            className="btn btn-primary btn-sm"
                            style={{ padding: '0.25rem 0.55rem', fontSize: '0.78rem' }}
                          >
                            Check Eligibility
                          </Link>
                        </div>

                        {comparisonData.policies.length > 2 && (
                          <button
                            type="button"
                            className="btn-remove-col"
                            onClick={() => togglePolicySelection(p.policyId || p.id)}
                            title="Remove from comparison"
                          >
                            ✕ Remove
                          </button>
                        )}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {comparisonData.comparisonFields.map((field) => (
                  <tr key={field.key} className="matrix-tr">
                    <td className="matrix-td-label">
                      {field.label}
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
                              <span style={{ color: '#94a3b8' }}>Not specified</span>
                            )
                          ) : (
                            <span>{val || <span style={{ color: '#94a3b8' }}>Not available</span>}</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}

                {/* Official Source Link Row */}
                <tr className="matrix-tr">
                  <td className="matrix-td-label">Official Portal / Prospectus</td>
                  {comparisonData.policies.map((p) => (
                    <td key={p.policyId || p.id} className="matrix-td-val">
                      {p.officialSource?.url ? (
                        <a
                          href={p.officialSource.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-outline btn-sm"
                          style={{ fontSize: '0.8rem' }}
                        >
                          Visit Official Portal ↗
                        </a>
                      ) : (
                        <span style={{ color: '#94a3b8' }}>Not available</span>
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
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#1e293b' }}>
                Select At Least 2 Policies to Compare
              </h3>
              <p style={{ color: '#64748b', maxWidth: '480px' }}>
                Choose two or more policies from the selector chips above to view an objective, side-by-side comparison of coverage terms, waiting periods, and exclusions.
              </p>
            </div>
          )
        )}

        {/* Disclaimer Footer */}
        <footer className="compare-disclaimer-footer">
          <strong>Important Guidance Disclaimers:</strong>
          <br />
          1. <strong>Direct Premium Quotations:</strong> For retail health insurance policies, actual payable premiums depend on individual underwriting factors including age, pre-existing health conditions, family member count, and city rating zone. An official quotation from the registered insurer is required.
          <br />
          2. <strong>Budgeting Equivalents:</strong> Any monthly premium figures displayed are estimated monthly equivalents provided solely for household budgeting convenience; policy contracts are executed on standard annual or seasonal cycles.
          <br />
          3. <strong>Independent Educational Guidance:</strong> InsureAssist is an objective awareness platform. We do not sell insurance, solicit business, or endorse individual private insurers.
        </footer>
      </div>
    </div>
  );
}
