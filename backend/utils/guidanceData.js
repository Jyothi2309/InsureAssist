/**
 * InsureAssist - Phase 7 Guidance Data Repository
 * Verified enrollment, renewal, and claim preparation guidance for Health and Agricultural Insurance.
 * 
 * Strict Boundary:
 * - Informational and decision-support guidance only.
 * - Directs users to verified official portals, helplines, and procedures.
 * - No direct claim filing, payments, or automatic submission.
 */

export const STATUTORY_CLAIM_DISCLAIMER =
  'Disclaimer: InsureAssist is an objective insurance awareness, educational, and decision-support guidance platform. InsureAssist does not process, approve, adjust, or settle insurance claims, nor does it guarantee claim approval or payouts. Claim admissibility, survey findings, settlement amounts, and disbursals are solely determined by the respective insurance company, Third Party Administrator (TPA), or Government executing authority under applicable policy terms and statutory guidelines.';

export const STATUTORY_ENROLLMENT_DISCLAIMER =
  'Disclaimer: InsureAssist does not sell insurance policies, collect premiums, or execute direct enrollments. All enrollment steps must be completed through official government portals, empaneled insurance company websites, authorized Common Service Centres (CSCs), or registered intermediaries.';

/**
 * Detailed Enrollment Guidance for Catalogue Policies
 */
