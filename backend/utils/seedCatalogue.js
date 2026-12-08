import mongoose from 'mongoose';
import CataloguePolicy from '../models/CataloguePolicy.js';

export const verifiedCataloguePolicies = [
  // 1. AB PM-JAY
  {
    policyId: 'pmjay',
    title: 'Ayushman Bharat Pradhan Mantri Jan Arogya Yojana (AB PM-JAY)',
    shortName: 'AB PM-JAY',
    category: 'health',
    schemeType: 'government',
    providerName: 'National Health Authority (NHA), Govt. of India',
    officialSource: {
      name: 'National Health Authority (NHA), Government of India',
      url: 'https://pmjay.gov.in/',
      beneficiaryPortal: 'https://beneficiary.nha.gov.in/',
      isVerified: true,
      lastVerified: 'November 2026',
    },
    description:
      'National public health assurance scheme providing comprehensive cashless secondary and tertiary hospitalization care for eligible poor and vulnerable families across India.',
    coverageAmount: '₹5,00,000 / family / year',
    sumInsuredMin: 500000,
    sumInsuredMax: 500000,
    premium: '₹0 (100% Funded by Central & State Governments)',
    premiumFrequency: 'Annual Public Scheme',
    estimatedMonthlyBudgeting: '₹0 (Zero out-of-pocket premium)',
    subsidyShare: '100% Publicly Subsidized',
    targetBeneficiary:
      'Deprived rural families (D1–D7 criteria) & identified occupational urban workers in SECC database',
    waitingPeriod: 'Zero waiting period for covered pre-existing diseases from Day 1',
    cashlessNetwork: 'Over 27,000 empaneled public and private hospitals across India',
    roomRentCap: 'Standard general ward (No separate room rent deduction for covered packages)',
    coPayment: '0% (Completely cashless for covered treatment packages)',
    intimationWindow: 'Hospitalization covered upon presenting Ayushman Card at admission',
    payoutMechanism: 'Direct paperless cashless settlement between hospital and State Health Agency',
    keyFeatures: [
      'Cashless and paperless treatment at empaneled hospitals nationwide',
      'Covers up to 3 days pre-hospitalization and 15 days post-hospitalization diagnostics and medicines',
      'No restriction on family size, age, or gender of household members',
      'All pre-existing medical conditions covered from Day 1 for enrolled beneficiaries',
    ],
    exclusions: [
      'Outpatient Department (OPD) clinic consultations and routine pharmacy bills',
      'Cosmetic or plastic surgery procedures not medically necessary',
      'Fertility-related treatments and assisted reproductive technologies',
      'Individual organ transplant costs exceeding scheme package caps',
    ],
    requiredDocuments: [
      'Aadhaar Card or Government Photo Identity Card',
      'Ration Card / Family Identification Certificate',
      'Ayushman Card (generated via beneficiary.nha.gov.in or CSC Center)',
    ],
    procedureSteps: [
      'Check family eligibility online at beneficiary.nha.gov.in or at the nearest Common Service Centre (CSC).',
      'Generate your Ayushman Card by completing e-KYC using Aadhaar OTP or biometric scan.',
      'Visit any empaneled hospital and approach the dedicated "Ayushman Mitra" desk in the reception area.',
      'Present your Ayushman Card for biometric verification and initiate cashless hospital admission.',
      'At discharge, all approved treatment expenses are settled directly between the hospital and the State Health Agency.',
    ],
    eligibilityCriteria: {
      minAge: 0,
      maxAge: 120,
      allowedCoverageTypes: ['individual', 'family'],
      isBplOrDeprivedOnly: true,
      incomeCeiling: 'Identified deprived categories in SECC 2011 / Ayushman Beneficiary Registry',
      applicableStates: [], // Pan-India
      mandatoryDocuments: ['Aadhaar Card', 'Ration Card / Family ID'],
      notes:
        'Eligibility requires inclusion in the SECC 2011 deprivation categories or State Beneficiary Registry. Government employees and families paying income tax are excluded.',
    },
  },

  // 2. Arogya Sanjeevani
  {
    policyId: 'arogya-sanjeevani',
    title: 'Arogya Sanjeevani Policy (IRDAI Standard Health Insurance)',
    shortName: 'Arogya Sanjeevani',
    category: 'health',
    schemeType: 'standard',
    providerName: 'The New India Assurance Co. Ltd. & IRDAI General/Health Insurers',
    officialSource: {
      name: 'The New India Assurance Co. Ltd. (Govt. of India Undertaking) & IRDAI',
      url: 'https://www.newindia.co.in/',
      beneficiaryPortal: '',
      isVerified: true,
      lastVerified: 'November 2026',
    },
    description:
      'Standardized retail health insurance policy mandated by IRDAI, offering universal, identical coverage terms across registered Indian general and health insurers.',
    coverageAmount: '₹50,000 to ₹10,00,000 (in multiples of ₹50,000)',
    sumInsuredMin: 50000,
    sumInsuredMax: 1000000,
    premium: '₹4,500 – ₹8,500 / year (Depends on age, sum insured, and city tier)',
    premiumFrequency: 'Annual Policy Cycle',
    estimatedMonthlyBudgeting: '₹375 – ₹710 / month estimated budgeting equivalent',
    subsidyShare: 'Direct consumer retail premium; tax deduction under Section 80D',
    targetBeneficiary: 'Individuals aged 18 to 65 years and their dependent family members',
    waitingPeriod: '30-day initial block; 24–48 months for specified ailments and pre-existing conditions',
    cashlessNetwork: 'Nationwide network hospitals empaneled with registered insurers and TPAs',
    roomRentCap: 'Capped at 2% of sum insured (Max ₹5,000/day); ICU capped at 5% (Max ₹10,000/day)',
    coPayment: 'Mandatory 5% co-pay on each claim amount',
    intimationWindow: 'Planned: 48–72 hours prior; Emergency: Within 24 hours of hospital admission',
    payoutMechanism: 'Cashless pre-authorization or direct reimbursement upon document submission',
    keyFeatures: [
      'Standardized policy wording across all insurers with zero confusing clauses',
      'Covers AYUSH hospitalization up to 100% of sum insured',
      'Cataract treatment covered up to 25% of sum insured or ₹40,000 per eye',
      'Emergency road ambulance charges covered up to ₹2,000 per hospitalization',
    ],
    exclusions: [
      'Pre-existing diseases prior to completion of 36–48 months waiting period',
      'Domiciliary hospitalization (treatment at home) unless specifically approved',
      'Cosmetic treatments, dental treatments, and routine health checkups outside admission',
      'Proportionate deductions applied if room rent exceeds the standard 2% daily limit',
    ],
    requiredDocuments: [
      'Completed Proposal Form & Signed Health Declaration',
      'KYC Proofs (Aadhaar Card, PAN Card, and Address Proof)',
      'Pre-policy medical screening reports (typically if age > 50 years)',
    ],
    procedureSteps: [
      'Compare insurer quotes and choose a registered public or private insurer offering Arogya Sanjeevani.',
      'Disclose full medical history and chronic ailments accurately during application to prevent claim repudiation.',
      'Upon policy issuance, note your Third Party Administrator (TPA) and active network hospital list.',
      'For planned hospitalization, intimate TPA at least 48 to 72 hours in advance for cashless pre-authorization.',
      'For emergency hospitalization, notify insurer within 24 hours and submit claim documents within 15 days.',
    ],
    eligibilityCriteria: {
      minAge: 18,
      maxAge: 65,
      allowedCoverageTypes: ['individual', 'family'],
      isBplOrDeprivedOnly: false,
      incomeCeiling: 'No income ceiling (Retail policy)',
      applicableStates: [],
      mandatoryDocuments: ['Aadhaar Card', 'PAN Card', 'Health Declaration'],
      notes:
        'Primary proposer must be aged between 18 and 65 years. Dependent children covered from 3 months to 25 years. Medical underwriting check-up required if above 50 years.',
    },
  },

  // 3. Senior Citizen Mediclaim
  {
    policyId: 'senior-mediclaim',
    title: 'Senior Citizen Health Insurance Framework (Varistha / Senior Care)',
    shortName: 'Senior Citizen Care',
    category: 'health',
    schemeType: 'senior',
    providerName: 'National Insurance Company Limited (NICL) & Public Insurers',
    officialSource: {
      name: 'National Insurance Company Limited (NICL, Govt. of India Undertaking)',
      url: 'https://nationalinsurance.nic.co.in/',
      beneficiaryPortal: '',
      isVerified: true,
      lastVerified: 'November 2026',
    },
    description:
      'Specialized healthcare coverage framework designed specifically for senior citizens aged 60 to 80 years, addressing age-related complications, critical surgeries, and chronic ailments.',
    coverageAmount: '₹2,00,000 to ₹5,00,000',
    sumInsuredMin: 200000,
    sumInsuredMax: 500000,
    premium: '₹12,000 – ₹18,000 / year (Depends on exact age bracket and sum insured)',
    premiumFrequency: 'Annual Policy Cycle',
    estimatedMonthlyBudgeting: '₹1,000 – ₹1,500 / month estimated budgeting equivalent',
    subsidyShare: 'Enhanced income tax deduction up to ₹50,000 under Section 80D for senior citizens',
    targetBeneficiary: 'Senior citizens aged 60 to 80 years residing in India',
    waitingPeriod: '12 to 24 months for specified pre-existing cardiovascular & chronic ailments',
    cashlessNetwork: 'Public sector insurer network across government and private hospitals',
    roomRentCap: '1% of sum insured per day (Standard single room)',
    coPayment: '10% to 20% co-payment applied to balance claim amount',
    intimationWindow: 'Planned: 48 hours; Emergency: Within 24 hours of hospitalization',
    payoutMechanism: 'Cashless pre-authorization or direct reimbursement to bank account',
    keyFeatures: [
      'Higher entry age threshold tailored to provide financial safety for aging parents',
      'Critical illness coverage available for heart disease, stroke, renal failure, and oncology',
      'Dialysis, chemotherapy, and regular day-care sessions covered without 24-hr overnight stay',
      'Organ donor hospitalization expenses covered up to prescribed limits',
    ],
    exclusions: [
      'Pre-existing conditions during the initial 12–24 month moratorium period',
      'Cost of external spectacles, hearing aids, and dental treatments not caused by accident',
      'Non-medical hospital consumables (PPE kits, administrative records, admission charges)',
      'Claims arising from self-inflicted injuries or alternative therapies not recognized by AYUSH',
    ],
    requiredDocuments: [
      'Proof of Age (Birth Certificate, Aadhaar, Passport, or Pension Payment Order)',
      'Recent diagnostic health screening reports (Blood sugar, ECG, kidney panel, lipid profile)',
      'Cancelled cheque for direct electronic bank claim transfers',
    ],
    procedureSteps: [
      'Complete pre-insurance medical check-up at an empaneled diagnostic center if requested by insurer.',
      'Review the co-payment clause (10-20%) so you are aware of your personal out-of-pocket share.',
      'Keep your emergency policy cards and emergency TPA contact numbers in an accessible location at home.',
      'In the event of medical admission, notify the insurer claims desk immediately and submit pre-authorization.',
      'Submit original signed discharge summary, indoor case papers, and payment vouchers for reimbursement.',
    ],
    eligibilityCriteria: {
      minAge: 60,
      maxAge: 80,
      allowedCoverageTypes: ['individual', 'senior'],
      isBplOrDeprivedOnly: false,
      incomeCeiling: 'No income ceiling',
      applicableStates: [],
      mandatoryDocuments: ['Proof of Age', 'Diagnostic Screening Reports', 'Aadhaar Card'],
      notes:
        'Primary applicant must be at least 60 years old at entry (up to 80 years). Mandatory pre-policy medical screening required.',
    },
  },

  // 4. PMFBY (Agriculture)
  {
    policyId: 'pmfby',
    title: 'Pradhan Mantri Fasal Bima Yojana (PMFBY)',
    shortName: 'PMFBY',
    category: 'agriculture',
    schemeType: 'government',
    providerName: 'Ministry of Agriculture & Farmers Welfare, Govt. of India',
    officialSource: {
      name: 'Department of Agriculture & Farmers Welfare, Ministry of Agriculture, Govt. of India',
      url: 'https://pmfby.gov.in/',
      beneficiaryPortal: 'https://pmfby.gov.in/',
      isVerified: true,
      lastVerified: 'November 2026',
    },
    description:
      'National flagship comprehensive yield-based crop insurance scheme providing extensive risk protection against non-preventable natural calamities from pre-sowing to post-harvest stages for notified crops.',
    coverageAmount: 'Sum Insured per Hectare based on District Scale of Finance',
    sumInsuredMin: 25000,
    sumInsuredMax: 200000,
    premium: '2.0% (Kharif food crops) / 1.5% (Rabi food crops) / 5.0% (Commercial / Horticultural)',
    premiumFrequency: 'Seasonal Payment (Paid per crop season: Kharif, Rabi, or Summer)',
    estimatedMonthlyBudgeting: 'Seasonal subsidized farmer premium (Paid once per sowing cycle)',
    subsidyShare: 'Balance premium (often 80% to 90%) shared equally by Central and State Governments',
    targetBeneficiary: 'All cultivating farmers (Loanee and Non-Loanee, Sharecroppers, Tenant Farmers)',
    waitingPeriod: 'Coverage begins from pre-sowing period through post-harvest drying phase',
    cashlessNetwork: 'Not applicable (Parametric & Field Loss Assessment)',
    roomRentCap: 'Not applicable',
    coPayment: '0% (Standard indemnity based on threshold yield minus actual yield)',
    intimationWindow: 'Mandatory 72 hours for localized calamities (Hailstorm, Landslide, Inundation)',
    payoutMechanism: 'Direct Benefit Transfer (DBT) directly into Aadhaar-seeded bank account',
    keyFeatures: [
      'Lowest farmer premium contributions: Max 2.0% for Kharif, 1.5% for Rabi, 5% for commercial crops',
      'Covers Prevented Sowing / Planting risk when adverse rainfall prevents sowing',
      'Mid-season adversity protection providing immediate relief if widespread failure occurs',
      'Post-harvest loss coverage up to 14 days for harvested crops kept for drying in the field',
      'Individual field-level assessment for localized perils like hailstorm, landslide, and cloudburst',
    ],
    exclusions: [
      'War, civil strife, and nuclear hazards',
      'Losses caused by malicious damage or deliberate negligence by the farmer',
      'Damage caused by stray domestic cattle or wild animals (unless specifically state-notified)',
      'Harvested produce moved inside godowns or storage facilities (transit risk excluded)',
    ],
    requiredDocuments: [
      'Land Record Documents (RoR / Khasra / Khatauni / Jamabandi)',
      'Tenant Agreement or Sharecropper Certificate (for non-landowning farmers)',
      'Aadhaar Card and Aadhaar-seeded Active Bank Account Passbook copy',
      'Sowing Certificate or Self-Declaration of Sowing attested by local authority',
    ],
    procedureSteps: [
      'Check whether your specific crop and village/Panchayat are notified under PMFBY for the ongoing season.',
      'Enroll before the seasonal cut-off date (July 31 for Kharif; December 31 for Rabi) via bank, CSC, or pmfby.gov.in.',
      'Verify that the crop declared on your application matches your bank records and actual sown field area.',
      'In case of localized disaster (hail/inundation), intimate the loss within 72 hours via the Crop Insurance App or toll-free call.',
      'A joint survey committee conducts physical field verification within 7 to 10 days.',
      'Calculated indemnity is credited directly into your bank account through DBT.',
    ],
    eligibilityCriteria: {
      minAge: 18,
      maxAge: 100,
      allowedCoverageTypes: ['individual'],
      eligibleCrops: [
        'Paddy',
        'Rice',
        'Wheat',
        'Maize',
        'Jowar',
        'Bajra',
        'Ragi',
        'Cotton',
        'Sugarcane',
        'Soybean',
        'Groundnut',
        'Chilli',
        'Tur / Arhar',
        'Gram',
        'Mustard',
        'Onion',
        'Potato',
      ],
      eligibleSeasons: ['kharif', 'rabi', 'summer', 'annual'],
      applicableStates: [], // All participating Indian States
      farmerTypes: ['owner', 'tenant', 'sharecropper', 'all'],
      isBplOrDeprivedOnly: false,
      incomeCeiling: 'No income ceiling (Accessible to small, marginal, and large farmers)',
      mandatoryDocuments: ['Aadhaar Card', 'Land Record / Tenancy Certificate', 'Sowing Certificate'],
      notes:
        'Must cultivate notified crops in notified administrative units for the specific season. Enrollment must be completed before the seasonal cut-off date.',
    },
  },

  // 5. RWBCIS (Agriculture)
  {
    policyId: 'rwbcis',
    title: 'Restructured Weather-Based Crop Insurance Scheme (RWBCIS)',
    shortName: 'RWBCIS',
    category: 'agriculture',
    schemeType: 'government',
    providerName: 'Ministry of Agriculture & Farmers Welfare, Govt. of India',
    officialSource: {
      name: 'Department of Agriculture & Farmers Welfare, Ministry of Agriculture, Govt. of India',
      url: 'https://pmfby.gov.in/',
      beneficiaryPortal: 'https://pmfby.gov.in/',
      isVerified: true,
      lastVerified: 'November 2026',
    },
    description:
      'Parametric index insurance framework designed to mitigate financial hardship caused by adverse weather conditions such as deficit rainfall, temperature spikes, unseasonal humidity, and frost.',
    coverageAmount: 'Notified Scale of Finance linked to Reference Weather Station',
    sumInsuredMin: 30000,
    sumInsuredMax: 250000,
    premium: 'Max 2.0% (Food grains) / 5.0% (Commercial / Horticultural crops)',
    premiumFrequency: 'Seasonal Weather Period (Per crop sowing cycle)',
    estimatedMonthlyBudgeting: 'Seasonal subsidized farmer premium (Paid once per weather risk period)',
    subsidyShare: 'Balance premium subsidized equally by Central & State Governments',
    targetBeneficiary: 'Cultivating farmers in agro-climatic zones with Automatic Weather Stations (AWS)',
    waitingPeriod: 'Coverage active throughout the notified weather index observation window',
    cashlessNetwork: 'Not applicable (Parametric Weather Station Trigger)',
    roomRentCap: 'Not applicable',
    coPayment: '0% (Automatic payout based on meteorological station telemetry)',
    intimationWindow: 'Automated weather index trigger (No manual individual intimation required for index payouts)',
    payoutMechanism: 'Automated claim settlement based on weather station telemetry data directly to bank',
    keyFeatures: [
      'Completely transparent and objective trigger: Payout depends on meteorological station data, not subjective yield estimation',
      'Fast automated claim settlement without waiting for individual field crop cutting experiments (CCE)',
      'Pre-specified trigger thresholds (e.g. consecutive dry days, minimum temperature drop, excess continuous rainfall)',
      'Equally accessible to both loanee KCC account holders and non-loanee cultivating farmers',
    ],
    exclusions: [
      'Hailstorm or localized pest infestation (unless explicitly covered under state-notified add-on riders)',
      'Management failures like poor weeding, improper fertilizer use, or delayed transplanting',
      'Weather deviations occurring outside the notified reference risk period',
    ],
    requiredDocuments: [
      'Land Possession Certificate (LPC) or Revenue Village Land Record',
      'Aadhaar Card and Mobile Number linked to bank account',
      'Crop Sowing Certificate issued by local Revenue or Agriculture Authority',
    ],
    procedureSteps: [
      'Identify the Reference Weather Station (RWS) and Backup Weather Station mapped to your Gram Panchayat.',
      'Review the notified weather trigger term-sheet (e.g., rainfall millimeters, temperature thresholds) for your crop.',
      'Enroll and pay the subsidized farmer premium contribution through your local bank or the NCIP portal.',
      'Throughout the season, automatic weather stations record daily meteorological metrics.',
      'If the weather station records a parameter breach exceeding the strike threshold, claim payout is triggered automatically.',
    ],
    eligibilityCriteria: {
      minAge: 18,
      maxAge: 100,
      allowedCoverageTypes: ['individual'],
      eligibleCrops: [
        'Apple',
        'Mango',
        'Grapes',
        'Citrus',
        'Orange',
        'Pomegranate',
        'Banana',
        'Chilli',
        'Ginger',
        'Tomato',
        'Potato',
      ],
      eligibleSeasons: ['kharif', 'rabi'],
      applicableStates: [],
      farmerTypes: ['owner', 'tenant', 'all'],
      isBplOrDeprivedOnly: false,
      incomeCeiling: 'No income ceiling',
      mandatoryDocuments: ['Aadhaar Card', 'Land Record / LPC', 'Sowing Certificate'],
      notes:
        'Must cultivate crops within the geographic perimeter of a notified Reference Weather Station (RWS). Parameter thresholds are objective and automatic.',
    },
  },

  // 6. AIC Horticultural / Plantation
  {
    policyId: 'aic-plantation',
    title: 'Perennial Plantation & Horticultural Insurance (AIC of India)',
    shortName: 'Horticultural Risk Protection',
    category: 'agriculture',
    schemeType: 'standard',
    providerName: 'Agriculture Insurance Company of India Limited (AIC)',
    officialSource: {
      name: 'Agriculture Insurance Company of India Limited (AIC)',
      url: 'https://www.aicofindia.com/',
      beneficiaryPortal: '',
      isVerified: true,
      lastVerified: 'November 2026',
    },
    description:
      'Specialized insurance framework providing risk coverage for high-value perennial fruit orchards and horticultural crops against catastrophic weather perils, windstorm breakage, and premature drop.',
    coverageAmount: '₹80,000 to ₹2,00,000 per Acre (Tree count and age dependent)',
    sumInsuredMin: 80000,
    sumInsuredMax: 500000,
    premium: '5.0% Farmer Contribution (Quotation dependent based on tree density and orchard valuation)',
    premiumFrequency: 'Annual / Per Crop Cycle',
    estimatedMonthlyBudgeting: 'Annual or seasonal quotation (Official quote from AIC required)',
    subsidyShare: 'Eligible for State and Central Horticultural Mission subsidy frameworks where notified',
    targetBeneficiary: 'Commercial orchard growers, plantation farmers, and horticultural cultivators',
    waitingPeriod: 'Coverage active from sapling establishment / pre-flowering stage through harvest',
    cashlessNetwork: 'Not applicable',
    roomRentCap: 'Not applicable',
    coPayment: '0% (Standard deductible applied based on tree count audit)',
    intimationWindow: '72 hours for severe hailstorm, gale-force winds, and cyclone damage',
    payoutMechanism: 'Direct Bank Settlement following joint horticultural committee loss assessment',
    keyFeatures: [
      'Comprehensive tree/orchard stem and fruit damage protection against unseasonal hailstorms and severe gales',
      'Protection against premature flower shedding, excessive unseasonal precipitation, and pest attacks',
      'Tailored input cost coverage calibrated to tree age and orchard spacing standards',
      'Available for both bearing (fruit-yielding) and non-bearing orchard growth phases',
    ],
    exclusions: [
      'Post-harvest storage or transit loss after produce is transported outside farm gate',
      'Market price drops and economic fluctuations in agricultural wholesale mandis (market price risk excluded)',
      'Negligence to provide required micro-irrigation and pest management as recommended by agriculture universities',
    ],
    requiredDocuments: [
      'Orchard / Plantation Land Record showing registered survey number and tree density',
      'Farmer Identity Card (Aadhaar) & Bank Account Details',
      'Horticulture Department Inspection Certificate or Soil/Water Test Verification',
    ],
    procedureSteps: [
      'Verify that your orchard meets the minimum age and tree spacing norms stipulated in the scheme circular.',
      'Submit the proposal form with plantation maps and tree count certificate to AIC of India or affiliated bank.',
      'Keep records of periodic pesticide, pruning, and irrigation maintenance.',
      'In the event of unseasonal hailstorm or cyclonic damage, report within 72 hours with photo and video proof.',
      'Horticultural officers and insurance loss assessors inspect the orchard to verify branch breakage and fruit loss.',
    ],
    eligibilityCriteria: {
      minAge: 18,
      maxAge: 100,
      allowedCoverageTypes: ['individual'],
      eligibleCrops: [
        'Mango',
        'Banana',
        'Pomegranate',
        'Citrus',
        'Coconut',
        'Grapes',
        'Guava',
        'Cashew',
        'Rubber',
        'Cardamom',
      ],
      eligibleSeasons: ['annual', 'kharif', 'rabi'],
      applicableStates: [],
      farmerTypes: ['owner', 'tenant'],
      isBplOrDeprivedOnly: false,
      incomeCeiling: 'No income ceiling',
      mandatoryDocuments: ['Land Record', 'Orchard / Tree Density Certificate', 'Aadhaar Card'],
      notes:
        'Targeted at commercial perennial orchards. Trees must comply with recommended spacing and minimum age criteria.',
    },
  },
];

let isSeeded = false;
let isSeeding = false;

/**
 * Seed verified policies into MongoDB Atlas if collection is empty.
 * Safely executes only after MongoDB connection is confirmed ready (readyState === 1).
 * Guards against concurrent execution and repeated queries.
 */
export async function seedCatalogueIfNeeded() {
  if (isSeeded || isSeeding) {
    return;
  }

  // Ensure connection is fully ready before executing countDocuments query
  if (mongoose.connection.readyState !== 1) {
    return;
  }

  isSeeding = true;
  try {
    const count = await CataloguePolicy.countDocuments();
    if (count === 0) {
      console.log('🌱 Seeding verified catalogue policies into MongoDB Atlas...');
      await CataloguePolicy.insertMany(verifiedCataloguePolicies);
      console.log('✅ Catalogue seeded with 6 verified schemes (3 Health, 3 Agricultural).');
    }
    isSeeded = true;
  } catch (err) {
    console.error(`⚠️ [Catalogue Seeding Error]: ${err.message}`);
    // Allow subsequent retry if initial attempt fails
    isSeeded = false;
  } finally {
    isSeeding = false;
  }
}
