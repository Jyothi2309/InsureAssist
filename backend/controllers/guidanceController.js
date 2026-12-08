import User from '../models/User.js';
import CataloguePolicy from '../models/CataloguePolicy.js';
import {
  catalogueEnrollmentGuidance,
  getGenericEnrollmentGuidance,
  calculateRenewalStatus,
  getRenewalRules,
  getClaimPreparationGuidance,
  STATUTORY_CLAIM_DISCLAIMER,
  STATUTORY_ENROLLMENT_DISCLAIMER,
} from '../utils/guidanceData.js';

const VALID_ENROLLMENT_STATUSES = [
  'not_started',
  'guidance_viewed',
  'requirements_reviewed',
  'documents_reviewed',
  'ready_to_enroll',
];

const VALID_CLAIM_STATUSES = [
  'not_started',
  'guidance_reviewed',
  'checklist_reviewed',
  'preparation_in_progress',
  'ready_to_approach_insurer',
];

const VALID_CLAIM_TYPES = [
  'cashless',
  'reimbursement',
  'localized_calamity',
  'yield_loss',
  'general',
  '',
];

/**
 * @desc    Get enrollment guidance and user progress for a policy
 * @route   GET /api/guidance/enrollment/:policyId
 * @access  Private
 */
export const getEnrollmentGuidance = async (req, res) => {
  try {
    const { policyId } = req.params;
    const normalizedPolicyId = policyId.toLowerCase().trim();

    // 1. Fetch user to inspect selectedPolicies progress
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // 2. Fetch catalogue policy details
    const cataloguePolicy = await CataloguePolicy.findOne({ policyId: normalizedPolicyId });

    // 3. Resolve enrollment guidance template
    let guidanceTemplate = catalogueEnrollmentGuidance[normalizedPolicyId];
    if (!guidanceTemplate) {
      if (cataloguePolicy) {
        guidanceTemplate = getGenericEnrollmentGuidance({
          policyId: cataloguePolicy.policyId,
          policyName: cataloguePolicy.title,
          category: cataloguePolicy.category,
          insuranceCompany: cataloguePolicy.providerName,
        });
      } else {
        guidanceTemplate = getGenericEnrollmentGuidance({ policyId: normalizedPolicyId });
      }
    }

    // 4. Check if policy is in user's selectedPolicies
    const selectedEntry = user.selectedPolicies.find(
      (p) => p.policyId.toLowerCase() === normalizedPolicyId
    );

    const isSelected = !!selectedEntry;
    const progress = selectedEntry?.enrollmentProgress || {
      status: 'not_started',
      completedSteps: [],
      completedDocuments: [],
      lastUpdated: null,
    };

    return res.status(200).json({
      success: true,
      data: {
        policyId: normalizedPolicyId,
        title: cataloguePolicy?.title || guidanceTemplate.title,
        shortName: cataloguePolicy?.shortName || guidanceTemplate.title,
        category: cataloguePolicy?.category || guidanceTemplate.category,
        providerName: cataloguePolicy?.providerName || guidanceTemplate.providerName,
        coverageAmount: cataloguePolicy?.coverageAmount || 'Standard Scheme Coverage',
        premium: cataloguePolicy?.premium || 'Refer to Scheme Terms',
        officialSource: cataloguePolicy?.officialSource || null,
        isSelected,
        enrollmentGuidance: guidanceTemplate,
        progress,
        disclaimer: STATUTORY_ENROLLMENT_DISCLAIMER,
        postEnrollmentPrompt: {
          message:
            'Have you completed your enrollment through the official portal? Keep track of your policy, renewal deadlines, and claims by recording it in your InsureAssist portfolio.',
          actionText: 'Record Newly Enrolled Policy',
          targetRoute: '/profile?action=add-policy',
        },
      },
    });
  } catch (error) {
    console.error('Error fetching enrollment guidance:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve enrollment guidance',
      error: error.message,
    });
  }
};

/**
 * @desc    Update user progress on enrollment guidance
 * @route   PUT /api/guidance/enrollment/:policyId/progress
 * @access  Private
 */