export const catalogueEnrollmentGuidance = {
  pmjay: {
    policyId: 'pmjay',
    title: 'Ayushman Bharat Pradhan Mantri Jan Arogya Yojana (AB PM-JAY)',
    category: 'health',
    providerName: 'National Health Authority (NHA), Govt. of India',
    applicationMethod: 'both',
    officialPortals: [
      {
        label: 'Official Beneficiary Portal',
        url: 'https://beneficiary.nha.gov.in/',
        description: 'Check family eligibility, generate Ayushman Card with Aadhaar e-KYC.',
        isPrimary: true,
      },
      {
        label: 'National Health Authority Portal',
        url: 'https://pmjay.gov.in/',
        description: 'Find empaneled hospitals, treatment package lists, and scheme guidelines.',
        isPrimary: false,
      },
    ],
    helplineNumbers: [
      { label: 'National Toll-Free Helpline', number: '14555', tollFree: true, timings: '24x7 toll-free' },
      { label: 'Alternative National Helpline', number: '1800-111-565', tollFree: true, timings: '24x7 toll-free' },
    ],
    prerequisites: [
      'Family must be listed in the Socio-Economic and Caste Census (SECC) 2011 database or State Beneficiary Registry.',
      'Aadhaar card must be available for e-KYC verification.',
      'Active mobile number linked to Aadhaar is recommended for instant OTP verification.',
    ],
    requiredDocumentsChecklist: [
      {
        id: 'pmjay_aadhaar',
        documentName: 'Aadhaar Card of all family members',
        description: 'Mandatory for individual biometric / OTP verification and Ayushman Card generation.',
        required: true,
      },
      {
        id: 'pmjay_ration_card',
        documentName: 'Ration Card / Family Identification Certificate',
        description: 'Required to verify family household composition and linking of members.',
        required: true,
      },
      {
        id: 'pmjay_mobile',
        documentName: 'Aadhaar-linked Mobile Number',
        description: 'To receive OTP during online e-KYC at portal or CSC.',
        required: true,
      },
      {
        id: 'pmjay_photo_id',
        documentName: 'Alternative Government Photo ID',
        description: 'Voter ID, driving license, or passport if Aadhaar requires biometric override at CSC.',
        required: false,
      },
    ],
    procedureSteps: [
      {
        stepNumber: 1,
        title: 'Check Family Eligibility Status',
        description:
          'Visit beneficiary.nha.gov.in or nearest CSC/empaneled hospital. Enter your mobile number and Aadhaar/Ration card number to verify if your household is included in the beneficiary registry.',
        timeEstimate: '5 - 10 minutes',
        channel: 'Online / CSC',
      },
      {
        stepNumber: 2,
        title: 'Complete Aadhaar e-KYC',
        description:
          'Once your name is matched in the registry, authenticate via Aadhaar OTP or biometric fingerprint scan at a CSC. Capture a live selfie photograph to complete the e-KYC record.',
        timeEstimate: '10 - 15 minutes',
        channel: 'Online / CSC',
      },
      {
        stepNumber: 3,
        title: 'Approval and Ayushman Card Download',
        description:
          'After quick administrative verification, download your digital Ayushman PVC Card or print it at the CSC. Each enrolled family member receives an individual Ayushman Card.',
        timeEstimate: 'Instant to 24 hours',
        channel: 'Online Portal',
      },
      {
        stepNumber: 4,
        title: 'Locate Nearest Empaneled Hospital',
        description:
          'Use pmjay.gov.in to find empaneled public district hospitals or private network hospitals offering secondary and tertiary specialty care near your location.',
        timeEstimate: '5 minutes',
        channel: 'Online / Toll-free 14555',
      },
      {
        stepNumber: 5,
        title: 'Approach Ayushman Mitra at Hospital',
        description:
          'At the hospital reception, approach the dedicated "Ayushman Mitra" desk. Present your Ayushman Card and Aadhaar for cashless admission and treatment sanction.',
        timeEstimate: 'Upon Hospitalization',
        channel: 'Empaneled Hospital Desk',
      },
    ],
    importantRules: [
      '100% cashless treatment up to ₹5,00,000 per family per year.',
      'No cap on family size, age, or gender.',
      'Zero waiting periods: pre-existing ailments are covered from Day 1.',
      'Outpatient (OPD) clinic visits and routine retail pharmacy are not covered.',
    ],
    postEnrollmentInstructions:
      'Once your Ayushman Card is generated and active, return to InsureAssist and record your policy in "My Policies" under your Profile to access quick hospital admission guides and treatment coverage checklists.',
  },

  'arogya-sanjeevani': {
    policyId: 'arogya-sanjeevani',
    title: 'Arogya Sanjeevani Policy (IRDAI Standard Health Insurance)',
    category: 'health',
    providerName: 'The New India Assurance Co. Ltd. & IRDAI General/Health Insurers',
    applicationMethod: 'both',
    officialPortals: [
      {
        label: 'The New India Assurance Portal',
        url: 'https://www.newindia.co.in/',
        description: 'Direct retail quote calculation, proposal form submission, and policy issuance.',
        isPrimary: true,
      },
      {
        label: 'IRDAI Consumer Information Portal',
        url: 'https://bimabharosa.irdai.gov.in/',
        description: 'IRDAI grievance redressal and standard scheme guidelines.',
        isPrimary: false,
      },
    ],
    helplineNumbers: [
      { label: 'New India Assurance Toll-Free', number: '1800-209-1415', tollFree: true, timings: '24x7' },
      { label: 'IRDAI Grievance Call Centre', number: '155255', tollFree: true, timings: '8 AM - 8 PM' },
    ],
    prerequisites: [
      'Proposer must be aged between 18 and 65 years.',
      'Dependent children covered from age 3 months to 25 years.',
      'Accurate medical history and disclosure of pre-existing conditions are legally required.',
    ],
    requiredDocumentsChecklist: [
      {
        id: 'as_proposal_form',
        documentName: 'Completed Proposal Form & Health Declaration',
        description: 'Signed application detailing applicant and family medical history.',
        required: true,
      },
      {
        id: 'as_aadhaar',
        documentName: 'Aadhaar Card / Government Photo ID',
        description: 'Identity proof for all insured members.',
        required: true,
      },
      {
        id: 'as_pan',
        documentName: 'PAN Card / Form 60',
        description: 'Mandatory KYC requirement for premium payments above statutory thresholds.',
        required: true,
      },
      {
        id: 'as_address_proof',
        documentName: 'Address Proof (Utility Bill / Passport / Voter ID)',
        description: 'Proof of residential address for policy dispatch and zone rating.',
        required: true,
      },
      {
        id: 'as_medical_reports',
        documentName: 'Medical Screening Reports (if age > 50 or medical history)',
        description: 'Basic blood panel, ECG, or physician certificate if requested by underwriter.',
        required: false,
      },
    ],
    procedureSteps: [
      {
        stepNumber: 1,
        title: 'Select Sum Insured and Coverage Type',
        description:
          'Choose coverage amount between ₹50,000 and ₹10,00,000 (in multiples of ₹50,000) and decide between Individual or Family Floater configuration.',
        timeEstimate: '10 minutes',
        channel: 'Online / Insurer Branch',
      },
      {
        stepNumber: 2,
        title: 'Fill Health Declaration Accurately',
        description:
          'Disclose all prior surgeries, ongoing medications, hypertension, or diabetes. Honest disclosure ensures valid claim settlement without dispute.',
        timeEstimate: '15 minutes',
        channel: 'Online / Paper Form',
      },
      {
        stepNumber: 3,
        title: 'Upload KYC Documents',
        description: 'Submit Aadhaar, PAN card, and residential address proof through the insurer website or portal.',
        timeEstimate: '5 - 10 minutes',
        channel: 'Insurer Portal',
      },
      {
        stepNumber: 4,
        title: 'Underwriting Review and Premium Payment',
        description:
          'Once underwriting approves the proposal (or medical checkup if required), pay the annual premium via official netbanking, UPI, or branch cheque.',
        timeEstimate: '1 - 3 business days',
        channel: 'Official Payment Gateway',
      },
      {
        stepNumber: 5,
        title: 'Receive Policy Schedule & TPA Card',
        description:
          'Download your official Policy Document containing Policy Number, Third Party Administrator (TPA) name, and Cashless E-Cards.',
        timeEstimate: 'Instant on payment',
        channel: 'Email / Insurer Portal',
      },
    ],
    importantRules: [
      'Mandatory 5% co-pay on every admissible claim.',
      'Room rent capped at 2% of sum insured (max ₹5,000/day); ICU capped at 5% (max ₹10,000/day).',
      '30-day initial waiting period; 24 to 48 months waiting period for specified pre-existing conditions.',
      '30-day grace period for annual renewals to preserve continuity and No Claim Bonus (NCB).',
    ],
    postEnrollmentInstructions:
      'After receiving your Policy Schedule, add your Policy Number, Sum Insured, and Renewal Date into InsureAssist under "My Policies" to activate automatic renewal notifications and cashless claim checklists.',
  },

  'senior-mediclaim': {
    policyId: 'senior-mediclaim',
    title: 'Senior Citizen Health Insurance Framework (Varistha / Senior Care)',
    category: 'health',
    providerName: 'National Insurance Company Limited (NICL) & Public Insurers',
    applicationMethod: 'both',
    officialPortals: [
      {
        label: 'National Insurance Company Portal',
        url: 'https://nationalinsurance.nic.co.in/',
        description: 'Senior citizen health plans, premium tables, and online proposal forms.',
        isPrimary: true,
      },
    ],
    helplineNumbers: [
      { label: 'National Insurance Toll-Free', number: '1800-345-0330', tollFree: true, timings: '24x7' },
    ],
    prerequisites: [
      'Primary applicant must be aged between 60 and 80 years.',
      'Mandatory pre-policy medical check-up (blood sugar, ECG, kidney function, lipid profile).',
      'Pre-existing cardiovascular and renal conditions must be declared in the medical report.',
    ],
    requiredDocumentsChecklist: [
      {
        id: 'sc_age_proof',
        documentName: 'Proof of Age (Birth Certificate / Pension Card / Aadhaar / Passport)',
        description: 'Mandatory proof confirming age 60 or above.',
        required: true,
      },
      {
        id: 'sc_aadhaar',
        documentName: 'Aadhaar Card and PAN Card',
        description: 'Statutory KYC identification.',
        required: true,
      },
      {
        id: 'sc_medical_reports',
        documentName: 'Diagnostic Health Screening Reports',
        description: 'ECG, Fasting Blood Sugar, HbA1c, Serum Creatinine, and Lipid Profile from empaneled lab.',
        required: true,
      },
      {
        id: 'sc_cheque',
        documentName: 'Cancelled Cheque',
        description: 'Showing account number and IFSC for electronic claim and refund credit.',
        required: true,
      },
    ],
    procedureSteps: [
      {
        stepNumber: 1,
        title: 'Choose Coverage and Review Co-Payment Terms',
        description:
          'Review sum insured options (₹2,00,000 to ₹5,00,000) and understand the 10% to 20% co-payment clause for senior care.',
        timeEstimate: '15 minutes',
        channel: 'Insurer Portal / Agent',
      },
      {
        stepNumber: 2,
        title: 'Undergo Pre-Policy Medical Health Check-up',
        description:
          'Visit an empaneled diagnostic laboratory for standard senior profile screening tests as instructed by the insurer.',
        timeEstimate: '1 - 2 days',
        channel: 'Empaneled Diagnostic Centre',
      },
      {
        stepNumber: 3,
        title: 'Submit Proposal Form with Medical Reports',
        description:
          'Submit the completed proposal form along with test results and signed health disclosures to the insurer underwriter.',
        timeEstimate: '1 day',
        channel: 'Online / Branch',
      },
      {
        stepNumber: 4,
        title: 'Underwriting Clearance & Premium Payment',
        description:
          'Upon underwriter acceptance (which may specify loading for chronic ailments), pay the annual premium securely.',
        timeEstimate: '2 - 4 business days',
        channel: 'Insurer Portal / Bank',
      },
      {
        stepNumber: 5,
        title: 'Receive Policy Certificate and Emergency Contact Card',
        description:
          'Download policy documents and store the 24x7 TPA emergency authorization numbers in your phone.',
        timeEstimate: 'Instant on confirmation',
        channel: 'Email / Post',
      },
    ],
    importantRules: [
      'Room rent capped at 1% of sum insured per day.',
      '10% to 20% co-payment applied to all admissible claims.',
      '12 to 24 months waiting period for specified chronic age-related conditions.',
      'Income tax deduction up to ₹50,000 under Section 80D for senior citizen premiums.',
    ],
    postEnrollmentInstructions:
      'Store your policy details in InsureAssist under "My Policies" so family members can quickly access hospital cashless guidelines and claim documents during an emergency.',
  },

  pmfby: {
    policyId: 'pmfby',
    title: 'Pradhan Mantri Fasal Bima Yojana (PMFBY)',
    category: 'agriculture',
    providerName: 'Ministry of Agriculture & Farmers Welfare, Govt. of India',
    applicationMethod: 'both',
    officialPortals: [
      {
        label: 'National Crop Insurance Portal (NCIP)',
        url: 'https://pmfby.gov.in/',
        description: 'Direct farmer registration, crop notification search, premium calculator, and application tracking.',
        isPrimary: true,
      },
    ],
    helplineNumbers: [
      { label: 'National Crop Insurance Helpline (Kisan Call Centre)', number: '14447', tollFree: true, timings: '24x7 toll-free' },
      { label: 'Kisan Call Centre (MoA&FW)', number: '1800-180-1551', tollFree: true, timings: '6 AM - 10 PM daily' },
    ],
    prerequisites: [
      'Must cultivate a state-notified crop in a notified village / Gram Panchayat for the ongoing season.',
      'Enrollment must occur strictly BEFORE the seasonal cut-off date (July 31 for Kharif; Dec 31 for Rabi).',
      'Farmer must have cultivable land ownership or valid tenancy/sharecropper agreement.',
    ],
    requiredDocumentsChecklist: [
      {
        id: 'pmfby_land_record',
        documentName: 'Land Revenue Record (RoR / Khasra / Khatauni / Jamabandi)',
        description: 'Document showing survey / plot number and ownership area in hectares/acres.',
        required: true,
      },
      {
        id: 'pmfby_sowing_cert',
        documentName: 'Crop Sowing Certificate / Self-Declaration of Sowing',
        description: 'Declaration specifying crop sown, area, and sowing date, attested by Patwari/Village Officer.',
        required: true,
      },
      {
        id: 'pmfby_aadhaar',
        documentName: 'Aadhaar Card',
        description: 'Mandatory identification linked to land and bank records.',
        required: true,
      },
      {
        id: 'pmfby_bank_passbook',
        documentName: 'Aadhaar-seeded Bank Passbook Copy',
        description: 'Showing Account Number, IFSC, and farmer name for Direct Benefit Transfer (DBT).',
        required: true,
      },
      {
        id: 'pmfby_tenant_doc',
        documentName: 'Tenancy Agreement / Sharecropper Affidavit',
        description: 'Mandatory only for tenant farmers cultivating leased or sharecropped land.',
        required: false,
      },
    ],
    procedureSteps: [
      {
        stepNumber: 1,
        title: 'Check Crop & Area Notification for Current Season',
        description:
          'Visit pmfby.gov.in or inquire at your local Agriculture Office / CSC to confirm that your specific crop and survey village are officially notified for insurance.',
        timeEstimate: '5 - 10 minutes',
        channel: 'NCIP Portal / Agriculture Office',
      },
      {
        stepNumber: 2,
        title: 'Prepare Land Record & Sowing Certificate',
        description:
          'Obtain latest digital RoR/Khasra and sowing certificate from your Revenue Patwari or Village Agriculture Assistant.',
        timeEstimate: '1 - 2 days',
        channel: 'Local Revenue / Agri Office',
      },
      {
        stepNumber: 3,
        title: 'Submit Application via Portal, Bank, or CSC',
        description:
          'Loanee farmers: Bank automatically covers the crop unless opt-out submitted 7 days prior. Non-loanee farmers: Apply on pmfby.gov.in or visit the nearest CSC before the cut-off date.',
        timeEstimate: '15 - 20 minutes',
        channel: 'pmfby.gov.in / CSC / Bank',
      },
      {
        stepNumber: 4,
        title: 'Pay Subsidized Farmer Premium Share',
        description:
          'Pay 2% for Kharif food crops, 1.5% for Rabi food crops, or 5% for commercial/horticultural crops. The government pays the remaining 80-90% subsidy.',
        timeEstimate: 'Instant at submission',
        channel: 'Online / CSC / Bank',
      },
      {
        stepNumber: 5,
        title: 'Obtain & Store NCIP Policy Acknowledgment',
        description:
          'Download the official application receipt containing the unique NCIP Application Number. This number is critical for claim intimation.',
        timeEstimate: 'Instant',
        channel: 'Receipt / SMS',
      },
    ],
    importantRules: [
      'Seasonal Cut-Off Dates: Strictly enforced. Kharif cut-off is July 31st; Rabi cut-off is December 31st.',
      'Mandatory 72-Hour Calamity Intimation: Localized disasters (hail, landslide, inundation) must be reported within 72 hours.',
      'Opt-Out for Loanee Farmers: Loanee KCC farmers who do not wish coverage must submit written opt-out to their bank at least 7 days before cut-off.',
      'Crop changes must be notified to bank/CSC at least 2 days before the cut-off date.',
    ],
    postEnrollmentInstructions:
      'Record your PMFBY Application Number, Notified Crop, and Sowing Season in InsureAssist under "My Policies" to unlock the 72-Hour Calamity Preparation Checklist and cut-off reminders.',
  },

  rwbcis: {
    policyId: 'rwbcis',
    title: 'Restructured Weather-Based Crop Insurance Scheme (RWBCIS)',
    category: 'agriculture',
    providerName: 'Ministry of Agriculture & Farmers Welfare, Govt. of India',
    applicationMethod: 'both',
    officialPortals: [
      {
        label: 'National Crop Insurance Portal (NCIP)',
        url: 'https://pmfby.gov.in/',
        description: 'Select RWBCIS schemes, reference weather stations, and crop termsheets.',
        isPrimary: true,
      },
    ],
    helplineNumbers: [
      { label: 'National Crop Insurance Helpline', number: '14447', tollFree: true, timings: '24x7 toll-free' },
    ],
    prerequisites: [
      'Must cultivate crops within the geographic perimeter of a notified Reference Weather Station (RWS).',
      'Crop and block must be specifically notified under RWBCIS by the State Government for the season.',
      'Must enroll before seasonal cut-off date.',
    ],
    requiredDocumentsChecklist: [
      {
        id: 'rwbcis_land_record',
        documentName: 'Land Possession Certificate (LPC) / Revenue Land Record',
        description: 'Confirming cultivable plot area inside the Reference Weather Station boundary.',
        required: true,
      },
      {
        id: 'rwbcis_sowing_cert',
        documentName: 'Crop Sowing Certificate',
        description: 'Certifying crop cultivated and active acreage.',
        required: true,
      },
      {
        id: 'rwbcis_aadhaar',
        documentName: 'Aadhaar Card',
        description: 'Mandatory identification linked to bank account.',
        required: true,
      },
      {
        id: 'rwbcis_bank_passbook',
        documentName: 'Bank Passbook Copy (DBT Enabled)',
        description: 'Account linked to Aadhaar for automated meteorological trigger payouts.',
        required: true,
      },
    ],
    procedureSteps: [
      {
        stepNumber: 1,
        title: 'Identify Reference Weather Station (RWS)',
        description:
          'Consult local Agriculture Officer or NCIP portal to verify which Automatic Weather Station (AWS) is mapped to your Gram Panchayat.',
        timeEstimate: '10 minutes',
        channel: 'NCIP Portal / Agri Office',
      },
      {
        stepNumber: 2,
        title: 'Review Weather Parameter Term-Sheet',
        description:
          'Review the notified weather parameters (e.g. rainfall deficit, minimum temperature strike, excessive unseasonal humidity) for your crop.',
        timeEstimate: '15 minutes',
        channel: 'State Notification Circular',
      },
      {
        stepNumber: 3,
        title: 'Submit Enrollment Application',
        description:
          'Submit application at nearest CSC, bank branch, or online via pmfby.gov.in before the seasonal cut-off deadline.',
        timeEstimate: '15 minutes',
        channel: 'CSC / Bank / Online',
      },
      {
        stepNumber: 4,
        title: 'Pay Farmer Premium Contribution',
        description:
          'Pay subsidized farmer share (max 2% for food crops, 5% for commercial/horticultural crops). Balance is subsidized by government.',
        timeEstimate: 'Instant',
        channel: 'Portal / Counter',
      },
      {
        stepNumber: 5,
        title: 'Save Application Certificate',
        description:
          'Keep your application receipt safely. If weather triggers breach the threshold during the season, settlement is automated.',
        timeEstimate: 'Instant',
        channel: 'Print / SMS',
      },
    ],
    importantRules: [
      'Completely objective and transparent trigger: Payouts depend strictly on automated weather telemetry.',
      'No individual field crop-cutting experiments or manual damage assessment required.',
      'Damage outside the notified weather station observation window is excluded.',
    ],
    postEnrollmentInstructions:
      'Record your RWBCIS policy in InsureAssist under "My Policies" to monitor the seasonal risk period and cut-off dates.',
  },

  'aic-plantation': {
    policyId: 'aic-plantation',
    title: 'Perennial Plantation & Horticultural Insurance (AIC of India)',
    category: 'agriculture',
    providerName: 'Agriculture Insurance Company of India Limited (AIC)',
    applicationMethod: 'both',
    officialPortals: [
      {
        label: 'Agriculture Insurance Company of India Official Portal',
        url: 'https://www.aicofindia.com/',
        description: 'Commercial horticultural schemes, orchard valuation guidelines, and proposal forms.',
        isPrimary: true,
      },
    ],
    helplineNumbers: [
      { label: 'AIC Toll-Free Helpline', number: '1800-11-6515', tollFree: true, timings: '9:30 AM - 6 PM (Mon-Fri)' },
    ],
    prerequisites: [
      'Orchard must meet minimum age and tree spacing specifications (e.g. bearing fruit trees).',
      'Land ownership or formal registered lease agreement for the plantation.',
      'Inspection verification by Horticulture Officer or AIC representative may be required.',
    ],
    requiredDocumentsChecklist: [
      {
        id: 'aic_land_doc',
        documentName: 'Orchard Land Record with Survey Number',
        description: 'Showing plot boundaries, registered area, and plantation history.',
        required: true,
      },
      {
        id: 'aic_tree_density',
        documentName: 'Tree Count and Age Certification',
        description: 'Attestation of total bearing trees, spacing, and age from local Horticulture Officer.',
        required: true,
      },
      {
        id: 'aic_aadhaar',
        documentName: 'Aadhaar Card and PAN Card',
        description: 'Farmer KYC documentation.',
        required: true,
      },
      {
        id: 'aic_bank_passbook',
        documentName: 'Bank Passbook Copy',
        description: 'Direct credit account details.',
        required: true,
      },
    ],
    procedureSteps: [
      {
        stepNumber: 1,
        title: 'Verify Orchard Age and Tree Norms',
        description:
          'Consult AIC circular to confirm that your fruit crop (mango, citrus, grapes, pomegranate, banana) qualifies for coverage.',
        timeEstimate: '15 minutes',
        channel: 'AIC Website / Branch',
      },
      {
        stepNumber: 2,
        title: 'Obtain Horticultural Tree Audit Certificate',
        description:
          'Request a verification visit from the District Horticulture Officer to certify tree density, health, and orchard layout.',
        timeEstimate: '2 - 4 days',
        channel: 'District Horticulture Dept',
      },
      {
        stepNumber: 3,
        title: 'Submit Proposal to AIC or Partner Bank',
        description:
          'Submit the detailed orchard proposal form with tree count certificate and plot maps to the AIC regional office or bank.',
        timeEstimate: '1 day',
        channel: 'AIC Office / Bank',
      },
      {
        stepNumber: 4,
        title: 'Pay Annual Horticultural Premium',
        description: 'Pay the assessed farmer premium based on the valuation per acre or tree.',
        timeEstimate: '1 - 2 business days',
        channel: 'AIC Portal / Bank DD',
      },
      {
        stepNumber: 5,
        title: 'Receive Cover Note and Orchard Policy Schedule',
        description:
          'Collect the official AIC policy schedule indicating the insured tree count, sum insured per acre, and risk period.',
        timeEstimate: '3 - 5 business days',
        channel: 'Post / Email',
      },
    ],
    importantRules: [
      'Severe weather perils like cyclone, gale winds, and hailstorm must be reported within 72 hours.',
      'Deductibles apply based on orchard tree mortality thresholds.',
      'Market price drops and economic fluctuations are strictly excluded from coverage.',
    ],
    postEnrollmentInstructions:
      'Add your AIC Orchard Policy to InsureAssist under "My Policies" to access quick cyclone and hailstorm loss preparation checklists.',
  },
};

