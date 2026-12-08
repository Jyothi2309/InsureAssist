/**
 * InsureAssist — Verified Policy Repository
 * All information compiled from verified government portals and official public insurer prospectuses.
 */

export const healthPolicies = [
  {
    id: 'pmjay',
    title: 'Ayushman Bharat Pradhan Mantri Jan Arogya Yojana (AB PM-JAY)',
    shortName: 'AB PM-JAY',
    category: 'health',
    schemeType: 'government',
    officialSource: {
      name: 'National Health Authority (NHA), Government of India',
      url: 'https://pmjay.gov.in/',
      beneficiaryPortal: 'https://beneficiary.nha.gov.in/',
      isVerified: true,
      lastVerified: 'November 2026'
    },
    description: 'National public health assurance scheme providing comprehensive cashless secondary and tertiary hospitalization care for over 12 crore eligible poor and vulnerable families across India.',
    coverageAmount: '₹5,00,000 / family / year',
    premium: '₹0 (100% Funded by Central & State Govt)',
    premiumFrequency: 'Annual Public Scheme',
    targetBeneficiary: 'Deprived rural families & identified occupational urban workers (SECC database)',
    waitingPeriod: 'Zero waiting period for covered pre-existing diseases from Day 1',
    cashlessNetwork: 'Over 27,000 empaneled public and private hospitals across India',
    roomRentCap: 'Standard general ward (No separate room rent deduction for covered packages)',
    coPayment: '0% (Completely cashless for covered treatment packages)',
    keyFeatures: [
      'Cashless and paperless access to healthcare services at empaneled hospitals nationwide',
      'Covers up to 3 days of pre-hospitalization and 15 days post-hospitalization diagnostic and medicine expenses',
      'No restriction on family size, age, or gender of household members',
      'All pre-existing medical conditions covered from Day 1 for enrolled beneficiaries'
    ],
    exclusions: [
      'Outpatient Department (OPD) clinic consultations and routine pharmacy bills',
      'Cosmetic or plastic surgery procedures',
      'Fertility-related treatments and assisted reproductive technologies',
      'Individual organ transplant costs exceeding scheme package caps'
    ],
    requiredDocuments: [
      'Aadhaar Card or Government Photo Identity Card',
      'Ration Card / Family Identification Certificate',
      'Ayushman Card (generated via beneficiary.nha.gov.in or CSC Center)'
    ],
    procedureSteps: [
      'Check family eligibility online at beneficiary.nha.gov.in or at the nearest Common Service Centre (CSC).',
      'Generate your Ayushman Card by completing e-KYC using Aadhaar OTP or biometric scan.',
      'Visit any empaneled hospital and approach the dedicated "Ayushman Mitra" desk in the reception area.',
      'Present your Ayushman Card for biometric verification and initiate cashless hospital admission.',
      'At discharge, all approved treatment expenses are settled directly between the hospital and the State Health Agency.'
    ]
  },
  {
    id: 'arogya-sanjeevani',
    title: 'Arogya Sanjeevani Policy (IRDAI Standard Health Insurance)',
    shortName: 'Arogya Sanjeevani',
    category: 'health',
    schemeType: 'standard',
    officialSource: {
      name: 'The New India Assurance Co. Ltd. (Govt. of India Undertaking) & IRDAI',
      url: 'https://www.newindia.co.in/',
      isVerified: true,
      lastVerified: 'November 2026'
    },
    description: 'Standardized retail health insurance policy mandated by the Insurance Regulatory and Development Authority of India (IRDAI), offering identical coverage terms across all Indian general and health insurers.',
    coverageAmount: '₹50,000 to ₹10,00,000 (Multiples of ₹50,000)',
    premium: '₹4,500 – ₹8,500 / year (Age and sum insured dependent)',
    premiumFrequency: 'Annual (₹375 – ₹710/mo budgeting equivalent)',
    targetBeneficiary: 'Individuals aged 18 to 65 years and their dependent family members',
    waitingPeriod: '30-day initial block; 24-48 months for specified ailments and pre-existing conditions',
    cashlessNetwork: 'Nationwide network hospitals empaneled with registered insurers and TPAs',
    roomRentCap: 'Capped at 2% of sum insured (Max ₹5,000/day); ICU capped at 5% (Max ₹10,000/day)',
    coPayment: 'Mandatory 5% co-pay on each claim amount',
    keyFeatures: [
      'Universal standardized policy terms across all insurers with zero confusing clauses',
      'Covers AYUSH treatments (Ayurveda, Yoga, Unani, Siddha, Homeopathy) up to sum insured',
      'Cataract treatment covered up to 25% of sum insured or ₹40,000 per eye',
      'Includes emergency ambulance charges up to ₹2,000 per hospitalization'
    ],
    exclusions: [
      'Treatment for pre-existing diseases before completing 36–48 months of continuous coverage',
      'Domiciliary hospitalization (treatment at home) unless approved by treating physician',
      'Cosmetic treatments, dental treatments, and routine health checkups outside hospital admission',
      'Proportionate deductions applied if room rent exceeds the standard 2% daily limit'
    ],
    requiredDocuments: [
      'Completed Proposal Form & Signed Health Declaration',
      'KYC Proofs (Aadhaar Card, PAN Card, and Address Proof)',
      'Previous policy renewal certificate (if porting from another insurer)'
    ],
    procedureSteps: [
      'Compare insurer quotes and choose a registered public or private insurer offering Arogya Sanjeevani.',
      'Disclose full medical history and chronic ailments accurately during application to prevent claim repudiation.',
      'Upon policy issuance, note your Third Party Administrator (TPA) and active network hospital list.',
      'For planned hospitalization, intimate TPA at least 48 to 72 hours in advance for cashless pre-authorization.',
      'For emergency hospitalization, notify insurer within 24 hours and submit claim documents within 15 days.'
    ]
  },
  {
    id: 'senior-mediclaim',
    title: 'Senior Citizen Health Insurance Framework (Varistha / Senior Care)',
    shortName: 'Senior Citizen Care',
    category: 'health',
    schemeType: 'senior',
    officialSource: {
      name: 'National Insurance Company Limited (NICL, Govt. of India)',
      url: 'https://nationalinsurance.nic.co.in/',
      isVerified: true,
      lastVerified: 'November 2026'
    },
    description: 'Specialized healthcare coverage framework designed specifically for senior citizens aged 60 to 80 years, addressing age-related health complications, critical surgeries, and chronic ailments.',
    coverageAmount: '₹2,00,000 to ₹5,00,000',
    premium: '₹12,000 – ₹18,000 / year (Age & sum insured dependent)',
    premiumFrequency: 'Annual Policy Cycle',
    targetBeneficiary: 'Senior citizens aged 60 to 80 years residing in India',
    waitingPeriod: '12 to 24 months for specified pre-existing cardiovascular & chronic ailments',
    cashlessNetwork: 'Public sector insurer network across government and private hospitals',
    roomRentCap: '1% of sum insured per day (Standard single room)',
    coPayment: '10% to 20% co-payment applied to balance claim amount',
    keyFeatures: [
      'Higher entry age threshold tailored to provide financial safety for aging parents',
      'Critical illness riders available for heart disease, stroke, renal failure, and cancer',
      'Dialysis, chemotherapy, and regular oncology day-care sessions covered without 24-hr stay',
      'Organ donor hospitalization expenses covered up to prescribed policy limits'
    ],
    exclusions: [
      'Pre-existing conditions during the initial 12–24 month moratorium period',
      'Cost of external spectacles, hearing aids, and dental treatments not caused by accident',
      'Non-medical hospital consumables (PPE kits, administrative records, admission charges)',
      'Claims arising from self-inflicted injuries or alternative therapies not recognized by AYUSH'
    ],
    requiredDocuments: [
      'Proof of Age (Birth Certificate, Aadhaar, Passport, or Pension Payment Order)',
      'Recent diagnostic health screening reports (Blood sugar, ECG, kidney panel, lipid profile)',
      'Cancelled cheque for direct electronic bank claim transfers'
    ],
    procedureSteps: [
      'Complete pre-insurance medical check-up at an empaneled diagnostic center if requested by insurer.',
      'Review the co-payment clause (10-20%) so you are aware of your personal out-of-pocket share.',
      'Keep your emergency policy cards and emergency TPA contact numbers in an accessible location at home.',
      'In the event of medical admission, notify the insurer claims desk immediately and submit pre-authorization.',
      'Submit original signed discharge summary, indoor case papers, and payment vouchers for reimbursement.'
    ]
  }
];