export const updateEnrollmentProgress = async (req, res) => {
  try {
    const { policyId } = req.params;
    const normalizedPolicyId = policyId.toLowerCase().trim();
    const { status, completedSteps, completedDocuments } = req.body;

    if (status && !VALID_ENROLLMENT_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be one of: ${VALID_ENROLLMENT_STATUSES.join(', ')}`,
      });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Find selected policy entry or create one
    let selectedIndex = user.selectedPolicies.findIndex(
      (p) => p.policyId.toLowerCase() === normalizedPolicyId
    );

    if (selectedIndex === -1) {
      // Auto-add to selected policies so progress is persisted
      const catalogueDoc = await CataloguePolicy.findOne({ policyId: normalizedPolicyId });
      user.selectedPolicies.push({
        policyId: normalizedPolicyId,
        cataloguePolicy: catalogueDoc ? catalogueDoc._id : null,
        status: 'selected',
        notes: 'Enrolled via Guidance Tracker',
        enrollmentProgress: {
          status: status || 'guidance_viewed',
          completedSteps: Array.isArray(completedSteps) ? completedSteps : [],
          completedDocuments: Array.isArray(completedDocuments) ? completedDocuments : [],
          lastUpdated: new Date(),
        },
      });
      selectedIndex = user.selectedPolicies.length - 1;
    } else {
      // Update existing progress
      const target = user.selectedPolicies[selectedIndex];
      if (!target.enrollmentProgress) {
        target.enrollmentProgress = {
          status: 'not_started',
          completedSteps: [],
          completedDocuments: [],
        };
      }
      if (status !== undefined) target.enrollmentProgress.status = status;
      if (Array.isArray(completedSteps)) target.enrollmentProgress.completedSteps = completedSteps;
      if (Array.isArray(completedDocuments)) target.enrollmentProgress.completedDocuments = completedDocuments;
      target.enrollmentProgress.lastUpdated = new Date();
    }

    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Enrollment guidance progress updated successfully',
      data: {
        policyId: normalizedPolicyId,
        progress: user.selectedPolicies[selectedIndex].enrollmentProgress,
      },
    });
  } catch (error) {
    console.error('Error updating enrollment progress:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to update enrollment progress',
      error: error.message,
    });
  }
};

/**
 * @desc    Get renewal guidance for an existing user policy
 * @route   GET /api/guidance/renewal/:existingPolicyId
 * @access  Private
 */
export const getRenewalGuidance = async (req, res) => {
  try {
    const { existingPolicyId } = req.params;

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const policy = user.existingPolicies.id(existingPolicyId);
    if (!policy) {
      return res.status(404).json({
        success: false,
        message: 'Existing policy record not found in your portfolio',
      });
    }

    // Dynamic renewal status calculation
    const renewalStatus = calculateRenewalStatus(policy.renewalDate);

    // Policy-specific renewal rules and checklist
    const renewalRules = getRenewalRules(policy);

    return res.status(200).json({
      success: true,
      data: {
        policyId: policy._id,
        category: policy.category,
        insuranceCompany: policy.insuranceCompany,
        policyName: policy.policyName,
        policyNumber: policy.policyNumber || 'Not specified',
        sumInsured: policy.sumInsured,
        startDate: policy.startDate,
        renewalDate: policy.renewalDate,
        renewalStatus,
        renewalRules,
        userRenewalProgress: policy.renewalGuidance || {
          reviewed: false,
          lastReviewedAt: null,
          notes: '',
        },
      },
    });
  } catch (error) {
    console.error('Error fetching renewal guidance:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve renewal guidance',
      error: error.message,
    });
  }
};

/**
 * @desc    Update renewal review status for an existing user policy
 * @route   PUT /api/guidance/renewal/:existingPolicyId/review
 * @access  Private
 */
export const updateRenewalProgress = async (req, res) => {
  try {
    const { existingPolicyId } = req.params;
    const { reviewed, notes } = req.body;

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const policy = user.existingPolicies.id(existingPolicyId);
    if (!policy) {
      return res.status(404).json({
        success: false,
        message: 'Existing policy record not found in your portfolio',
      });
    }

    if (!policy.renewalGuidance) {
      policy.renewalGuidance = {
        reviewed: false,
        lastReviewedAt: null,
        notes: '',
      };
    }

    policy.renewalGuidance.reviewed = typeof reviewed === 'boolean' ? reviewed : true;
    policy.renewalGuidance.lastReviewedAt = new Date();
    if (typeof notes === 'string') {
      policy.renewalGuidance.notes = notes.trim().slice(0, 500);
    }

    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Renewal review status updated successfully',
      data: {
        policyId: policy._id,
        renewalGuidance: policy.renewalGuidance,
      },
    });
  } catch (error) {
    console.error('Error updating renewal review status:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to update renewal review status',
      error: error.message,
    });
  }
};

/**
 * @desc    Get claim preparation guidance for an existing user policy
 * @route   GET /api/guidance/claim/:existingPolicyId
 * @access  Private
 */
export const getClaimGuidance = async (req, res) => {
  try {
    const { existingPolicyId } = req.params;

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const policy = user.existingPolicies.id(existingPolicyId);
    if (!policy) {
      return res.status(404).json({
        success: false,
        message: 'Existing policy record not found in your portfolio',
      });
    }

    // Get claim pathways and checklists
    const claimGuidance = getClaimPreparationGuidance(policy);

    return res.status(200).json({
      success: true,
      data: {
        policyId: policy._id,
        category: policy.category,
        insuranceCompany: policy.insuranceCompany,
        policyName: policy.policyName,
        policyNumber: policy.policyNumber || 'Not specified',
        claimGuidance,
        userClaimProgress: policy.claimPreparation || {
          status: 'not_started',
          claimType: policy.category === 'health' ? 'cashless' : 'localized_calamity',
          completedChecklist: [],
          incidentDate: null,
          notes: '',
          lastUpdated: null,
        },
        disclaimer: STATUTORY_CLAIM_DISCLAIMER,
      },
    });
  } catch (error) {
    console.error('Error fetching claim preparation guidance:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve claim preparation guidance',
      error: error.message,
    });
  }
};

/**
 * @desc    Update user claim preparation progress and document checklist
 * @route   PUT /api/guidance/claim/:existingPolicyId/progress
 * @access  Private
 */
export const updateClaimProgress = async (req, res) => {
  try {
    const { existingPolicyId } = req.params;
    const { status, claimType, completedChecklist, incidentDate, notes } = req.body;

    if (status && !VALID_CLAIM_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be one of: ${VALID_CLAIM_STATUSES.join(', ')}`,
      });
    }

    if (claimType !== undefined && !VALID_CLAIM_TYPES.includes(claimType)) {
      return res.status(400).json({
        success: false,
        message: `Invalid claimType. Must be one of: ${VALID_CLAIM_TYPES.join(', ')}`,
      });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const policy = user.existingPolicies.id(existingPolicyId);
    if (!policy) {
      return res.status(404).json({
        success: false,
        message: 'Existing policy record not found in your portfolio',
      });
    }

    if (!policy.claimPreparation) {
      policy.claimPreparation = {
        status: 'not_started',
        claimType: '',
        completedChecklist: [],
        incidentDate: null,
        notes: '',
      };
    }

    if (status !== undefined) policy.claimPreparation.status = status;
    if (claimType !== undefined) policy.claimPreparation.claimType = claimType;
    if (Array.isArray(completedChecklist)) policy.claimPreparation.completedChecklist = completedChecklist;
    if (incidentDate !== undefined) policy.claimPreparation.incidentDate = incidentDate ? new Date(incidentDate) : null;
    if (typeof notes === 'string') policy.claimPreparation.notes = notes.trim().slice(0, 500);
    policy.claimPreparation.lastUpdated = new Date();

    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Claim preparation progress updated successfully',
      data: {
        policyId: policy._id,
        claimPreparation: policy.claimPreparation,
      },
    });
  } catch (error) {
    console.error('Error updating claim progress:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to update claim preparation progress',
      error: error.message,
    });
  }
};