/**
 * Fallback Generic Enrollment Guidance for any policy not in the standard catalogue
 */
export function getGenericEnrollmentGuidance(policy) {
  const isHealth = policy.category === 'health';
  return {
    policyId: policy.policyId || 'custom',
    title: policy.policyName || policy.title || 'Insurance Policy',
    category: policy.category || 'health',
    providerName: policy.insuranceCompany || policy.providerName || 'Registered Insurer',
    applicationMethod: 'both',
    officialPortals: [
      {
        label: isHealth ? 'IRDAI Consumer Portal' : 'National Crop Insurance Portal',
        url: isHealth ? 'https://bimabharosa.irdai.gov.in/' : 'https://pmfby.gov.in/',
        description: 'Official regulatory portal for verified insurance information and consumer guidance.',
        isPrimary: true,
      },
    ],
    helplineNumbers: [
      {
        label: isHealth ? 'IRDAI Grievance Helpline' : 'National Crop Insurance Helpline',
        number: isHealth ? '155255' : '14447',
        tollFree: true,
        timings: 'Working hours',
      },
    ],
    prerequisites: isHealth
      ? ['Applicant must satisfy insurer age limits and underwriting requirements.', 'Accurate medical history must be disclosed.']
      : ['Cultivate notified crop in notified administrative block.', 'Submit application before seasonal cut-off date.'],
    requiredDocumentsChecklist: isHealth
      ? [
          { id: 'gen_aadhaar', documentName: 'Aadhaar Card / Government Photo ID', description: 'Mandatory identification proof.', required: true },
          { id: 'gen_pan', documentName: 'PAN Card / Form 60', description: 'KYC requirement for financial transactions.', required: true },
          { id: 'gen_proposal', documentName: 'Completed Proposal Form', description: 'Accurate health history and disclosures.', required: true },
          { id: 'gen_address', documentName: 'Address Proof', description: 'Current residential address documentation.', required: true },
        ]
      : [
          { id: 'gen_land', documentName: 'Land Revenue Record (RoR / Khasra)', description: 'Plot ownership and survey number.', required: true },
          { id: 'gen_sowing', documentName: 'Crop Sowing Certificate', description: 'Attestation of crops sown and area.', required: true },
          { id: 'gen_aadhaar_agri', documentName: 'Aadhaar Card', description: 'Identity proof linked to bank account.', required: true },
          { id: 'gen_bank_agri', documentName: 'Bank Account Passbook Copy', description: 'Account details for DBT settlement.', required: true },
        ],
    procedureSteps: [
      {
        stepNumber: 1,
        title: 'Review Policy Terms & Benefit Schedule',
        description: 'Inspect coverage limits, deductibles, waiting periods, and exclusions before applying.',
        timeEstimate: '15 minutes',
        channel: 'Insurer Website',
      },
      {
        stepNumber: 2,
        title: 'Complete Application Form Accurately',
        description: 'Fill all requested identity and coverage details without omitting material facts.',
        timeEstimate: '20 minutes',
        channel: 'Portal / Branch',
      },
      {
        stepNumber: 3,
        title: 'Submit Required KYC & Supporting Documents',
        description: 'Provide certified copies of identity, address, and eligibility proofs.',
        timeEstimate: '10 minutes',
        channel: 'Online / Counter',
      },
      {
        stepNumber: 4,
        title: 'Pay Prescribed Premium',
        description: 'Pay via secure authorized channels and retain the payment acknowledgment receipt.',
        timeEstimate: 'Instant',
        channel: 'Official Gateway',
      },
      {
        stepNumber: 5,
        title: 'Download and Retain Policy Document',
        description: 'Verify all policy schedule details, coverage amounts, and renewal dates.',
        timeEstimate: '1 - 3 days',
        channel: 'Email / Portal',
      },
    ],
    importantRules: isHealth
      ? [
          'Pre-existing disease waiting periods apply according to policy terms.',
          'Always notify insurer within 24-48 hours in the event of hospitalization.',
        ]
      : [
          'Enrollment must be completed strictly before seasonal cut-off dates.',
          'Localized disasters must be reported within 72 hours.',
        ],
    postEnrollmentInstructions:
      'Once issued, add your policy details into InsureAssist under "My Policies" to access personalized renewal reminders and claim preparation guidance.',
  };
}

