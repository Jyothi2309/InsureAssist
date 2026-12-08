import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import PolicyCard from '../components/common/PolicyCard';
import { agriculturePolicies } from '../data/policiesData';
import './AgriculturePage.css';

export default function AgriculturePage() {
  const { user } = useAuth();

  // Active Discovery Path: 'browse' | 'find'
  const [activePath, setActivePath] = useState('browse');

  // Filter & Search State for Path B (Browse)
  const [filterType, setFilterType] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedForCompare, setSelectedForCompare] = useState([]);

  // Requirement Inputs for Path A (Find Suitable)
  const [needsInput, setNeedsInput] = useState({
    cropType: 'foodgrain',
    season: 'kharif',
    riskType: 'yield',
  });
  const [hasEvaluated, setHasEvaluated] = useState(false);

  const handleToggleCompare = (policyId) => {
    if (selectedForCompare.includes(policyId)) {
      setSelectedForCompare(selectedForCompare.filter((id) => id !== policyId));
    } else {
      if (selectedForCompare.length >= 4) {
        alert('You can select a maximum of 4 schemes for comparison.');
        return;
      }
      setSelectedForCompare([...selectedForCompare, policyId]);
    }
  };

  // Filter policies for Path B (Browse All)
  const filteredPolicies = useMemo(() => {
    return agriculturePolicies.filter((p) => {
      if (filterType === 'yield' && p.id !== 'pmfby') return false;
      if (filterType === 'weather' && p.id !== 'rwbcis') return false;
      if (filterType === 'horticulture' && p.id !== 'aic-plantation') return false;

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

    const scored = agriculturePolicies.map((p) => {
      let score = 50;
      const reasons = [];
      let badge = 'Recommended';

      if (needsInput.cropType === 'plantation' && p.id === 'aic-plantation') {
        score += 45;
        badge = 'Strong Match';
        reasons.push('Tailored specifically for perennial plantation crops (Tea, Rubber, Coffee) protecting bush mortality.');
      }

      if (needsInput.riskType === 'weather' && p.id === 'rwbcis') {
        score += 40;
        badge = 'Strong Match';
        reasons.push('Weather-index triggers (rainfall deficit, temperature deviation) provide automated DBT payouts without field yield cuts.');
      }

      if (needsInput.cropType === 'foodgrain' && p.id === 'pmfby') {
        score += 45;
        badge = 'Strong Match';
        const rate = needsInput.season === 'kharif' ? '2.0%' : '1.5%';
        reasons.push(`Flagship national scheme with capped farmer contribution (${rate}) and comprehensive 72-hour localized calamity intimation.`);
      }

      if (p.id === 'pmfby' && score === 50) {
        score += 25;
        reasons.push('Broadest national protection against yield loss, prevented sowing, and post-harvest perils.');
      }

      if (reasons.length === 0) {
        reasons.push('Verified agricultural scheme available for seasonal comparison.');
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
    <div className="agriculture-page">
      {/* 1. Concise Page Header */}
      <section className="page-hero">
        <div className="container">
          <div className="hero-category-tag">
            <span className="badge badge-agri">Agricultural Security</span>
            <span className="badge badge-verified">Official NCIP Data</span>
          </div>
          <h1 className="page-hero-title">Crop &amp; Agricultural Insurance Discovery</h1>
          <p className="page-hero-desc">
            Explore verified government crop schemes, subsidized farmer contributions, and statutory calamity protection.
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
                📋 Browse All ({agriculturePolicies.length})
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
            <Link to="/compare?category=agriculture" className="btn btn-outline btn-sm">
              ⚖️ Compare Matrix →
            </Link>
          </div>
        </div>
      </section>

      <div className="container main-content-wrapper">
        {/* PATH A: FIND SUITABLE SCHEMES */}
        {activePath === 'find' && (
          <section className="find-suitable-section" aria-label="Find Suitable Agricultural Schemes">
            <div className="assessment-card">
              <div className="assessment-card-header">
                <div>
                  <h2 className="assessment-title">Find Compatible Agricultural Insurance</h2>
                  <p className="assessment-desc">
                    Specify your crop type and risk priorities to discover the strongest match based on your agricultural requirements.
                    {user && <span> (Pre-filled for <strong>{user.fullName}</strong>)</span>}
                  </p>
                </div>
              </div>

              <div className="needs-form-grid">
                <div className="needs-field">
                  <label htmlFor="cropType">Cultivated Crop Category</label>
                  <select
                    id="cropType"
                    value={needsInput.cropType}
                    onChange={(e) => setNeedsInput({ ...needsInput, cropType: e.target.value })}
                  >
                    <option value="foodgrain">Foodgrains &amp; Oilseeds (Paddy, Wheat, Pulses)</option>
                    <option value="commercial">Commercial / Annual Horticultural (Cotton, Sugarcane)</option>
                    <option value="plantation">Perennial Plantation (Tea, Rubber, Coffee)</option>
                  </select>
                </div>

                <div className="needs-field">
                  <label htmlFor="season">Crop Season</label>
                  <select
                    id="season"
                    value={needsInput.season}
                    onChange={(e) => setNeedsInput({ ...needsInput, season: e.target.value })}
                  >
                    <option value="kharif">Kharif (Monsoon: July - Oct, 2.0% farmer contribution)</option>
                    <option value="rabi">Rabi (Winter: Nov - April, 1.5% farmer contribution)</option>
                  </select>
                </div>

                <div className="needs-field">
                  <label htmlFor="riskType">Primary Risk Concern</label>
                  <select
                    id="riskType"
                    value={needsInput.riskType}
                    onChange={(e) => setNeedsInput({ ...needsInput, riskType: e.target.value })}
                  >
                    <option value="yield">Comprehensive Yield Loss (CCE crop-cutting trigger)</option>
                    <option value="weather">Weather Deficits (Automated weather station trigger)</option>
                  </select>
                </div>
              </div>

              <div className="needs-action-row">
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  style={{ backgroundColor: '#16a34a', borderColor: '#16a34a' }}
                  onClick={() => setHasEvaluated(true)}
                >
                  Update Scheme Recommendations
                </button>
              </div>
            </div>

            {/* Recommendations Output */}
            {hasEvaluated && (
              <div className="recommended-results-wrapper">
                <div className="recommended-header">
                  <h3 className="recommended-title">Recommended Schemes for Your Farming Inputs</h3>
                  <p className="recommended-subtitle">
                    Strongest matches based on the information provided. Final coverage remains subject to state notifications and seasonal cut-off dates.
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
                        <div className="rec-match-rationale" style={{ backgroundColor: '#f0fdf4', borderColor: '#bbf7d0' }}>
                          <span className="rationale-label" style={{ color: '#166534' }}>💡 Why this scheme is recommended:</span>
                          <ul className="rationale-list" style={{ color: '#14532d' }}>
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

        {/* PATH B: BROWSE ALL SCHEMES */}
        {activePath === 'browse' && (
          <section className="catalog-section" id="schemes-catalog">
            <div className="catalog-toolbar">
              <div className="catalog-search-col">
                <input
                  type="text"
                  className="catalog-search-input"
                  placeholder="🔍 Search schemes by crop name, risk, or keyword..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  aria-label="Search agricultural schemes"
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

              <div className="catalog-filter-group" role="group" aria-label="Scheme filters">
                <button
                  type="button"
                  className={`filter-btn ${filterType === 'all' ? 'active' : ''}`}
                  onClick={() => setFilterType('all')}
                >
                  All ({agriculturePolicies.length})
                </button>
                <button
                  type="button"
                  className={`filter-btn ${filterType === 'yield' ? 'active' : ''}`}
                  onClick={() => setFilterType('yield')}
                >
                  Yield (PMFBY)
                </button>
                <button
                  type="button"
                  className={`filter-btn ${filterType === 'weather' ? 'active' : ''}`}
                  onClick={() => setFilterType('weather')}
                >
                  Weather (RWBCIS)
                </button>
                <button
                  type="button"
                  className={`filter-btn ${filterType === 'horticulture' ? 'active' : ''}`}
                  onClick={() => setFilterType('horticulture')}
                >
                  Plantation / Horti
                </button>
              </div>
            </div>

            {/* Schemes Grid */}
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
              <span className="compare-bar-count" style={{ backgroundColor: '#16a34a' }}>
                {selectedForCompare.length}
              </span>
              <span>
                {selectedForCompare.length === 1
                  ? '1 scheme selected for comparison'
                  : `${selectedForCompare.length} schemes selected for comparison`}
              </span>
            </div>
            <div className="compare-bar-actions">
              {selectedForCompare.length >= 2 ? (
                <Link
                  to={`/compare?category=agriculture&ids=${selectedForCompare.join(',')}`}
                  className="btn btn-primary btn-sm"
                  style={{ backgroundColor: '#16a34a', borderColor: '#16a34a' }}
                >
                  Compare Schemes Side-by-Side →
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