/**
 * @desc    Get general claim guidance for any catalogue policy (Public / Informational)
 * @route   GET /api/guidance/catalogue-claim/:policyId
 * @access  Public / Optional Auth
 */
export const getCatalogueClaimGuidance = async (req, res) => {
  try {
    const { policyId } = req.params;
    const normalizedPolicyId = policyId.toLowerCase().trim();

    const cataloguePolicy = await CataloguePolicy.findOne({ policyId: normalizedPolicyId });
    const dummyPolicy = {
      policyId: normalizedPolicyId,
      policyName: cataloguePolicy?.title || normalizedPolicyId,
      insuranceCompany: cataloguePolicy?.providerName || 'Insurance Provider',
      category: cataloguePolicy?.category || (normalizedPolicyId.includes('pmfby') || normalizedPolicyId.includes('rwbcis') ? 'agriculture' : 'health'),
    };

    const claimGuidance = getClaimPreparationGuidance(dummyPolicy);

    return res.status(200).json({
      success: true,
      data: {
        policyId: normalizedPolicyId,
        title: cataloguePolicy?.title || dummyPolicy.policyName,
        category: dummyPolicy.category,
        providerName: dummyPolicy.insuranceCompany,
        claimGuidance,
        disclaimer: STATUTORY_CLAIM_DISCLAIMER,
      },
    });
  } catch (error) {
    console.error('Error fetching catalogue claim guidance:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve catalogue claim guidance',
      error: error.message,
    });
  }
};
