import mongoose from 'mongoose';

/**
 * CataloguePolicy Schema — Official Platform-Wide Policy Catalogue (Phase 5)
 * Completely separate from user's self-reported existingPolicies.
 */
const cataloguePolicySchema = new mongoose.Schema(
  {
    policyId: {
      type: String,
      required: [true, 'Policy ID is required'],
      unique: true,
      trim: true,
      lowercase: true,
    },
    title: {
      type: String,
      required: [true, 'Policy title is required'],
      trim: true,
    },
    shortName: {
      type: String,
      required: [true, 'Short name is required'],
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: ['health', 'agriculture'],
      index: true,
    },
    schemeType: {
      type: String,
      enum: ['government', 'standard', 'senior', 'commercial'],
      default: 'government',
    },
    providerName: {
      type: String,
      required: [true, 'Provider name is required'],
      trim: true,
    },
    officialSource: {
      name: { type: String, required: true },
      url: { type: String, required: true },
      beneficiaryPortal: { type: String, default: '' },
      isVerified: { type: Boolean, default: true },
      lastVerified: { type: String, default: 'November 2026' },
    },
    description: {
      type: String,
      required: true,
    },
    coverageAmount: {
      type: String,
      required: true,
    },
    sumInsuredMin: {
      type: Number,
      default: null,
    },
    sumInsuredMax: {
      type: Number,
      default: null,
    },
    premium: {
      type: String,
      required: true,
    },
    premiumFrequency: {
      type: String,
      required: true,
    },
    estimatedMonthlyBudgeting: {
      type: String,
      default: '',
    },
    subsidyShare: {
      type: String,
      default: '',
    },
    targetBeneficiary: {
      type: String,
      default: '',
    },
    waitingPeriod: {
      type: String,
      default: 'Not available / Not applicable',
    },
    cashlessNetwork: {
      type: String,
      default: 'Not available / Not applicable',
    },
    roomRentCap: {
      type: String,
      default: 'Not available / Not applicable',
    },
    coPayment: {
      type: String,
      default: 'Not available / Not applicable',
    },
    intimationWindow: {
      type: String,
      default: 'Not available / Not applicable',
    },
    payoutMechanism: {
      type: String,
      default: 'Not available / Not applicable',
    },
    keyFeatures: {
      type: [String],
      default: [],
    },
    exclusions: {
      type: [String],
      default: [],
    },
    requiredDocuments: {
      type: [String],
      default: [],
    },
    procedureSteps: {
      type: [String],
      default: [],
    },
    // Documented Eligibility Criteria for Preliminary Assessment
    eligibilityCriteria: {
      minAge: { type: Number, default: null },
      maxAge: { type: Number, default: null },
      allowedCoverageTypes: { type: [String], default: [] }, // ['individual', 'family', 'senior']
      eligibleCrops: { type: [String], default: [] },
      eligibleSeasons: { type: [String], default: [] },
      applicableStates: { type: [String], default: [] }, // Empty array means nationwide / all participating states
      farmerTypes: { type: [String], default: [] }, // ['owner', 'tenant', 'sharecropper', 'all']
      incomeCeiling: { type: String, default: '' },
      isBplOrDeprivedOnly: { type: Boolean, default: false },
      mandatoryDocuments: { type: [String], default: [] },
      notes: { type: String, default: '' },
    },
  },
  {
    timestamps: true,
  }
);

// Text index for search functionality
cataloguePolicySchema.index({
  title: 'text',
  shortName: 'text',
  providerName: 'text',
  description: 'text',
  'keyFeatures': 'text',
});

const CataloguePolicy = mongoose.model('CataloguePolicy', cataloguePolicySchema);

export default CataloguePolicy;
