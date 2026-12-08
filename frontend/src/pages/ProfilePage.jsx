import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './ProfilePage.css';

export default function ProfilePage() {
  const { user, updateProfile, addPolicy, updatePolicy, deletePolicy } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  // Profile Edit State
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileFormData, setProfileFormData] = useState({
    fullName: user?.fullName || '',
    mobileNumber: user?.mobileNumber || '',
    categoryInterest: user?.categoryInterest || 'both',
    hasExistingPolicy: user?.hasExistingPolicy || 'no',
  });
  const [profileMsg, setProfileMsg] = useState(null);
  const [isSubmittingProfile, setIsSubmittingProfile] = useState(false);

  // Policy Modal State
  const [isPolicyModalOpen, setIsPolicyModalOpen] = useState(false);
  const [editingPolicyId, setEditingPolicyId] = useState(null);
  const [policyFormData, setPolicyFormData] = useState({
    category: 'health',
    insuranceCompany: '',
    policyName: '',
    policyNumber: '',
    sumInsured: '',
    startDate: '',
    renewalDate: '',
    coverageType: 'individual',
    coveredMembersCount: '1',
    cropName: '',
    state: '',
    district: '',
    season: 'kharif',
    notes: '',
  });
  const [policyModalError, setPolicyModalError] = useState(null);
  const [isSubmittingPolicy, setIsSubmittingPolicy] = useState(false);

  // Filter State
  const [activeFilter, setActiveFilter] = useState('all');

  // Deletion confirm state
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  // Expanded card details state (progressive disclosure)
  const [expandedPolicyIds, setExpandedPolicyIds] = useState({});

  const togglePolicyDetails = (id) => {
    setExpandedPolicyIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const getRenewalBadgeInfo = (renewalDate) => {
    if (!renewalDate) return { label: 'Renewal Not Set', cls: 'badge-outline' };
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = new Date(renewalDate);
    target.setHours(0, 0, 0, 0);
    const diffDays = Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays < 0) return { label: `Overdue (${Math.abs(diffDays)}d)`, cls: 'badge-danger' };
    if (diffDays <= 30) return { label: diffDays === 0 ? 'Due Today' : `Due in ${diffDays}d`, cls: 'badge-amber' };
    return { label: `Active (${diffDays}d left)`, cls: 'badge-success' };
  };

  // Check URL query parameters (e.g. ?action=add-policy)
  useEffect(() => {
    if (searchParams.get('action') === 'add-policy') {
      const initialData = {};
      if (searchParams.get('category')) initialData.category = searchParams.get('category');
      if (searchParams.get('policyName')) initialData.policyName = searchParams.get('policyName');
      if (searchParams.get('company')) initialData.insuranceCompany = searchParams.get('company');
      if (searchParams.get('sumInsured')) {
        const rawSum = searchParams.get('sumInsured');
        const numeric = rawSum.replace(/[^0-9]/g, '');
        initialData.sumInsured = numeric || rawSum;
      }
      openAddPolicyModal(initialData);

      const newParams = new URLSearchParams(searchParams);
      newParams.delete('action');
      newParams.delete('category');
      newParams.delete('policyName');
      newParams.delete('company');
      newParams.delete('sumInsured');
      setSearchParams(newParams, { replace: true });
    }
  }, [searchParams]);

  // Keep profile form synchronized when user updates
  useEffect(() => {
    if (user) {
      setProfileFormData({
        fullName: user.fullName || '',
        mobileNumber: user.mobileNumber || '',
        categoryInterest: user.categoryInterest || 'both',
        hasExistingPolicy: user.hasExistingPolicy || 'no',
      });
    }
  }, [user]);

  // --- Handlers: Profile Editing ---
  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setProfileFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileMsg(null);
    setIsSubmittingProfile(true);

    try {
      await updateProfile(profileFormData);
      setProfileMsg({ type: 'success', text: 'Profile updated successfully!' });
      setIsEditingProfile(false);
    } catch (err) {
      setProfileMsg({ type: 'error', text: err.message || 'Failed to update profile.' });
    } finally {
      setIsSubmittingProfile(false);
    }
  };

  // --- Handlers: Policy Modal ---
  const openAddPolicyModal = (initialData = {}) => {
    setEditingPolicyId(null);
    setPolicyFormData({
      category: initialData.category || 'health',
      insuranceCompany: initialData.insuranceCompany || '',
      policyName: initialData.policyName || '',
      policyNumber: initialData.policyNumber || '',
      sumInsured: initialData.sumInsured || '',
      startDate: initialData.startDate || '',
      renewalDate: initialData.renewalDate || '',
      coverageType: initialData.coverageType || 'individual',
      coveredMembersCount: initialData.coveredMembersCount || '1',
      cropName: initialData.cropName || '',
      state: initialData.state || '',
      district: initialData.district || '',
      season: initialData.season || 'kharif',
      notes: initialData.notes || '',
    });
    setPolicyModalError(null);
    setIsPolicyModalOpen(true);
  };

  const openEditPolicyModal = (policy) => {
    setEditingPolicyId(policy._id);
    setPolicyFormData({
      category: policy.category || 'health',
      insuranceCompany: policy.insuranceCompany || '',
      policyName: policy.policyName || '',
      policyNumber: policy.policyNumber || '',
      sumInsured: policy.sumInsured !== null && policy.sumInsured !== undefined ? policy.sumInsured : '',
      startDate: policy.startDate ? policy.startDate.substring(0, 10) : '',
      renewalDate: policy.renewalDate ? policy.renewalDate.substring(0, 10) : '',
      coverageType: policy.coverageType || 'individual',
      coveredMembersCount: policy.coveredMembersCount ? String(policy.coveredMembersCount) : '1',
      cropName: policy.cropName || '',
      state: policy.state || '',
      district: policy.district || '',
      season: policy.season || 'kharif',
      notes: policy.notes || '',
    });
    setPolicyModalError(null);
    setIsPolicyModalOpen(true);
  };

  const handlePolicyFormChange = (e) => {
    const { name, value } = e.target;
    setPolicyFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handlePolicySubmit = async (e) => {
    e.preventDefault();
    setPolicyModalError(null);

    if (!policyFormData.insuranceCompany.trim()) {
      setPolicyModalError('Insurance company name is required.');
      return;
    }

    if (!policyFormData.policyName.trim()) {
      setPolicyModalError('Policy name is required.');
      return;
    }

    setIsSubmittingPolicy(true);

    try {
      if (editingPolicyId) {
        await updatePolicy(editingPolicyId, policyFormData);
      } else {
        await addPolicy(policyFormData);
      }
      setIsPolicyModalOpen(false);
    } catch (err) {
      setPolicyModalError(err.message || 'Error saving policy details.');
    } finally {
      setIsSubmittingPolicy(false);
    }
  };

  const handleDeletePolicy = async (policyId) => {
    try {
      await deletePolicy(policyId);
      setDeleteConfirmId(null);
    } catch (err) {
      alert(err.message || 'Failed to remove policy.');
    }
  };

  // Formatters
  const formatDate = (dateStr) => {
    if (!dateStr) return 'Not Specified';
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  const formatCurrency = (val) => {
    if (val === null || val === undefined || val === '') return 'Not Specified';
    return `₹${Number(val).toLocaleString('en-IN')}`;
  };

  // Policies Filter
  const policiesList = user?.existingPolicies || [];
  const filteredPolicies = policiesList.filter((p) => {
    if (activeFilter === 'all') return true;
    return p.category === activeFilter;
  });

  return (
    <div className="profile-page">
      <div className="container profile-layout">
        {/* User Profile Overview Card */}
        <div className="profile-card">
          <div className="profile-header-grid">
            <div className="profile-user-info">
              <div className="profile-avatar-large">
                {user?.fullName ? user.fullName.charAt(0).toUpperCase() : 'U'}
              </div>
              <div className="profile-titles">
                <h1 className="profile-name">{user?.fullName || 'User Profile'}</h1>
                <p className="profile-email">
                  {user?.email} • {user?.mobileNumber || 'No mobile added'}
                </p>
                <div className="profile-badges-row">
                  <span className="badge-tag badge-primary">
                    Interest: {user?.categoryInterest === 'both' ? 'Health & Agriculture' : user?.categoryInterest}
                  </span>
                  <span
                    className={`badge-tag ${
                      user?.hasExistingPolicy === 'yes' ? 'badge-success' : 'badge-amber'
                    }`}
                  >
                    {user?.hasExistingPolicy === 'yes'
                      ? 'Policy Holder'
                      : 'Exploring New Policies'}
                  </span>
                </div>
              </div>
            </div>

            <div className="profile-header-actions-group" style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap', alignItems: 'center' }}>
              <Link to="/dashboard" className="btn btn-outline btn-sm">
                📊 Open Dashboard
              </Link>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => setIsEditingProfile(!isEditingProfile)}
              >
                {isEditingProfile ? 'Cancel Editing' : 'Edit Profile'}
              </button>
            </div>
          </div>

          {profileMsg && (
            <div
              className={`auth-alert-box ${
                profileMsg.type === 'success' ? 'alert-success' : 'alert-error'
              }`}
              style={{ marginTop: '1rem' }}
            >
              {profileMsg.text}
            </div>
          )}

          {/* In-place Profile Edit Form */}
          {isEditingProfile && (
            <form className="profile-edit-box" onSubmit={handleProfileSubmit}>
              <div className="profile-form-grid">
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input
                    type="text"
                    name="fullName"
                    className="form-input"
                    value={profileFormData.fullName}
                    onChange={handleProfileChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Mobile Number</label>
                  <input
                    type="tel"
                    name="mobileNumber"
                    className="form-input"
                    maxLength={10}
                    value={profileFormData.mobileNumber}
                    onChange={handleProfileChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Primary Interest</label>
                  <select
                    name="categoryInterest"
                    className="form-select"
                    value={profileFormData.categoryInterest}
                    onChange={handleProfileChange}
                  >
                    <option value="both">Both Health & Agriculture</option>
                    <option value="health">Health Insurance</option>
                    <option value="agriculture">Agricultural Insurance</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Existing Policy Status</label>
                  <select
                    name="hasExistingPolicy"
                    className="form-select"
                    value={profileFormData.hasExistingPolicy}
                    onChange={handleProfileChange}
                  >
                    <option value="yes">Yes, I hold existing insurance</option>
                    <option value="no">No, exploring new policies</option>
                  </select>
                </div>
              </div>

              <div className="form-actions-row">
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => setIsEditingProfile(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary btn-sm"
                  disabled={isSubmittingProfile}
                >
                  {isSubmittingProfile ? 'Saving...' : 'Save Profile Changes'}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Concise Self-Reported Notice */}
        <div className="policy-disclaimer-box">
          <svg className="disclaimer-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="16" x2="12" y2="12" />
            <line x1="12" y1="8" x2="12.01" y2="8" />
          </svg>
          <span>
            <strong>Self-Reported Records:</strong> Used for renewal reminders and claim-preparation checklists.
          </span>
        </div>

        {/* Policies Section */}
        <section className="profile-policies-section">
          <div className="policies-section-header">
            <div className="section-title-group">
              <h2 className="section-title" style={{ fontSize: '1.35rem', marginBottom: 0 }}>
                Existing Policies
              </h2>
              <span className="policies-count-badge">
                {policiesList.length} {policiesList.length === 1 ? 'policy' : 'policies'}
              </span>
            </div>

            <div className="policies-toolbar-right">
              {policiesList.length > 0 && (
                <div className="profile-filter-pills">
                  <button
                    type="button"
                    className={`btn btn-xs ${activeFilter === 'all' ? 'btn-primary' : 'btn-outline'}`}
                    onClick={() => setActiveFilter('all')}
                  >
                    All
                  </button>
                  <button
                    type="button"
                    className={`btn btn-xs ${activeFilter === 'health' ? 'btn-primary' : 'btn-outline'}`}
                    onClick={() => setActiveFilter('health')}
                  >
                    Health
                  </button>
                  <button
                    type="button"
                    className={`btn btn-xs ${activeFilter === 'agriculture' ? 'btn-primary' : 'btn-outline'}`}
                    onClick={() => setActiveFilter('agriculture')}
                  >
                    Agri
                  </button>
                </div>
              )}

              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => openAddPolicyModal()}
              >
                + Add Existing Policy
              </button>
            </div>
          </div>

          {/* Compact Policy Cards Grid */}
          {filteredPolicies.length > 0 ? (
            <div className="policies-grid">
              {filteredPolicies.map((policy) => {
                const statusInfo = getRenewalBadgeInfo(policy.renewalDate);
                const isExpanded = !!expandedPolicyIds[policy._id];

                return (
                  <div
                    key={policy._id}
                    className={`policy-item-card category-${policy.category}`}
                  >
                    <div className="policy-card-top">
                      <div className="policy-card-badges">
                        <span
                          className={`badge-tag ${
                            policy.category === 'health' ? 'badge-primary' : 'badge-success'
                          }`}
                        >
                          {policy.category === 'health' ? '🩺 Health' : '🌾 Agriculture'}
                        </span>
                        <span className={`badge-tag ${statusInfo.cls}`}>
                          {statusInfo.label}
                        </span>
                      </div>
                    </div>

                    <div className="policy-main-info">
                      <h3 className="policy-item-title">{policy.policyName}</h3>
                      <span className="policy-company-label">{policy.insuranceCompany}</span>
                    </div>

                    <div className="policy-kpi-strip">
                      <div className="policy-kpi-cell">
                        <span className="kpi-cell-lbl">Sum Insured</span>
                        <span className="kpi-cell-val detail-highlight">{formatCurrency(policy.sumInsured)}</span>
                      </div>
                      <div className="policy-kpi-cell">
                        <span className="kpi-cell-lbl">Renewal Date</span>
                        <span className="kpi-cell-val">{formatDate(policy.renewalDate)}</span>
                      </div>
                    </div>

                    {/* Progressive Disclosure: Expandable Secondary Details */}
                    <div>
                      <button
                        type="button"
                        className="disclosure-toggle-btn"
                        onClick={() => togglePolicyDetails(policy._id)}
                        aria-expanded={isExpanded}
                      >
                        <span>{isExpanded ? 'Hide Details ▲' : 'More Details ▾'}</span>
                      </button>

                      {isExpanded && (
                        <div className="policy-details-table">
                          {policy.policyNumber && (
                            <div className="detail-row">
                              <span className="detail-label">Policy No:</span>
                              <span className="detail-value">{policy.policyNumber}</span>
                            </div>
                          )}
                          <div className="detail-row">
                            <span className="detail-label">Start Date:</span>
                            <span className="detail-value">{formatDate(policy.startDate)}</span>
                          </div>

                          {policy.category === 'health' && (
                            <>
                              <div className="detail-row">
                                <span className="detail-label">Plan Type:</span>
                                <span className="detail-value" style={{ textTransform: 'capitalize' }}>
                                  {policy.coverageType || 'Individual'}
                                </span>
                              </div>
                              {policy.coveredMembersCount && (
                                <div className="detail-row">
                                  <span className="detail-label">Members:</span>
                                  <span className="detail-value">{policy.coveredMembersCount}</span>
                                </div>
                              )}
                            </>
                          )}

                          {policy.category === 'agriculture' && (
                            <>
                              {policy.cropName && (
                                <div className="detail-row">
                                  <span className="detail-label">Crop:</span>
                                  <span className="detail-value">{policy.cropName}</span>
                                </div>
                              )}
                              {policy.season && (
                                <div className="detail-row">
                                  <span className="detail-label">Season:</span>
                                  <span className="detail-value" style={{ textTransform: 'capitalize' }}>
                                    {policy.season}
                                  </span>
                                </div>
                              )}
                              {(policy.district || policy.state) && (
                                <div className="detail-row">
                                  <span className="detail-label">Location:</span>
                                  <span className="detail-value">
                                    {[policy.district, policy.state].filter(Boolean).join(', ')}
                                  </span>
                                </div>
                              )}
                            </>
                          )}

                          {policy.notes && (
                            <div className="policy-notes-box">
                              <strong>Notes:</strong> {policy.notes}
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="policy-card-actions">
                      {deleteConfirmId === policy._id ? (
                        <div className="delete-confirm-inline">
                          <span>Remove?</span>
                          <button
                            type="button"
                            className="btn btn-outline btn-xs"
                            onClick={() => setDeleteConfirmId(null)}
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            className="btn btn-primary btn-xs"
                            style={{ backgroundColor: '#dc2626', borderColor: '#dc2626' }}
                            onClick={() => handleDeletePolicy(policy._id)}
                          >
                            Confirm
                          </button>
                        </div>
                      ) : (
                        <>
                          <button
                            type="button"
                            className="btn btn-outline btn-xs"
                            onClick={() => openEditPolicyModal(policy)}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline btn-xs"
                            style={{ color: '#b91c1c' }}
                            onClick={() => setDeleteConfirmId(policy._id)}
                          >
                            Delete
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="policies-empty-card">
              <h3 className="empty-title">No Existing Policies Recorded</h3>
              <p className="empty-desc">
                Add your health or crop policy details to track renewal dates and access claim checklists.
              </p>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => openAddPolicyModal()}
              >
                + Add Existing Policy
              </button>
            </div>
          )}
        </section>
      </div>

      {/* Add / Edit Policy Modal Dialog */}
      {isPolicyModalOpen && (
        <div className="modal-overlay" onClick={() => setIsPolicyModalOpen(false)}>
          <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">
                {editingPolicyId ? 'Edit Insurance Policy' : 'Record Existing Insurance Policy'}
              </h3>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setIsPolicyModalOpen(false)}
              >
                &times;
              </button>
            </div>

            <form onSubmit={handlePolicySubmit}>
              <div className="modal-body">
                {policyModalError && (
                  <div className="auth-alert-box alert-error">{policyModalError}</div>
                )}

                {/* Category Selector */}
                <div className="form-group">
                  <label className="form-label font-bold">Policy Category</label>
                  <div className="category-toggle-group">
                    <button
                      type="button"
                      className={`category-toggle-btn ${
                        policyFormData.category === 'health' ? 'selected-health' : ''
                      }`}
                      onClick={() =>
                        setPolicyFormData((prev) => ({ ...prev, category: 'health' }))
                      }
                    >
                      🏥 Health Insurance
                    </button>
                    <button
                      type="button"
                      className={`category-toggle-btn ${
                        policyFormData.category === 'agriculture' ? 'selected-agri' : ''
                      }`}
                      onClick={() =>
                        setPolicyFormData((prev) => ({ ...prev, category: 'agriculture' }))
                      }
                    >
                      🌾 Agricultural Insurance
                    </button>
                  </div>
                </div>

                {/* Common Fields */}
                <div className="form-row-2col">
                  <div className="form-group">
                    <label className="form-label">
                      Insurance Company <span className="required-star">*</span>
                    </label>
                    <input
                      type="text"
                      name="insuranceCompany"
                      className="form-input"
                      placeholder="e.g. Star Health, AIC, New India"
                      value={policyFormData.insuranceCompany}
                      onChange={handlePolicyFormChange}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">
                      Policy Name <span className="required-star">*</span>
                    </label>
                    <input
                      type="text"
                      name="policyName"
                      className="form-input"
                      placeholder="e.g. Family Health Optima, PMFBY"
                      value={policyFormData.policyName}
                      onChange={handlePolicyFormChange}
                      required
                    />
                  </div>
                </div>

                <div className="form-row-2col">
                  <div className="form-group">
                    <label className="form-label">Policy / Certificate Number (Optional)</label>
                    <input
                      type="text"
                      name="policyNumber"
                      className="form-input"
                      placeholder="e.g. POL-12345678"
                      value={policyFormData.policyNumber}
                      onChange={handlePolicyFormChange}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Sum Insured (₹ Coverage)</label>
                    <input
                      type="number"
                      name="sumInsured"
                      className="form-input"
                      placeholder="e.g. 500000"
                      min="0"
                      value={policyFormData.sumInsured}
                      onChange={handlePolicyFormChange}
                    />
                  </div>
                </div>

                <div className="form-row-2col">
                  <div className="form-group">
                    <label className="form-label">Policy Start Date</label>
                    <input
                      type="date"
                      name="startDate"
                      className="form-input"
                      value={policyFormData.startDate}
                      onChange={handlePolicyFormChange}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Renewal / Expiry Date</label>
                    <input
                      type="date"
                      name="renewalDate"
                      className="form-input"
                      value={policyFormData.renewalDate}
                      onChange={handlePolicyFormChange}
                    />
                  </div>
                </div>

                {/* Health-specific fields */}
                {policyFormData.category === 'health' && (
                  <div className="form-row-2col" style={{ padding: '0.85rem', background: '#f8fafc', borderRadius: '8px' }}>
                    <div className="form-group">
                      <label className="form-label">Coverage Type</label>
                      <select
                        name="coverageType"
                        className="form-select"
                        value={policyFormData.coverageType}
                        onChange={handlePolicyFormChange}
                      >
                        <option value="individual">Individual Plan</option>
                        <option value="family">Family Floater</option>
                        <option value="senior">Senior Citizen Plan</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Covered Members Count</label>
                      <input
                        type="number"
                        name="coveredMembersCount"
                        className="form-input"
                        min="1"
                        max="20"
                        value={policyFormData.coveredMembersCount}
                        onChange={handlePolicyFormChange}
                      />
                    </div>
                  </div>
                )}

                {/* Agriculture-specific fields */}
                {policyFormData.category === 'agriculture' && (
                  <div style={{ padding: '0.85rem', background: '#f0fdf4', borderRadius: '8px', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                    <div className="form-row-2col">
                      <div className="form-group">
                        <label className="form-label">Insured Crop Name</label>
                        <input
                          type="text"
                          name="cropName"
                          className="form-input"
                          placeholder="e.g. Paddy, Cotton, Wheat"
                          value={policyFormData.cropName}
                          onChange={handlePolicyFormChange}
                        />
                      </div>

                      <div className="form-group">
                        <label className="form-label">Agricultural Season</label>
                        <select
                          name="season"
                          className="form-select"
                          value={policyFormData.season}
                          onChange={handlePolicyFormChange}
                        >
                          <option value="kharif">Kharif (Monsoon)</option>
                          <option value="rabi">Rabi (Winter)</option>
                          <option value="zaid">Zaid (Summer)</option>
                          <option value="annual">Commercial / Annual</option>
                          <option value="other">Other</option>
                        </select>
                      </div>
                    </div>

                    <div className="form-row-2col">
                      <div className="form-group">
                        <label className="form-label">State</label>
                        <input
                          type="text"
                          name="state"
                          className="form-input"
                          placeholder="e.g. Telangana, Maharashtra"
                          value={policyFormData.state}
                          onChange={handlePolicyFormChange}
                        />
                      </div>

                      <div className="form-group">
                        <label className="form-label">District</label>
                        <input
                          type="text"
                          name="district"
                          className="form-input"
                          placeholder="e.g. Warangal, Nagpur"
                          value={policyFormData.district}
                          onChange={handlePolicyFormChange}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Notes */}
                <div className="form-group">
                  <label className="form-label">Personal Policy Notes / Reminders (Optional)</label>
                  <textarea
                    name="notes"
                    className="form-input"
                    rows={2}
                    placeholder="e.g. Paid premium via agent; hospital network cashless limit is ₹5L"
                    value={policyFormData.notes}
                    onChange={handlePolicyFormChange}
                    maxLength={500}
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => setIsPolicyModalOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary btn-sm"
                  disabled={isSubmittingPolicy}
                >
                  {isSubmittingPolicy
                    ? 'Saving...'
                    : editingPolicyId
                    ? 'Update Policy Record'
                    : 'Save Policy to Portfolio'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
