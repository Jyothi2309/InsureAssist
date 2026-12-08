import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  /**
   * Check whether the user has an active session on app initial load
   */
  const checkAuth = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE}/api/auth/me`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include', // Includes HttpOnly cookie in cross-origin request
      });

      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
      } else {
        setUser(null);
      }
    } catch (err) {
      // Backend may be offline or unreachable initially
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkAuth();
  }, []);

  /**
   * Register a new user
   */
  const register = async (userData) => {
    setAuthError(null);
    try {
      const res = await fetch(`${API_BASE}/api/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(userData),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Registration failed. Please try again.');
      }

      setUser(data.user);
      return data;
    } catch (err) {
      setAuthError(err.message);
      throw err;
    }
  };

  /**
   * Log in an existing user
   */
  const login = async (email, password) => {
    setAuthError(null);
    try {
      const res = await fetch(`${API_BASE}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Invalid email or password.');
      }

      setUser(data.user);
      return data;
    } catch (err) {
      setAuthError(err.message);
      throw err;
    }
  };

  /**
   * Update profile information
   */
  const updateProfile = async (profileData) => {
    try {
      const res = await fetch(`${API_BASE}/api/auth/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(profileData),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Failed to update profile.');
      }

      setUser(data.user);
      return data;
    } catch (err) {
      throw err;
    }
  };

  /**
   * Add a new policy to the user's records
   */
  const addPolicy = async (policyData) => {
    try {
      const res = await fetch(`${API_BASE}/api/policies`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(policyData),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Failed to add policy.');
      }

      // Update user state with the updated policies and flag
      setUser((prev) => ({
        ...prev,
        hasExistingPolicy: 'yes',
        existingPolicies: data.policies,
      }));

      return data;
    } catch (err) {
      throw err;
    }
  };

  /**
   * Update an existing policy
   */
  const updatePolicy = async (id, policyData) => {
    try {
      const res = await fetch(`${API_BASE}/api/policies/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(policyData),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Failed to update policy.');
      }

      setUser((prev) => ({
        ...prev,
        existingPolicies: data.policies,
      }));

      return data;
    } catch (err) {
      throw err;
    }
  };

  /**
   * Remove an existing policy
   */
  const deletePolicy = async (id) => {
    try {
      const res = await fetch(`${API_BASE}/api/policies/${id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Failed to delete policy.');
      }

      setUser((prev) => ({
        ...prev,
        existingPolicies: data.policies,
      }));

      return data;
    } catch (err) {
      throw err;
    }
  };

  /**
   * Log out the current user
   */
  const logout = async () => {
    try {
      await fetch(`${API_BASE}/api/auth/logout`, {
        method: 'POST',
        credentials: 'include',
      });
    } catch (err) {
      console.warn('Logout network notice:', err);
    } finally {
      setUser(null);
      setAuthError(null);
    }
  };

  /**
   * Select a policy of interest to explore (Phase 6)
   */
  const selectPolicy = async (policyId, notes = '') => {
    try {
      const res = await fetch(`${API_BASE}/api/dashboard/selected-policies`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ policyId, notes }),
      });

      const data = await res.json();
      if (!res.ok && res.status !== 200) {
        throw new Error(data.message || 'Failed to select policy');
      }

      // Update user state with the updated selected policies
      if (data.selectedPolicies) {
        setUser((prev) => (prev ? { ...prev, selectedPolicies: data.selectedPolicies } : prev));
      }

      return data;
    } catch (err) {
      throw err;
    }
  };

  /**
   * Remove a policy from selected list (Phase 6)
   */
  const removeSelectedPolicy = async (id) => {
    try {
      const res = await fetch(`${API_BASE}/api/dashboard/selected-policies/${id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to remove selected policy');
      }

      if (data.selectedPolicies) {
        setUser((prev) => (prev ? { ...prev, selectedPolicies: data.selectedPolicies } : prev));
      }

      return data;
    } catch (err) {
      throw err;
    }
  };

  /**
   * Phase 7: Fetch enrollment guidance for a policy
   */
  const getEnrollmentGuidance = async (policyId) => {
    try {
      const res = await fetch(`${API_BASE}/api/guidance/enrollment/${policyId}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to fetch enrollment guidance');
      return data.data;
    } catch (err) {
      throw err;
    }
  };

  /**
   * Phase 7: Update enrollment progress for a selected policy
   */
  const updateEnrollmentProgress = async (policyId, progressData) => {
    try {
      const res = await fetch(`${API_BASE}/api/guidance/enrollment/${policyId}/progress`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(progressData),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to update enrollment progress');
      return data;
    } catch (err) {
      throw err;
    }
  };

  /**
   * Phase 7: Fetch renewal guidance for an existing policy
   */
  const getRenewalGuidance = async (existingPolicyId) => {
    try {
      const res = await fetch(`${API_BASE}/api/guidance/renewal/${existingPolicyId}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to fetch renewal guidance');
      return data.data;
    } catch (err) {
      throw err;
    }
  };

  /**
   * Phase 7: Mark renewal guidance as reviewed
   */
  const updateRenewalProgress = async (existingPolicyId, reviewData) => {
    try {
      const res = await fetch(`${API_BASE}/api/guidance/renewal/${existingPolicyId}/review`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(reviewData),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to update renewal review status');
      return data;
    } catch (err) {
      throw err;
    }
  };

  /**
   * Phase 7: Fetch claim preparation guidance for an existing policy
   */
  const getClaimGuidance = async (existingPolicyId) => {
    try {
      const res = await fetch(`${API_BASE}/api/guidance/claim/${existingPolicyId}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to fetch claim guidance');
      return data.data;
    } catch (err) {
      throw err;
    }
  };

  /**
   * Phase 7: Update claim preparation checklist and progress
   */
  const updateClaimProgress = async (existingPolicyId, claimData) => {
    try {
      const res = await fetch(`${API_BASE}/api/guidance/claim/${existingPolicyId}/progress`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(claimData),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to update claim progress');
      return data;
    } catch (err) {
      throw err;
    }
  };

  /**
   * Phase 7: Fetch catalogue claim guidance (Public / Informational)
   */
  const getCatalogueClaimGuidance = async (policyId) => {
    try {
      const res = await fetch(`${API_BASE}/api/guidance/catalogue-claim/${policyId}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to fetch catalogue claim guidance');
      return data.data;
    } catch (err) {
      throw err;
    }
  };

  const value = {
    user,
    loading,
    authError,
    setAuthError,
    register,
    login,
    logout,
    checkAuth,
    updateProfile,
    addPolicy,
    updatePolicy,
    deletePolicy,
    selectPolicy,
    removeSelectedPolicy,
    getEnrollmentGuidance,
    updateEnrollmentProgress,
    getRenewalGuidance,
    updateRenewalProgress,
    getClaimGuidance,
    updateClaimProgress,
    getCatalogueClaimGuidance,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export default AuthContext;
