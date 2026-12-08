import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import PolicyCard from '../components/common/PolicyCard';
import { healthPolicies } from '../data/policiesData';
import './HealthPage.css';

export default function HealthPage() {
  const { user } = useAuth();

  // Active Discovery Path: 'browse' | 'find'
  const [activePath, setActivePath] = useState('browse');

  // Filter & Search State for Path B (Browse)
  const [filterType, setFilterType] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedForCompare, setSelectedForCompare] = useState([]);

  // Requirement Inputs for Path A (Find Suitable)
  const [needsInput, setNeedsInput] = useState({
    coverageTarget: 'family',
    isDeprivedOrBpl: user?.categoryInterest === 'health' ? 'unsure' : 'no',
    seniorNeeded: 'no',
    budgetFocus: 'comprehensive',
  });
  const [hasEvaluated, setHasEvaluated] = useState(false);

  const handleToggleCompare = (policyId) => {
    if (selectedForCompare.includes(policyId)) {
      setSelectedForCompare(selectedForCompare.filter((id) => id !== policyId));
    } else {
      if (selectedForCompare.length >= 4) {
        alert('You can select a maximum of 4 policies for comparison.');
        return;
      }
      setSelectedForCompare([...selectedForCompare, policyId]);
    }
  };

  // Filter policies for Path B (Browse All)
  const filteredPolicies = useMemo(() => {
    return healthPolicies.filter((p) => {
      if (filterType === 'government' && p.schemeType !== 'government') return false;
      if (filterType === 'standard' && p.schemeType !== 'standard') return false;
      if (filterType === 'senior' && p.schemeType !== 'senior') return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchTitle = p.title.toLowerCase().includes(q);
        const matchShort = p.shortName.toLowerCase().includes(q);
        const matchDesc = p.description.toLowerCase().includes(q);
        if (!matchTitle && !matchShort && !matchDesc) return false;
      }
      return true;
    });
  }, [filterType, searchQuery]);

  // Evaluated recommendations for Path A (Find Suitable)
  const evaluatedRecommendations = useMemo(() => {
    if (!hasEvaluated) return [];

    const scored = healthPolicies.map((p) => {
      let score = 50;
      const reasons = [];
      let badge = 'Recommended';

      if (needsInput.seniorNeeded === 'yes' && p.id === 'senior-mediclaim') {
        score += 40;
        badge = 'Strong Match';
        reasons.push('Specifically designed for seniors aged 60–80 with pre-existing illness cover.');
      }

      if (needsInput.isDeprivedOrBpl === 'yes' && p.id === 'pmjay') {
        score += 45;
        badge = 'Strong Match';
        reasons.push('₹5 Lakh cashless family floater under Ayushman Bharat PM-JAY.');
      } else if (p.id === 'pmjay' && needsInput.isDeprivedOrBpl === 'unsure') {
        score += 20;
        badge = 'Explore Fit';
        reasons.push('Verify household SECC / Ration card eligibility on the official PM-JAY portal.');
      }

      if (p.id === 'arogya-sanjeevani') {
        if (needsInput.budgetFocus === 'comprehensive' || needsInput.coverageTarget === 'family') {
          score += 35;
          badge = badge === 'Strong Match' ? badge : 'Strong Match';
          reasons.push('Standard IRDAI retail policy with transparent terms and 2% room-rent rules.');
        } else {
          score += 25;
          reasons.push('Standard benchmark coverage for individuals and families.');
        }
      }

      if (reasons.length === 0) {
        reasons.push('Available verified health framework for side-by-side comparison.');
      }

      return {
        ...p,
        matchScore: score,
        suitabilityBadge: badge,
        matchReasons: reasons,
      };
    });

    return scored.sort((a, b) => b.matchScore - a.matchScore);
  }, [hasEvaluated, needsInput]);

  return (
    <div className="health-page">
      {/* 1. Concise Page Header */}
      <section className="page-hero">
        <div className="container">
          <div className="hero-category-tag">
            <span className="badge badge-health">Health Protection</span>
            <span className="badge badge-verified">Verified Public Data</span>
          </div>
          <h1 className="page-hero-title">Health Insurance Discovery</h1>
          <p className="page-hero-desc">
            Explore verified government health schemes and standard retail plans without sales pressure.
          </p>

          {/* User Path Selector (Dual Path) */}
          <div className="discovery-path-bar">
            <div className="discovery-path-toggle" role="tablist" aria-label="Discovery paths">
              <button
                type="button"
                className={`path-tab-btn ${activePath === 'browse' ? 'active' : ''}`}
                onClick={() => setActivePath('browse')}
                role="tab"
                aria-selected={activePath === 'browse'}
              >
                📋 Browse All ({healthPolicies.length})
              </button>
              <button
                type="button"
                className={`path-tab-btn ${activePath === 'find' ? 'active' : ''}`}
                onClick={() => {
                  setActivePath('find');
                  if (!hasEvaluated) setHasEvaluated(true);
                }}
                role="tab"
                aria-selected={activePath === 'find'}
              >
                ⚡ Find Suitable Match
              </button>
            </div>
            <Link to="/compare?category=health" className="btn btn-outline btn-sm">
              ⚖️ Compare Matrix →
            </Link>
          </div>
        </div>
      </section>

      <div className="container main-content-wrapper">
        {/* PATH A: FIND SUITABLE POLICIES */}
        {activePath === 'find' && (
          <section className="find-suitable-section" aria-label="Find Suitable Health Policies">
            <div className="assessment-card">
              <div className="assessment-card-header">
                <div>
                  <h2 className="assessment-title">Find Compatible Health Insurance</h2>
                  <p className="assessment-desc">
                    Answer a few basic questions to identify the strongest match based on your requirements.
                    {user && <span> (Pre-filled from <strong>{user.fullName}</strong>'s profile)</span>}
                  </p>
                </div>
              </div>

              <div className="needs-form-grid">
                <div className="needs-field">
                  <label htmlFor="coverageTarget">Who needs coverage?</label>
                  <select
                    id="coverageTarget"
                    value={needsInput.coverageTarget}
                    onChange={(e) => setNeedsInput({ ...needsInput, coverageTarget: e.target.value })}
                  >
                    <option value="individual">Self (Individual)</option>
                    <option value="family">Family (Spouse &amp; Children)</option>
                    <option value="senior">Senior Parents (Age 60+)</option>
                  </select>
                </div>

                <div className="needs-field">
                  <label htmlFor="isDeprivedOrBpl">BPL / Ayushman Card status?</label>
                  <select
                    id="isDeprivedOrBpl"
                    value={needsInput.isDeprivedOrBpl}
                    onChange={(e) => setNeedsInput({ ...needsInput, isDeprivedOrBpl: e.target.value })}
                  >
                    <option value="unsure">Not Sure / Check Criteria</option>
                    <option value="yes">Yes, Hold BPL / Ayushman Card</option>
                    <option value="no">No, General Income Category</option>
                  </select>
                </div>

                <div className="needs-field">
                  <label htmlFor="seniorNeeded">Any member aged 60 or above?</label>
                  <select
                    id="seniorNeeded"
                    value={needsInput.seniorNeeded}
                    onChange={(e) => setNeedsInput({ ...needsInput, seniorNeeded: e.target.value })}
                  >
                    <option value="no">No</option>
                    <option value="yes">Yes (Senior citizen care priority)</option>
                  </select>
                </div>

                <div className="needs-field">
                  <label htmlFor="budgetFocus">Coverage Priority</label>
                  <select
                    id="budgetFocus"
                    value={needsInput.budgetFocus}
                    onChange={(e) => setNeedsInput({ ...needsInput, budgetFocus: e.target.value })}
                  >
                    <option value="comprehensive">Comprehensive Standard Retail</option>
                    <option value="government">Government Subsidized / Free Safety Net</option>
                  </select>
                </div>
              </div>

              <div className="needs-action-row">
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => setHasEvaluated(true)}
                >
                  Update Recommendations
                </button>
              </div>
            </div>

            {/* Recommendations Output */}
            {hasEvaluated && (
              <div className="recommended-results-wrapper">
                <div className="recommended-header">
                  <h3 className="recommended-title">Recommended Policies for Your Inputs</h3>
                  <p className="recommended-subtitle">
                    Strongest matches based on the information provided. Final acceptance remains subject to official regulatory criteria.
                  </p>
                </div>

                <div className="recommended-list">
                  {evaluatedRecommendations.map((rec) => (
                    <div key={rec.id} className="rec-match-item">
                      <div className="rec-match-card-wrapper">
                        <PolicyCard
                          policy={rec}
                          isSelectedForCompare={selectedForCompare.includes(rec.id)}
                          onToggleCompare={handleToggleCompare}
                          recommendationBadge={rec.suitabilityBadge}
                        />
                      </div>
                      {rec.matchReasons && rec.matchReasons.length > 0 && (
                        <div className="rec-match-rationale">
                          <span className="rationale-label">💡 Why this policy is recommended:</span>
                          <ul className="rationale-list">
                            {rec.matchReasons.map((reason, idx) => (
                              <li key={idx}>{reason}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {/* PATH B: BROWSE ALL POLICIES */}
        {activePath === 'browse' && (
          <section className="catalog-section" id="policies-catalog">
            <div className="catalog-toolbar">
              <div className="catalog-search-col">
                <input
                  type="text"
                  className="catalog-search-input"
                  placeholder="🔍 Search policies by name or keyword..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  aria-label="Search health policies"
                />
                {searchQuery && (
                  <button
                    type="button"
                    className="search-clear-btn"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                  >
                    ✕
                  </button>
                )}
              </div>

              <div className="catalog-filter-group" role="group" aria-label="Policy filters">
                <button
                  type="button"
                  className={`filter-btn ${filterType === 'all' ? 'active' : ''}`}
                  onClick={() => setFilterType('all')}
                >
                  All ({healthPolicies.length})
                </button>
                <button
                  type="button"
                  className={`filter-btn ${filterType === 'government' ? 'active' : ''}`}
                  onClick={() => setFilterType('government')}
                >
                  Govt Schemes
                </button>
                <button
                  type="button"
                  className={`filter-btn ${filterType === 'standard' ? 'active' : ''}`}
                  onClick={() => setFilterType('standard')}
                >
                  Standard Retail
                </button>
                <button
                  type="button"
                  className={`filter-btn ${filterType === 'senior' ? 'active' : ''}`}
                  onClick={() => setFilterType('senior')}
                >
                  Senior Citizen
                </button>
              </div>
            </div>

            {/* Policy Grid */}
            <div className="policy-grid">
              {filteredPolicies.map((policy) => (
                <PolicyCard
                  key={policy.id}
                  policy={policy}
                  isSelectedForCompare={selectedForCompare.includes(policy.id)}
                  onToggleCompare={handleToggleCompare}
                />
              ))}
            </div>
          </section>
        )}

        {/* Sticky Floating Compare Bar */}
        {selectedForCompare.length > 0 && (
          <aside className="floating-compare-bar" aria-label="Comparison selection bar">
            <div className="compare-bar-info">
              <span className="compare-bar-count">{selectedForCompare.length}</span>
              <span>
                {selectedForCompare.length === 1
                  ? '1 policy selected for comparison'
                  : `${selectedForCompare.length} policies selected for comparison`}
              </span>
            </div>
            <div className="compare-bar-actions">
              {selectedForCompare.length >= 2 ? (
                <Link
                  to={`/compare?category=health&ids=${selectedForCompare.join(',')}`}
                  className="btn btn-primary btn-sm"
                >
                  Compare Side-by-Side →
                </Link>
              ) : (
                <span className="compare-bar-hint">Select at least 2</span>
              )}
              <button
                type="button"
                className="btn btn-outline btn-sm compare-clear-btn"
                onClick={() => setSelectedForCompare([])}
              >
                Clear
              </button>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
