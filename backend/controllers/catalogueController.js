import CataloguePolicy from '../models/CataloguePolicy.js';

/**
 * @desc    Get all available catalogue policies with search and filtering
 * @route   GET /api/catalogue
 * @access  Public
 */
export async function getCataloguePolicies(req, res, next) {
  try {
    const { category, search, schemeType } = req.query;

    const query = {};

    if (category && ['health', 'agriculture'].includes(category)) {
      query.category = category;
    }

    if (schemeType) {
      query.schemeType = schemeType;
    }

    if (search && search.trim()) {
      const term = search.trim();
      const regex = new RegExp(term, 'i');
      query.$or = [
        { title: regex },
        { shortName: regex },
        { providerName: regex },
        { description: regex },
        { 'keyFeatures': regex },
        { 'eligibilityCriteria.eligibleCrops': regex },
      ];
    }

    const policies = await CataloguePolicy.find(query).sort({ schemeType: 1, createdAt: 1 });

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
 * @desc    Get single catalogue policy details by ID (policyId or _id)
 * @route   GET /api/catalogue/:id
 * @access  Public
 */
export async function getCataloguePolicyById(req, res, next) {
  try {
    const { id } = req.params;

    let policy = await CataloguePolicy.findOne({ policyId: id.toLowerCase() });

    if (!policy && id.match(/^[0-9a-fA-F]{24}$/)) {
      policy = await CataloguePolicy.findById(id);
    }

    if (!policy) {
      return res.status(404).json({
        success: false,
        message: `Policy with identifier '${id}' was not found in the catalogue.`,
      });
    }

    res.status(200).json({
      success: true,
      policy,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * @desc    Preliminary Eligibility Assessment for a specific policy
 * @route   POST /api/catalogue/:id/assess-eligibility
 * @access  Public
 */
export async function assessPolicyEligibility(req, res, next) {
  try {
    const { id } = req.params;

    let policy = await CataloguePolicy.findOne({ policyId: id.toLowerCase() });
    if (!policy && id.match(/^[0-9a-fA-F]{24}$/)) {
      policy = await CataloguePolicy.findById(id);
    }

    if (!policy) {
      return res.status(404).json({
        success: false,
        message: 'Policy not found for eligibility assessment.',
      });
    }

    const criteria = policy.eligibilityCriteria || {};
    const input = req.body || {};

    const checks = [];
    const explanations = [];
    let hasFailures = false;
    let hasInsufficientInfo = false;

    // --- HEALTH INSURANCE ASSESSMENT LOGIC ---
    if (policy.category === 'health') {
      // 1. Age Verification
      if (criteria.minAge !== null && criteria.maxAge !== null) {
        const userAge = input.age !== undefined && input.age !== '' ? Number(input.age) : null;
        if (userAge === null || isNaN(userAge)) {
          checks.push({
            label: 'Age Eligibility',
            userValue: 'Not Provided',
            requirement: `${criteria.minAge} to ${criteria.maxAge} years`,
            isMet: null,
            note: 'Age was not specified. Please provide your age for an accurate assessment.',
          });
          explanations.push(`Age is required to check compliance with the ${criteria.minAge}–${criteria.maxAge} years eligibility window.`);
          hasInsufficientInfo = true;
        } else if (userAge < criteria.minAge || userAge > criteria.maxAge) {
          checks.push({
            label: 'Age Eligibility',
            userValue: `${userAge} years`,
            requirement: `${criteria.minAge} to ${criteria.maxAge} years`,
            isMet: false,
            note: `Applicant age (${userAge}) is outside the policy entry bracket of ${criteria.minAge} to ${criteria.maxAge} years.`,
          });
          explanations.push(`Your stated age (${userAge} years) does not fall within the required entry age window (${criteria.minAge} to ${criteria.maxAge} years).`);
          hasFailures = true;
        } else {
          checks.push({
            label: 'Age Eligibility',
            userValue: `${userAge} years`,
            requirement: `${criteria.minAge} to ${criteria.maxAge} years`,
            isMet: true,
            note: `Applicant age (${userAge}) is within the eligible age bracket.`,
          });
          explanations.push(`Your age (${userAge} years) satisfies the entry age requirement of ${criteria.minAge} to ${criteria.maxAge} years.`);
        }
      }

      // 2. Government Deprivation / SECC Check (for AB PM-JAY)
      if (criteria.isBplOrDeprivedOnly) {
        const isDeprived = input.isDeprivedOrBpl;
        const paysTax = input.isPayingIncomeTax;
        const isGovtEmp = input.isGovtEmployee;

        if (paysTax === 'yes' || isGovtEmp === 'yes') {
          checks.push({
            label: 'Public Scheme Exclusion Criteria',
            userValue: paysTax === 'yes' ? 'Taxpayer / Salaried Govt' : 'Government Employee',
            requirement: 'Non-taxpaying deprived household with no permanent govt employees',
            isMet: false,
            note: 'Households with income-tax payers or permanent government employees are statutorily excluded.',
          });
          explanations.push('AB PM-JAY guidelines exclude households with income-tax-paying members or permanent government employees.');
          hasFailures = true;
        } else if (isDeprived === 'yes') {
          checks.push({
            label: 'SECC Deprivation / Ayushman Beneficiary Registry',
            userValue: 'SECC Deprived / Card Holder',
            requirement: 'Inclusion in SECC 2011 Deprivation list or State Beneficiary Portal',
            isMet: true,
            note: 'Self-reported inclusion in scheme beneficiary database meets preliminary threshold.',
          });
          explanations.push('You indicated inclusion in the SECC deprivation categories or active Ayushman card ownership.');
        } else if (isDeprived === 'no') {
          checks.push({
            label: 'SECC Deprivation / Ayushman Beneficiary Registry',
            userValue: 'Not In SECC / Non-BPL',
            requirement: 'Inclusion in SECC 2011 Deprivation list',
            isMet: false,
            note: 'AB PM-JAY is targeted exclusively at identified poor & vulnerable families.',
          });
          explanations.push('AB PM-JAY is restricted to families listed under the SECC 2011 deprivation categories. Standard retail health insurance (such as Arogya Sanjeevani) is recommended instead.');
          hasFailures = true;
        } else {
          checks.push({
            label: 'SECC Deprivation Status',
            userValue: 'Not Confirmed / Unsure',
            requirement: 'Verification on beneficiary.nha.gov.in required',
            isMet: null,
            note: 'Beneficiary status needs to be confirmed on the official NHA portal using your Ration Card or Aadhaar.',
          });
          explanations.push('Inclusion in the AB PM-JAY beneficiary list is required. Please verify your family status at beneficiary.nha.gov.in or your local CSC.');
          hasInsufficientInfo = true;
        }
      }

      // 3. Coverage Type check
      if (input.coverageType && criteria.allowedCoverageTypes && criteria.allowedCoverageTypes.length > 0) {
        const allowed = criteria.allowedCoverageTypes.includes(input.coverageType.toLowerCase());
        checks.push({
          label: 'Plan Structure',
          userValue: input.coverageType,
          requirement: criteria.allowedCoverageTypes.join(' or '),
          isMet: allowed,
          note: allowed
            ? `Plan supports ${input.coverageType} format.`
            : `Plan does not support ${input.coverageType} format.`,
        });
        if (!allowed) {
          hasFailures = true;
          explanations.push(`This policy is structured as a ${criteria.allowedCoverageTypes.join('/')} plan, which does not match your selected '${input.coverageType}' coverage.`);
        }
      }
    }

    // --- AGRICULTURAL INSURANCE ASSESSMENT LOGIC ---
    if (policy.category === 'agriculture') {
      // 1. Crop Suitability
      if (criteria.eligibleCrops && criteria.eligibleCrops.length > 0) {
        const userCrop = input.cropName ? input.cropName.trim() : '';
        if (!userCrop) {
          checks.push({
            label: 'Cultivated Crop Check',
            userValue: 'Not Provided',
            requirement: 'Notified agricultural or horticultural crop',
            isMet: null,
            note: 'Please provide the crop name you cultivate.',
          });
          explanations.push('Crop name is required to evaluate against the scheme’s notified crop list.');
          hasInsufficientInfo = true;
        } else {
          const isEligibleCrop = criteria.eligibleCrops.some(
            (c) => c.toLowerCase() === userCrop.toLowerCase() || userCrop.toLowerCase().includes(c.toLowerCase())
          );
          if (isEligibleCrop) {
            checks.push({
              label: 'Crop Eligibility',
              userValue: userCrop,
              requirement: 'Covered under notified crops list',
              isMet: true,
              note: `'${userCrop}' matches eligible notified crops for this framework.`,
            });
            explanations.push(`'${userCrop}' is recognized among the eligible crop varieties covered under this scheme.`);
          } else {
            checks.push({
              label: 'Crop Eligibility',
              userValue: userCrop,
              requirement: `Notified varieties (e.g. ${criteria.eligibleCrops.slice(0, 5).join(', ')})`,
              isMet: false,
              note: `'${userCrop}' is not typically notified under this specific scheme. Verify district circular.`,
            });
            explanations.push(`'${userCrop}' is not explicitly listed in the standard notification for this scheme. Please check your district agricultural notification.`);
            hasFailures = true;
          }
        }
      }

      // 2. Sowing Season
      if (criteria.eligibleSeasons && criteria.eligibleSeasons.length > 0) {
        const userSeason = input.season ? input.season.trim().toLowerCase() : '';
        if (!userSeason) {
          checks.push({
            label: 'Cultivation Season',
            userValue: 'Not Provided',
            requirement: criteria.eligibleSeasons.join(' or '),
            isMet: null,
            note: 'Please specify the agricultural season (Kharif, Rabi, or Annual).',
          });
          explanations.push('Season is required because crop insurance cut-off dates and premium rates differ by season.');
          hasInsufficientInfo = true;
        } else {
          const seasonMatch = criteria.eligibleSeasons.includes(userSeason);
          checks.push({
            label: 'Season Window',
            userValue: userSeason,
            requirement: criteria.eligibleSeasons.join(', '),
            isMet: seasonMatch,
            note: seasonMatch
              ? `Active during ${userSeason} season.`
              : `Scheme not notified for ${userSeason} season.`,
          });
          if (!seasonMatch) {
            hasFailures = true;
            explanations.push(`This scheme operates during ${criteria.eligibleSeasons.join('/')} seasons, whereas your selection was '${userSeason}'.`);
          } else {
            explanations.push(`Your selected season '${userSeason}' matches the active operational window.`);
          }
        }
      }

      // 3. Land / Tenancy Documentation
      if (input.hasLandRecord !== undefined && input.hasLandRecord !== '') {
        const hasDoc = input.hasLandRecord === 'yes';
        checks.push({
          label: 'Land Records / Tenancy Proof',
          userValue: hasDoc ? 'Available' : 'Unavailable',
          requirement: 'Record of Rights (RoR) or registered tenancy certificate',
          isMet: hasDoc,
          note: hasDoc
            ? 'Valid land ownership or tenancy paperwork is available.'
            : 'Land record / tenant agreement is legally required for DBT claim settlement.',
        });
        if (!hasDoc) {
          hasFailures = true;
          explanations.push('Valid land records (Khasra/Khatauni) or a recognized tenant agreement are legally required to verify insurable interest.');
        } else {
          explanations.push('Possession of land records fulfills the mandatory insurable interest documentation requirement.');
        }
      } else {
        checks.push({
          label: 'Land Records / Tenancy Proof',
          userValue: 'Not Specified',
          requirement: 'Record of Rights (RoR) or tenant agreement',
          isMet: null,
          note: 'Please confirm whether land records or tenant agreements are available.',
        });
        hasInsufficientInfo = true;
      }
    }

    // Determine Final Status
    let status;
    let headline;

    if (hasFailures) {
      status = 'may_not_meet';
      headline = 'May not meet one or more documented preliminary eligibility criteria';
    } else if (hasInsufficientInfo || checks.length === 0) {
      status = 'insufficient_info';
      headline = 'Insufficient information to evaluate complete eligibility';
    } else {
      status = 'meets';
      headline = 'Appears to meet documented preliminary eligibility criteria';
    }

    res.status(200).json({
      success: true,
      assessment: {
        policyId: policy.policyId,
        policyName: policy.title,
        category: policy.category,
        status,
        headline,
        explanations,
        checks,
        officialPortal: policy.officialSource.url,
        disclaimer:
          'This is a preliminary guidance assessment based solely on your self-reported inputs and documented public scheme rules. It does not constitute an official underwriting decision or enrollment guarantee. The respective insurance company or government implementing agency makes the final legal eligibility determination.',
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * @desc    Compare 2 to 4 policies within the same category
 * @route   POST /api/catalogue/compare
 * @access  Public
 */
export async function comparePolicies(req, res, next) {
  try {
    const { policyIds } = req.body;

    if (!policyIds || !Array.isArray(policyIds) || policyIds.length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Please select at least 2 policies to perform a side-by-side comparison.',
      });
    }

    if (policyIds.length > 4) {
      return res.status(400).json({
        success: false,
        message: 'You can compare a maximum of 4 policies simultaneously.',
      });
    }

    const cleanIds = policyIds.map((id) => String(id).toLowerCase().trim());

    // Fetch policies
    const policies = await CataloguePolicy.find({
      $or: [
        { policyId: { $in: cleanIds } },
        { _id: { $in: cleanIds.filter((id) => id.match(/^[0-9a-fA-F]{24}$/)) } },
      ],
    });

    if (policies.length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Could not find at least 2 valid policies for comparison.',
      });
    }

    // Verify all policies belong to the SAME category
    const categories = new Set(policies.map((p) => p.category));
    if (categories.size > 1) {
      return res.status(400).json({
        success: false,
        message:
          'Cannot compare policies across different categories. Please select either Health Insurance policies or Agricultural Insurance policies.',
      });
    }

    const category = policies[0].category;

    // Define comparison matrix fields depending on category
    let comparisonFields = [];

    if (category === 'health') {
      comparisonFields = [
        { key: 'providerName', label: 'Insurance Provider / Authority' },
        { key: 'schemeType', label: 'Scheme Framework Type' },
        { key: 'coverageAmount', label: 'Sum Insured / Coverage Amount' },
        {
          key: 'premium',
          label: 'Premium Terms',
          note: 'Premiums for retail policies depend on age, city tier, and sum insured. Official quotation required.',
        },
        {
          key: 'estimatedMonthlyBudgeting',
          label: 'Estimated Monthly Budgeting Equivalent',
          note: 'Estimated monthly breakdown for budgeting purposes only. Actual premiums are payable annually unless insurer provides monthly ECS.',
        },
        { key: 'waitingPeriod', label: 'Pre-Existing Disease Waiting Period' },
        { key: 'roomRentCap', label: 'Room Rent & ICU Limits' },
        { key: 'coPayment', label: 'Mandatory Co-Payment' },
        { key: 'cashlessNetwork', label: 'Hospital Network Availability' },
        { key: 'targetBeneficiary', label: 'Target Beneficiaries & Age Limit' },
        { key: 'keyFeatures', label: 'Major Covered Benefits', isList: true },
        { key: 'exclusions', label: 'Important Exclusions', isList: true },
        { key: 'requiredDocuments', label: 'Required Application Documents', isList: true },
      ];
    } else {
      comparisonFields = [
        { key: 'providerName', label: 'Implementing Authority / Insurer' },
        { key: 'schemeType', label: 'Scheme Framework Type' },
        { key: 'coverageAmount', label: 'Coverage Calculation Basis' },
        {
          key: 'premium',
          label: 'Farmer Premium Contribution',
          note: 'Farmer share is subsidized under statutory scheme guidelines. Balance premium is paid by Central & State governments.',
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

    res.status(200).json({
      success: true,
      category,
      policies,
      comparisonFields,
    });
  } catch (err) {
    next(err);
  }
}
