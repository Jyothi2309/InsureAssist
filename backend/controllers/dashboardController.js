import User from '../models/User.js';
import CataloguePolicy from '../models/CataloguePolicy.js';
import { generateRecommendations } from '../utils/recommendationEngine.js';

/**
 * Helper to enrich user's selected policies with catalogue metadata
 */
async function enrichSelectedPolicies(selectedPolicies = [], cataloguePolicies = []) {
  const catalogueMap = new Map();
  for (const p of cataloguePolicies) {
    catalogueMap.set(p.policyId, p);
    catalogueMap.set(p._id.toString(), p);
  }

  return selectedPolicies.map((item) => {
    const matched = catalogueMap.get(item.policyId) || (item.cataloguePolicy && catalogueMap.get(item.cataloguePolicy.toString()));
    return {
      _id: item._id,
      policyId: item.policyId,
      selectedAt: item.selectedAt,
      status: item.status || 'selected',
      notes: item.notes || '',
      enrollmentProgress: item.enrollmentProgress || {
        status: 'not_started',
        completedSteps: [],
        completedDocuments: [],
      },
      policyDetails: matched
        ? {
            _id: matched._id,
            policyId: matched.policyId,
            title: matched.title,
            shortName: matched.shortName,
            category: matched.category,
            schemeType: matched.schemeType,
            providerName: matched.providerName,
            description: matched.description,
            coverageAmount: matched.coverageAmount,
            premium: matched.premium,
            premiumFrequency: matched.premiumFrequency,
            officialSource: matched.officialSource,
          }
        : null,
    };
  });
}

/**
 * @desc    Get aggregated dashboard data for authenticated user
 * @route   GET /api/dashboard
 * @access  Private
 */
export async function getDashboardData(req, res, next) {
  try {
    const user = await User.findById(req.user._id).select('-password');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User account not found',
      });
    }

    const allCatalogue = await CataloguePolicy.find();
    const recommendations = generateRecommendations(user, allCatalogue);
    const enrichedSelected = await enrichSelectedPolicies(user.selectedPolicies, allCatalogue);

    res.status(200).json({
      success: true,
      user: {
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        mobileNumber: user.mobileNumber,
        categoryInterest: user.categoryInterest,
        hasExistingPolicy: user.hasExistingPolicy,
        createdAt: user.createdAt,
      },
      existingPolicies: user.existingPolicies || [],
      selectedPolicies: enrichedSelected,
      recommendations,
      metrics: {
        existingCount: (user.existingPolicies || []).length,
        selectedCount: (user.selectedPolicies || []).length,
        recommendationsCount: recommendations.length,
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * @desc    Get personalized policy recommendations for authenticated user
 * @route   GET /api/dashboard/recommendations
 * @access  Private
 */
export async function getRecommendations(req, res, next) {
  try {
    const user = await User.findById(req.user._id).select('-password');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User account not found',
      });
    }

    const allCatalogue = await CataloguePolicy.find();
    const recommendations = generateRecommendations(user, allCatalogue);

    res.status(200).json({
      success: true,
      count: recommendations.length,
      recommendations,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * @desc    Get selected policies of interest for authenticated user
 * @route   GET /api/dashboard/selected-policies
 * @access  Private
 */
export async function getSelectedPolicies(req, res, next) {
  try {
    const user = await User.findById(req.user._id).select('-password');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User account not found',
      });
    }

    const allCatalogue = await CataloguePolicy.find();
    const enrichedSelected = await enrichSelectedPolicies(user.selectedPolicies, allCatalogue);

    res.status(200).json({
      success: true,
      count: enrichedSelected.length,
      selectedPolicies: enrichedSelected,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * @desc    Add a policy to user's selected list (intent to explore)
 * @route   POST /api/dashboard/selected-policies
 * @access  Private
 */
export async function addSelectedPolicy(req, res, next) {
  try {
    const { policyId, notes } = req.body;

    if (!policyId || !policyId.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Policy ID is required to select a policy',
      });
    }

    const cleanPolicyId = policyId.trim().toLowerCase();

    // Verify policy exists in official catalogue
    const cataloguePolicy = await CataloguePolicy.findOne({
      $or: [{ policyId: cleanPolicyId }, { _id: cleanPolicyId.match(/^[0-9a-fA-F]{24}$/) ? cleanPolicyId : null }],
    });

    if (!cataloguePolicy) {
      return res.status(404).json({
        success: false,
        message: `Policy '${policyId}' was not found in the verified catalogue.`,
      });
    }

    const user = await User.findById(req.user._id);

    // Prevent duplicate selections
    const isAlreadySelected = user.selectedPolicies.some(
      (p) => p.policyId === cataloguePolicy.policyId
    );

    if (isAlreadySelected) {
      return res.status(200).json({
        success: false,
        isAlreadySelected: true,
        message: `The policy "${cataloguePolicy.title}" is already in your selected list.`,
      });
    }

    // Add to user's selected list
    user.selectedPolicies.push({
      policyId: cataloguePolicy.policyId,
      cataloguePolicy: cataloguePolicy._id,
      selectedAt: new Date(),
      status: 'selected',
      notes: notes ? notes.trim() : '',
    });

    await user.save();

    const allCatalogue = await CataloguePolicy.find();
    const enrichedSelected = await enrichSelectedPolicies(user.selectedPolicies, allCatalogue);

    res.status(201).json({
      success: true,
      message: `"${cataloguePolicy.shortName || cataloguePolicy.title}" has been added to your selected policies.`,
      selectedPolicies: enrichedSelected,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * @desc    Remove a policy from user's selected list
 * @route   DELETE /api/dashboard/selected-policies/:id
 * @access  Private
 */
export async function removeSelectedPolicy(req, res, next) {
  try {
    const targetId = req.params.id;
    const user = await User.findById(req.user._id);

    const initialCount = user.selectedPolicies.length;

    // Filter out by subdocument _id or policyId slug
    user.selectedPolicies = user.selectedPolicies.filter(
      (item) => item._id.toString() !== targetId && item.policyId !== targetId
    );

    if (user.selectedPolicies.length === initialCount) {
      return res.status(404).json({
        success: false,
        message: 'Selected policy not found in your list.',
      });
    }

    await user.save();

    const allCatalogue = await CataloguePolicy.find();
    const enrichedSelected = await enrichSelectedPolicies(user.selectedPolicies, allCatalogue);

    res.status(200).json({
      success: true,
      message: 'Policy removed from your selected list.',
      selectedPolicies: enrichedSelected,
    });
  } catch (err) {
    next(err);
  }
}