/**
 * Renewal Status Calculation & Policy-Specific Rules
 */
export function calculateRenewalStatus(renewalDate) {
  if (!renewalDate) {
    return {
      status: 'unavailable',
      daysRemaining: null,
      label: 'Renewal Date Not Set',
      urgency: 'neutral',
      description: 'Add a renewal date to this policy to receive calculated renewal guidance and grace period alerts.',
    };
  }

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const rDate = new Date(renewalDate);
  const targetDate = new Date(rDate.getFullYear(), rDate.getMonth(), rDate.getDate());

  const diffMs = targetDate.getTime() - today.getTime();
  const daysRemaining = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  if (daysRemaining > 30) {
    return {
      status: 'upcoming',
      daysRemaining,
      label: `Upcoming (${daysRemaining} days remaining)`,
      urgency: 'low',
      description: `Policy is active. Renewal will be due in ${daysRemaining} days on ${targetDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}.`,
    };
  } else if (daysRemaining >= 0 && daysRemaining <= 30) {
    return {
      status: 'approaching',
      daysRemaining,
      label: daysRemaining === 0 ? 'Due Today' : `Approaching (${daysRemaining} days left)`,
      urgency: 'medium',
      description:
        daysRemaining === 0
          ? 'Policy is due for renewal today! Pay your renewal premium promptly to prevent lapse.'
          : `Attention required: Only ${daysRemaining} days remaining before policy expiry. Initiate renewal to preserve continuity.`,
    };
  } else {
    const overdueDays = Math.abs(daysRemaining);
    return {
      status: 'due_or_passed',
      daysRemaining,
      overdueDays,
      label: `Renewal Due / Passed (${overdueDays} days ago)`,
      urgency: 'high',
      description: `Renewal date passed ${overdueDays} days ago. Verify if you are within the 30-day statutory grace period to preserve benefits.`,
    };
  }
}

