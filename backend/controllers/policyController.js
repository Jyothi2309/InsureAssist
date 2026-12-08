import User from '../models/User.js';

/**
 * @desc    Get all existing policies for authenticated user
 * @route   GET /api/policies
 * @access  Private
 */
export async function getPolicies(req, res, next) {
  try {
    // req.user is populated by protect middleware
    const policies = req.user.existingPolicies || [];
    res.status(200).json({
      success: true,
      count: policies.length,
      policies,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * @desc    Add a new existing policy for authenticated user
 * @route   POST /api/policies
 * @access  Private
 */
export async function addPolicy(req, res, next) {
  try {
    const {
      category,
      insuranceCompany,
      policyName,
      policyNumber,
      sumInsured,
      startDate,
      renewalDate,
      coverageType,
      coveredMembersCount,
      cropName,
      state,
      district,
      season,
      notes,
    } = req.body;

    // 1. Validation checks
    if (!category || !['health', 'agriculture'].includes(category)) {
      return res.status(400).json({
        success: false,
        message: 'Valid policy category (health or agriculture) is required',
      });
    }

    if (!insuranceCompany || !insuranceCompany.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Insurance company name is required',
      });
    }

    if (!policyName || !policyName.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Policy name is required',
      });
    }

    // Category-specific validation
    if (category === 'health' && coveredMembersCount && Number(coveredMembersCount) < 1) {
      return res.status(400).json({
        success: false,
        message: 'Covered members count must be at least 1',
      });
    }

    // 2. Build sanitized policy data
    const newPolicyData = {
      category,
      insuranceCompany: insuranceCompany.trim(),
      policyName: policyName.trim(),
      policyNumber: policyNumber ? policyNumber.trim() : '',
      sumInsured: sumInsured !== undefined && sumInsured !== '' && sumInsured !== null ? Number(sumInsured) : null,
      startDate: startDate ? new Date(startDate) : null,
      renewalDate: renewalDate ? new Date(renewalDate) : null,
      coverageType: category === 'health' ? coverageType || null : null,
      coveredMembersCount: category === 'health' && coveredMembersCount ? Number(coveredMembersCount) : null,
      cropName: category === 'agriculture' && cropName ? cropName.trim() : '',
      state: category === 'agriculture' && state ? state.trim() : '',
      district: category === 'agriculture' && district ? district.trim() : '',
      season: category === 'agriculture' && season ? season : '',
      notes: notes ? notes.trim() : '',
    };

    // 3. Append to user's existingPolicies array
    req.user.existingPolicies.push(newPolicyData);

    // If user's flag was 'no', update it to 'yes' automatically
    if (req.user.hasExistingPolicy !== 'yes') {
      req.user.hasExistingPolicy = 'yes';
    }

    await req.user.save();

    const createdPolicy = req.user.existingPolicies[req.user.existingPolicies.length - 1];

    res.status(201).json({
      success: true,
      message: 'Policy added successfully to your records',
      policy: createdPolicy,
      policies: req.user.existingPolicies,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * @desc    Update an existing policy for authenticated user
 * @route   PUT /api/policies/:id
 * @access  Private
 */
export async function updatePolicy(req, res, next) {
  try {
    const policyId = req.params.id;
    const policy = req.user.existingPolicies.id(policyId);

    if (!policy) {
      return res.status(404).json({
        success: false,
        message: 'Policy not found or you do not have permission to edit it',
      });
    }

    const {
      category,
      insuranceCompany,
      policyName,
      policyNumber,
      sumInsured,
      startDate,
      renewalDate,
      coverageType,
      coveredMembersCount,
      cropName,
      state,
      district,
      season,
      notes,
    } = req.body;

    if (category && !['health', 'agriculture'].includes(category)) {
      return res.status(400).json({
        success: false,
        message: 'Category must be either health or agriculture',
      });
    }

    if (insuranceCompany !== undefined) {
      if (!insuranceCompany.trim()) {
        return res.status(400).json({ success: false, message: 'Insurance company name cannot be empty' });
      }
      policy.insuranceCompany = insuranceCompany.trim();
    }

    if (policyName !== undefined) {
      if (!policyName.trim()) {
        return res.status(400).json({ success: false, message: 'Policy name cannot be empty' });
      }
      policy.policyName = policyName.trim();
    }

    if (category !== undefined) policy.category = category;
    if (policyNumber !== undefined) policy.policyNumber = policyNumber.trim();
    if (sumInsured !== undefined) policy.sumInsured = sumInsured !== '' && sumInsured !== null ? Number(sumInsured) : null;
    if (startDate !== undefined) policy.startDate = startDate ? new Date(startDate) : null;
    if (renewalDate !== undefined) policy.renewalDate = renewalDate ? new Date(renewalDate) : null;
    if (coverageType !== undefined) policy.coverageType = coverageType || null;
    if (coveredMembersCount !== undefined) policy.coveredMembersCount = coveredMembersCount ? Number(coveredMembersCount) : null;
    if (cropName !== undefined) policy.cropName = cropName.trim();
    if (state !== undefined) policy.state = state.trim();
    if (district !== undefined) policy.district = district.trim();
    if (season !== undefined) policy.season = season;
    if (notes !== undefined) policy.notes = notes.trim();

    await req.user.save();

    res.status(200).json({
      success: true,
      message: 'Policy details updated successfully',
      policy,
      policies: req.user.existingPolicies,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * @desc    Delete an existing policy for authenticated user
 * @route   DELETE /api/policies/:id
 * @access  Private
 */
export async function deletePolicy(req, res, next) {
  try {
    const policyId = req.params.id;
    const policy = req.user.existingPolicies.id(policyId);

    if (!policy) {
      return res.status(404).json({
        success: false,
        message: 'Policy not found or you do not have permission to delete it',
      });
    }

    req.user.existingPolicies.pull(policyId);
    await req.user.save();

    res.status(200).json({
      success: true,
      message: 'Policy record removed successfully',
      policies: req.user.existingPolicies,
    });
  } catch (err) {
    next(err);
  }
}