export const agriculturePolicies = [
  {
    id: 'pmfby',
    title: 'Pradhan Mantri Fasal Bima Yojana (PMFBY)',
    shortName: 'PMFBY',
    category: 'agriculture',
    schemeType: 'government',
    officialSource: {
      name: 'Department of Agriculture & Farmers Welfare, Ministry of Agriculture, Govt. of India',
      url: 'https://pmfby.gov.in/',
      portalName: 'National Crop Insurance Portal (NCIP)',
      isVerified: true,
      lastVerified: 'November 2026'
    },
    description: 'National flagship comprehensive yield-based crop insurance scheme providing extensive risk protection against non-preventable natural calamities from pre-sowing to post-harvest stages for notified crops in notified areas.',
    coverageAmount: 'Sum Insured per Hectare based on District Scale of Finance',
    premium: '2.0% (Kharif) / 1.5% (Rabi) / 5.0% (Commercial)',
    premiumFrequency: 'Seasonal Payment (Paid per crop season: Kharif, Rabi, or Summer)',
    subsidyShare: 'Balance premium (often 80% to 90%) shared equally by Central and State Governments',
    intimationWindow: 'Mandatory 72 hours for localized calamities (Hailstorm, Landslide, Inundation)',
    targetBeneficiary: 'All cultivating farmers (Loanee and Non-Loanee, Sharecroppers, Tenant Farmers)',
    payoutMechanism: 'Direct Benefit Transfer (DBT) into Aadhaar-seeded bank account',
    keyFeatures: [
      'Lowest farmer premium contributions: Max 2.0% for Kharif food crops, 1.5% for Rabi food crops, 5% for commercial/horticultural',
      'Covers Prevented Sowing / Planting risk when farmers cannot sow due to adverse monsoon rainfall deficit',
      'Mid-season adversity protection providing immediate relief if widespread crop failure occurs',
      'Post-harvest loss coverage up to 14 days for harvested crops kept for drying in the field',
      'Individual field-level assessment for localized perils like hailstorm, landslide, and cloudburst'
    ],
    exclusions: [
      'War, civil strife, and nuclear hazards',
      'Losses caused by malicious damage or deliberate negligence by the farmer',
      'Damage caused by stray domestic cattle or wild animals (unless specifically state-notified)',
      'Harvested produce moved inside godowns, storages, or processing centers (transit risk excluded)'
    ],
    requiredDocuments: [
      'Land Record Documents (RoR / Khasra / Khatauni / Jamabandi)',
      'Tenant Agreement or Sharecropper Certificate (for non-landowning farmers)',
      'Aadhaar Card and Aadhaar-seeded Active Bank Account Passbook copy',
      'Sowing Certificate or Self-Declaration of Sowing attested by Patwari or Village Agriculture Officer'
    ],
    procedureSteps: [
      'Check whether your specific crop and village/Panchayat are notified under PMFBY for the ongoing season.',
      'Enroll before the seasonal cut-off date (July 31 for Kharif; December 31 for Rabi) via bank, CSC, or pmfby.gov.in.',
      'Verify that the crop declared on your application matches your bank records and actual sown field area.',
      'In case of localized disaster (hail/inundation), intimate the loss within 72 hours via the Crop Insurance App or toll-free call.',
      'A joint survey committee conducts physical field verification within 7 to 10 days.',
      'Calculated indemnity is credited directly into your bank account through DBT.'
    ]
  },
  {
    id: 'rwbcis',
    title: 'Restructured Weather-Based Crop Insurance Scheme (RWBCIS)',
    shortName: 'RWBCIS',
    category: 'agriculture',
    schemeType: 'government',
    officialSource: {
      name: 'Department of Agriculture & Farmers Welfare, Ministry of Agriculture, Govt. of India',
      url: 'https://pmfby.gov.in/',
      guidelineUrl: 'https://agricoop.nic.in/',
      isVerified: true,
      lastVerified: 'November 2026'
    },
    description: 'Parametric index insurance framework designed to mitigate financial hardship caused by adverse weather conditions such as deficit rainfall, excess rainfall, temperature spikes, unseasonal humidity, and frost.',
    coverageAmount: 'Notified Scale of Finance linked to Reference Weather Station',
    premium: 'Max 2.0% (Food grains) / 5.0% (Commercial / Horticultural crops)',
    premiumFrequency: 'Seasonal Weather Period (Per crop sowing cycle)',
    subsidyShare: 'Balance premium subsidized equally by Central & State Governments',
    intimationWindow: 'Automated weather index trigger (No manual individual intimation required for index payouts)',
    targetBeneficiary: 'Cultivating farmers in agro-climatic zones with Automatic Weather Stations (AWS)',
    payoutMechanism: 'Automated claim settlement based on weather station telemetry data',
    keyFeatures: [
      'Completely transparent and objective trigger: Payout depends on meteorological station data, not subjective yield estimation',
      'Fast automated claim settlement without waiting for individual field crop cutting experiments (CCE)',
      'Pre-specified trigger thresholds (e.g. consecutive dry days, minimum temperature drop, excess continuous rainfall)',
      'Equally accessible to both loanee KCC account holders and non-loanee cultivating farmers'
    ],
    exclusions: [
      'Hailstorm or localized pest infestation (unless explicitly covered under state-notified add-on riders)',
      'Management failures like poor weeding, improper fertilizer use, or delayed transplanting',
      'Weather deviations occurring outside the notified reference risk period'
    ],
    requiredDocuments: [
      'Land Possession Certificate (LPC) or Revenue Village Land Record',
      'Aadhaar Card and Mobile Number linked to bank account',
      'Crop Sowing Certificate issued by local Revenue or Agriculture Authority'
    ],
    procedureSteps: [
      'Identify the Reference Weather Station (RWS) and Backup Weather Station mapped to your Gram Panchayat.',
      'Review the notified weather trigger term-sheet (e.g., rainfall millimeters, temperature thresholds) for your crop.',
      'Enroll and pay the subsidized farmer premium contribution through your local bank or the NCIP portal.',
      'Throughout the season, automatic weather stations record daily meteorological metrics.',
      'If the weather station records a parameter breach exceeding the strike threshold, claim payout is triggered automatically.'
    ]
  },
  {
    id: 'aic-plantation',
    title: 'Perennial Plantation & Horticultural Insurance (AIC of India)',
    shortName: 'Horticultural Risk Protection',
    category: 'agriculture',
    schemeType: 'standard',
    officialSource: {
      name: 'Agriculture Insurance Company of India Limited (AIC)',
      url: 'https://www.aicofindia.com/',
      isVerified: true,
      lastVerified: 'November 2026'
    },
    description: 'Specialized insurance framework providing risk coverage for high-value perennial fruit orchards and horticultural crops (such as mango, banana, pomegranate, citrus, coconut, and grapes) against catastrophic weather perils.',
    coverageAmount: '₹80,000 to ₹2,00,000 per Acre (Tree count and age dependent)',
    premium: '5.0% Farmer Contribution',
    premiumFrequency: 'Annual / Per Crop Cycle',
    subsidyShare: 'Eligible for State and Central Horticultural Mission subsidy frameworks where notified',
    intimationWindow: '72 hours for severe hailstorm, gale-force winds, and cyclone damage',
    targetBeneficiary: 'Commercial orchard growers, plantation farmers, and horticultural cultivators',
    payoutMechanism: 'Direct Bank Settlement following joint horticultural committee loss assessment',
    keyFeatures: [
      'Comprehensive tree/orchard stem and fruit damage protection against unseasonal hailstorms and severe gales',
      'Protection against premature flower shedding, excessive unseasonal precipitation, and pest attacks',
      'Tailored input cost coverage calibrated to tree age and orchard spacing standards',
      'Available for both bearing (fruit-yielding) and non-bearing orchard growth phases'
    ],
    exclusions: [
      'Post-harvest storage or transit loss after produce is transported outside farm gate',
      'Market price drops and economic fluctuations in agricultural wholesale mandis (market price risk excluded)',
      'Negligence to provide required micro-irrigation and pest management as recommended by agriculture universities'
    ],
    requiredDocuments: [
      'Orchard / Plantation Land Record showing registered survey number and tree density',
      'Farmer Identity Card (Aadhaar) & Bank Account Details',
      'Horticulture Department Inspection Certificate or Soil/Water Test Verification'
    ],
    procedureSteps: [
      'Verify that your orchard meets the minimum age and tree spacing norms stipulated in the scheme circular.',
      'Submit the proposal form with plantation maps and tree count certificate to AIC of India or affiliated bank.',
      'Keep records of periodic pesticide, pruning, and irrigation maintenance.',
      'In the event of unseasonal hailstorm or cyclonic damage, report within 72 hours with photo and video proof.',
      'Horticultural officers and insurance loss assessors inspect the orchard to verify branch breakage and fruit loss.'
    ]
  }
];