/**
 * Returns comprehensive policy-specific renewal rules and checklists
 */
export function getRenewalRules(policy) {
  const isHealth = policy.category === 'health';
  const statusInfo = calculateRenewalStatus(policy.renewalDate);

  if (isHealth) {
    return {
      category: 'health',
      policyName: policy.policyName,
      insuranceCompany: policy.insuranceCompany,
      renewalStatus: statusInfo,
      gracePeriodNotice: {
        duration: '30 Calendar Days',
        authority: 'Insurance Regulatory and Development Authority of India (IRDAI)',
        ruleDescription:
          'Under IRDAI regulations, health insurance policies enjoy a 30-day grace period from the date of expiry. During this period, you can pay the renewal premium to maintain continuity of accrued benefits (such as waiting periods and No Claim Bonus). However, any hospitalization occurring during the grace period prior to premium payment is NOT covered.',
      },
      ncbRules: {
        title: 'Cumulative Bonus / No Claim Bonus (NCB) Continuity',
        explanation:
          'If no claims were filed during the preceding policy year, your policy is entitled to a Cumulative Bonus (typically 5% to 10% increase in sum insured, up to 50% maximum) without premium hike. Allowing the policy to lapse beyond the 30-day grace period causes complete forfeiture of all accumulated NCB.',
      },
      lapseConsequences: [
        'Complete forfeiture of accumulated No Claim Bonus (NCB).',
        'Reset of waiting periods: The mandatory 30-day initial waiting period and 24 to 48 months pre-existing condition waiting periods reset to Day 0.',
        'Requirement for fresh medical screening if renewal is delayed beyond 30 days, with the risk of premium loading or policy rejection.',
      ],
      renewalChecklist: [
        {
          id: 'ren_h_notice',
          item: 'Obtain Official Renewal Premium Notice / Quote',
          description: 'Check renewal notice from insurer for premium revisions, tax adjustments, or age bracket changes.',
        },
        {
          id: 'ren_h_changes',
          item: 'Review Coverage & Family Member Details',
          description: 'Assess if sum insured needs enhancement or if child age limits require policy migration.',
        },
        {
          id: 'ren_h_disclosure',
          item: 'Declare New Medical Diagnoses (if required)',
          description: 'Ensure accurate disclosure of any major health events diagnosed during the past policy year.',
        },
        {
          id: 'ren_h_payment',
          item: 'Execute Digital Renewal via Insurer Web Portal',
          description: 'Pay via netbanking/UPI directly on official insurer site to receive instant renewal endorsement.',
        },
        {
          id: 'ren_h_receipt',
          item: 'Save New Policy Schedule & Tax Certificate',
          description: 'Download the renewed schedule and 80D tax exemption certificate for filing returns.',
        },
      ],
      renewalChannels: [
        'Official Insurer Website (Instant digital renewal with e-receipt)',
        'Registered Insurer Mobile App',
        'Authorized Insurer Branch Office / Cash Counter',
        'Empaneled Insurance Agent / Point of Sales Person (POSP)',
      ],
    };
  } else {
    // Agricultural Insurance Renewal Rules
    const season = (policy.season || 'Kharif / Rabi').toUpperCase();
    return {
      category: 'agriculture',
      policyName: policy.policyName,
      insuranceCompany: policy.insuranceCompany,
      cropName: policy.cropName || 'Notified Crop',
      season: policy.season || 'Seasonal',
      renewalStatus: statusInfo,
      seasonalDeadlines: {
        kharifCutOff: 'July 31st (Standard Kharif sowing cut-off, subject to State Government notification)',
        rabiCutOff: 'December 31st (Standard Rabi sowing cut-off, subject to State Government notification)',
        guidance:
          'Agricultural insurance under PMFBY and RWBCIS operates on strict seasonal cut-off dates. Missing the cut-off date means the crop cannot be insured for that entire season.',
      },
      loaneeVsNonLoaneeRules: {
        loaneeFarmers:
          'Loanee farmers with active Kisan Credit Card (KCC) loans are automatically enrolled by their bank for notified crops. If a farmer does not want insurance, a written Opt-Out declaration must be submitted to the bank branch at least 7 days before the seasonal cut-off date.',
        nonLoaneeFarmers:
          'Non-loanee farmers must voluntarily renew and enroll for each crop season by visiting the nearest Common Service Centre (CSC), bank, or directly via the National Crop Insurance Portal (pmfby.gov.in) before the cut-off date.',
      },
      cropChangeRule:
        'If a farmer changes the crop sown compared to what was initially declared in bank records, an updated Sowing Certificate and Crop Change Declaration must be submitted to the bank/CSC at least 2 days prior to the cut-off date to ensure valid coverage.',
      renewalChecklist: [
        {
          id: 'ren_a_cutoff',
          item: 'Verify State Seasonal Cut-Off Notification Date',
          description: 'Confirm the exact deadline published by your State Agriculture Department for the current season.',
        },
        {
          id: 'ren_a_sowing',
          item: 'Obtain Updated Crop Sowing Certificate',
          description: 'Get sowing certificate from Village Patwari / Agriculture Assistant for the active acreage.',
        },
        {
          id: 'ren_a_land',
          item: 'Check Land Record (RoR / Khasra) Validity',
          description: 'Ensure survey plot numbers match your active cultivation and land registry records.',
        },
        {
          id: 'ren_a_kcc',
          item: 'Verify KCC Bank Debit or Pay at CSC',
          description: 'Loanee: Check bank statement for premium debit. Non-loanee: Pay subsidized farmer share at CSC.',
        },
        {
          id: 'ren_a_receipt',
          item: 'Obtain Official NCIP Seasonal Acknowledgment Receipt',
          description: 'Ensure you have the valid NCIP application receipt showing crop name, area, and premium paid.',
        },
      ],
      renewalChannels: [
        'National Crop Insurance Portal (pmfby.gov.in)',
        'Nearest Village Common Service Centre (CSC / VLE)',
        'Affiliated Commercial, Regional Rural (RRB), or Cooperative Bank Branch',
        'District Agriculture Office / Block Development Office',
      ],
    };
  }
}

/**
 * Claim Preparation Guidance & Checklists
 */
export function getClaimPreparationGuidance(policy) {
  const isHealth = policy.category === 'health';

  if (isHealth) {
    return {
      category: 'health',
      policyName: policy.policyName,
      insuranceCompany: policy.insuranceCompany,
      disclaimer: STATUTORY_CLAIM_DISCLAIMER,
      pathways: [
        {
          pathwayId: 'cashless',
          title: 'Pathway 1: Cashless Hospitalization (Recommended)',
          subtitle: 'Available at empaneled Network Hospitals',
          applicableWhere: 'Network hospital with an active insurer / TPA tie-up desk.',
          notificationWindow: {
            planned: 'At least 48 to 72 hours prior to hospital admission.',
            emergency: 'Within 24 hours of hospital admission.',
          },
          procedureSteps: [
            {
              step: 1,
              title: 'Locate Network Hospital & Approach TPA Helpdesk',
              description:
                'Check insurer network hospital directory. Upon reaching the hospital, visit the Insurance / TPA Helpdesk located in the admission lobby.',
            },
            {
              step: 2,
              title: 'Submit Identity Proof & Health Card',
              description:
                'Present your digital Health E-Card (or policy copy) and the patient’s Government Photo ID (Aadhaar / Voter ID / PAN).',
            },
            {
              step: 3,
              title: 'Hospital Submits Pre-Authorization Request',
              description:
                'The hospital doctor completes medical details in Pre-Auth Form (Part B) and the TPA desk submits it electronically to the insurer.',
            },
            {
              step: 4,
              title: 'Insurer Issues Initial Authorization Letter',
              description:
                'The insurer/TPA reviews medical necessity and sends initial sanction approval (usually within 2-6 hours). Treatment proceeds cashless.',
            },
            {
              step: 5,
              title: 'Final Settlement at Discharge',
              description:
                'At discharge, the hospital sends the final bill and discharge summary. Insurer issues final cashless approval. The patient only pays non-medical consumables, room rent excess (if any), and policy co-payment.',
            },
          ],
          checklist: [
            { id: 'c_card', item: 'Insurer Health Card / Policy Schedule Copy', required: true, desc: 'Identifies TPA membership ID and policy number.' },
            { id: 'c_id', item: 'Patient Government Photo ID (Aadhaar / Voter ID)', required: true, desc: 'Mandatory identity verification at admission desk.' },
            { id: 'c_preauth', item: 'Pre-Authorization Request Form (Filled & Signed)', required: true, desc: 'Hospital TPA desk facilitates completion.' },
            { id: 'c_doctor_note', item: 'Treating Doctor Consultation & Admission Advice', required: true, desc: 'Doctor prescription indicating diagnosis and recommendation for admission.' },
            { id: 'c_diagnostic_pre', item: 'Initial Diagnostic Test Reports Supporting Diagnosis', required: true, desc: 'Lab investigations, X-rays, or scans that justified hospital admission.' },
          ],
        },
        {
          pathwayId: 'reimbursement',
          title: 'Pathway 2: Reimbursement Claim',
          subtitle: 'For Non-Network Hospitals or where Cashless was not availed',
          applicableWhere: 'Any registered hospital with minimum bed count satisfying IRDAI definition.',
          notificationWindow: {
            planned: 'Intimate insurer before admission or within 24 hours of admission.',
            emergency: 'Notify insurer claims helpline within 24 to 48 hours of emergency hospitalization.',
            dossierSubmission: 'Submit complete original claim documents within 15 to 30 days from discharge date.',
          },
          procedureSteps: [
            {
              step: 1,
              title: 'Notify Insurer Immediately upon Admission',
              description:
                'Call the insurer/TPA toll-free helpline or email them with policy number, hospital name, diagnosis, and patient name. Note down the Claim Intimation Number.',
            },
            {
              step: 2,
              title: 'Pay Bills & Collect Original Records at Discharge',
              description:
                'Settle hospital bills directly. Before leaving, collect original Discharge Summary, itemized Final Bill with detailed bill breakup, and stamped payment receipts.',
            },
            {
              step: 3,
              title: 'Complete Insurer Reimbursement Claim Form',
              description:
                'Download the claim form. Fill Part A (Insured details and banking info). Have Part B completed and stamped by the hospital administrator and treating doctor.',
            },
            {
              step: 4,
              title: 'Organize Diagnostic Reports & Pharmacy Vouchers',
              description:
                'Match every medicine bill with a doctor’s prescription. Arrange original investigation reports with radiology films (X-rays, MRI/CT scans).',
            },
            {
              step: 5,
              title: 'Submit Dossier & Track Settlement',
              description:
                'Courier or submit original documents at the nearest TPA/insurer branch. Always retain a photocopied/scanned set for your records. Payout is processed to your bank account via NEFT.',
            },
          ],
          checklist: [
            { id: 'r_form', item: 'Duly Filled & Signed Claim Form (Part A & Part B)', required: true, desc: 'Part A by policyholder, Part B with hospital seal and doctor signature.' },
            { id: 'r_discharge', item: 'Original Discharge Summary / Card', required: true, desc: 'Must detail admission date, discharge date, clinical history, and treatment given.' },
            { id: 'r_final_bill', item: 'Original Detailed Final Hospital Bill', required: true, desc: 'Must include itemized breakdown of room rent, nursing, ICU, and surgery charges.' },
            { id: 'r_receipts', item: 'Original Payment Receipts with Revenue Stamp', required: true, desc: 'Showing receipt number, payment mode, and hospital cash counter stamp.' },
            { id: 'r_prescriptions', item: 'Doctor Prescriptions for Medicines and Investigations', required: true, desc: 'Every pharmacy voucher must correspond to an attending doctor prescription.' },
            { id: 'r_diag_reports', item: 'Diagnostic Test Reports and Films', required: true, desc: 'Blood panels, ECG, and films/reports for any ultrasound, CT, or MRI performed.' },
            { id: 'r_indoor_papers', item: 'Indoor Case Papers (ICP) & OT Notes', required: false, desc: 'Required especially for surgical procedures or ICU admissions exceeding 3 days.' },
            { id: 'r_cancelled_cheque', item: 'Cancelled Cheque of Policyholder (Printed Name)', required: true, desc: 'Mandatory for direct NEFT electronic claim settlement into bank account.' },
            { id: 'r_kyc', item: 'KYC Documents (Aadhaar & PAN Card)', required: true, desc: 'Mandatory statutory verification documents.' },
          ],
        },
      ],
      importantTips: [
        'Always obtain an Intimation Number from the insurer claims desk upon hospital admission.',
        'Never submit claim documents without keeping a clear photocopy or digital scan of every page.',
        'Non-medical items (administrative charges, thermometer, sanitizers, gloves, registration fee) are standard exclusions deducted from reimbursement.',
      ],
    };
  } else {
    // Agricultural Insurance Claim Preparation Guidance
    return {
      category: 'agriculture',
      policyName: policy.policyName,
      insuranceCompany: policy.insuranceCompany,
      cropName: policy.cropName || 'Notified Crop',
      disclaimer: STATUTORY_CLAIM_DISCLAIMER,
      pathways: [
        {
          pathwayId: 'localized_calamity',
          title: 'Pathway 1: Localized Calamities & Post-Harvest Losses (Action Required)',
          subtitle: 'Hailstorm, Landslide, Inundation, Cloudburst, Post-Harvest Drying Damage',
          applicableWhere: 'Individual farm plots affected by isolated natural perils.',
          notificationWindow: {
            criticalRule: 'STRICT MANDATORY 72 HOURS from occurrence of calamity.',
            warning:
              'Intimations submitted after 72 hours are statutorily liable for rejection under PMFBY guidelines. Do not delay reporting!',
          },
          procedureSteps: [
            {
              step: 1,
              title: 'Report Calamity Within 72 Hours via Crop Insurance App or 14447',
              description:
                'Use the official Crop Insurance App (NCIP) on your smartphone, or call the National Crop Insurance Toll-Free Helpline 14447. Alternatively, submit written notice to your Bank branch or Agriculture Officer.',
            },
            {
              step: 2,
              title: 'Record Calamity Details & Obtain Docket / Ticket Number',
              description:
                'Provide NCIP Application Number, surveyed plot number, crop name, date and hour of calamity, and estimated loss percentage. Note down the Docket/Complaint Number.',
            },
            {
              step: 3,
              title: 'Capture Geotagged Photographs of Damaged Crop',
              description:
                'Take timestamped, geotagged photographs of the affected field showing waterlogging, hail accumulation, or crop lodge before clearing the debris.',
            },
            {
              step: 4,
              title: 'Joint Field Survey Inspection',
              description:
                'A Joint Survey Committee comprising the State Agriculture Official and Insurance Company Loss Assessor will visit your field within 10 to 15 days to physically measure damage.',
            },
            {
              step: 5,
              title: 'Loss Assessment Sign-off & Direct DBT Transfer',
              description:
                'Review and sign the Joint Survey Report. The assessed claim amount is credited directly to your Aadhaar-seeded bank account through Direct Benefit Transfer (DBT).',
            },
          ],
          checklist: [
            { id: 'ag_app_receipt', item: 'NCIP Crop Insurance Application Receipt / Policy Number', required: true, desc: 'Showing unique application ID, insured area, and crop name.' },
            { id: 'ag_land_ror', item: 'Land Revenue Record (Khasra / Khatauni / RoR)', required: true, desc: 'Specifying exact survey plot number of the damaged field.' },
            { id: 'ag_sowing', item: 'Crop Sowing Certificate / Self-Declaration', required: true, desc: 'Attestation of crop variety and sowing date.' },
            { id: 'ag_photos', item: 'Geotagged & Timestamped Damage Photographs', required: true, desc: 'Photographic evidence captured via smartphone showing extent of field damage.' },
            { id: 'ag_aadhaar', item: 'Aadhaar Card Copy', required: true, desc: 'Identification proof matching the insured beneficiary profile.' },
            { id: 'ag_bank_passbook', item: 'Active Aadhaar-seeded Bank Passbook Copy', required: true, desc: 'Showing bank account number and IFSC for electronic DBT settlement.' },
            { id: 'ag_docket_num', item: '72-Hour Calamity Intimation Docket / Ticket Number', required: true, desc: 'Proof of intimation within the 72-hour statutory deadline.' },
          ],
        },
        {
          pathwayId: 'yield_loss',
          title: 'Pathway 2: Widespread Seasonal Yield Loss (Automatic Assessment)',
          subtitle: 'Drought, Dry Spells, Flood, Widespread Pest Epidemic',
          applicableWhere: 'Broad-area yield shortfalls assessed at Village / Panchayat level.',
          notificationWindow: {
            criticalRule: 'Automated Community Assessment — No Individual Notice Required.',
            warning:
              'Widespread yield loss is determined objectively through Crop Cutting Experiments (CCE) conducted by the State Agriculture Department.',
          },
          procedureSteps: [
            {
              step: 1,
              title: 'Crop Cutting Experiments (CCE) Conducted by Government',
              description:
                'State Agriculture Department officials conduct randomized scientific crop cutting experiments in notified insurance units at the end of the harvest season.',
            },
            {
              step: 2,
              title: 'Threshold Yield vs Actual Yield Comparison',
              description:
                'If the actual average yield of the insurance unit falls below the guaranteed Threshold Yield, a shortfall percentage is calculated for the entire notified unit.',
            },
            {
              step: 3,
              title: 'Automated Calculation for All Enrolled Farmers',
              description:
                'Every farmer in that insurance unit who enrolled for that crop receives proportional claim compensation calculated on their insured sum.',
            },
            {
              step: 4,
              title: 'Direct Benefit Transfer (DBT) to Bank Account',
              description:
                'State and Central government releases claim subsidy, and insurer credits the calculated indemnity directly to your bank account via DBT.',
            },
          ],
          checklist: [
            { id: 'ag_y_receipt', item: 'NCIP Seasonal Application Receipt', required: true, desc: 'Proof of valid enrollment for the crop season.' },
            { id: 'ag_y_bank', item: 'Active Bank Account Linked to Aadhaar', required: true, desc: 'Ensure bank account is active and DBT enabled to prevent transfer failures.' },
            { id: 'ag_y_mobile', item: 'Mobile Number Registered on NCIP Portal', required: true, desc: 'To receive SMS updates regarding CCE outcomes and DBT credit alerts.' },
          ],
        },
      ],
      importantTips: [
        'The 72-Hour Rule is non-negotiable for localized events like hailstorm and flash flooding.',
        'Download the official Crop Insurance App (NCIP) on your phone prior to the season so you can report calamity instantly even without visiting an office.',
        'Ensure your Aadhaar is linked to your bank account for Direct Benefit Transfer (DBT).',
      ],
    };
  }
}
