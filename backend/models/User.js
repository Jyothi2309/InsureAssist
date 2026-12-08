import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

/**
 * Subdocument schema for user-held existing insurance policies (self-reported)
 */
const policySchema = new mongoose.Schema(
  {
    category: {
      type: String,
      required: [true, 'Policy category is required'],
      enum: {
        values: ['health', 'agriculture'],
        message: 'Category must be either health or agriculture',
      },
    },
    insuranceCompany: {
      type: String,
      required: [true, 'Insurance company name is required'],
      trim: true,
      maxlength: [100, 'Company name cannot exceed 100 characters'],
    },
    policyName: {
      type: String,
      required: [true, 'Policy name is required'],
      trim: true,
      maxlength: [120, 'Policy name cannot exceed 120 characters'],
    },
    policyNumber: {
      type: String,
      trim: true,
      default: '',
    },
    sumInsured: {
      type: Number,
      min: [0, 'Sum insured cannot be negative'],
      default: null,
    },
    startDate: {
      type: Date,
      default: null,
    },
    renewalDate: {
      type: Date,
      default: null,
    },
    // Health Insurance Specific fields
    coverageType: {
      type: String,
      enum: ['individual', 'family', 'senior', null, ''],
      default: null,
    },
    coveredMembersCount: {
      type: Number,
      min: [1, 'Covered members must be at least 1'],
      default: null,
    },
    // Agricultural Insurance Specific fields
    cropName: {
      type: String,
      trim: true,
      default: '',
    },
    state: {
      type: String,
      trim: true,
      default: '',
    },
    district: {
      type: String,
      trim: true,
      default: '',
    },
    season: {
      type: String,
      enum: ['kharif', 'rabi', 'zaid', 'annual', 'other', '', null],
      default: '',
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [500, 'Notes cannot exceed 500 characters'],
      default: '',
    },
    // Phase 7: Renewal guidance tracking
    renewalGuidance: {
      reviewed: { type: Boolean, default: false },
      lastReviewedAt: { type: Date, default: null },
      notes: { type: String, default: '', maxlength: [500, 'Notes cannot exceed 500 characters'] },
    },
    // Phase 7: Claim preparation tracking
    claimPreparation: {
      status: {
        type: String,
        enum: ['not_started', 'guidance_reviewed', 'checklist_reviewed', 'preparation_in_progress', 'ready_to_approach_insurer'],
        default: 'not_started',
      },
      claimType: {
        type: String,
        enum: ['cashless', 'reimbursement', 'localized_calamity', 'yield_loss', 'general', '', null],
        default: '',
      },
      completedChecklist: { type: [String], default: [] },
      incidentDate: { type: Date, default: null },
      notes: { type: String, default: '', maxlength: [500, 'Notes cannot exceed 500 characters'] },
      lastUpdated: { type: Date, default: Date.now },
    },
  },
  {
    timestamps: true,
  }
);

/**
 * Subdocument schema for user-selected policies of interest (Phase 6)
 * Represents intent/interest to explore, strictly distinct from existingPolicies or enrolled policies.
 */
const selectedPolicySchema = new mongoose.Schema(
  {
    policyId: {
      type: String,
      required: [true, 'Policy ID is required'],
      trim: true,
      lowercase: true,
    },
    cataloguePolicy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CataloguePolicy',
      default: null,
    },
    selectedAt: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: ['selected', 'exploring'],
      default: 'selected',
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [300, 'Notes cannot exceed 300 characters'],
      default: '',
    },
    // Phase 7: Enrollment guidance progress tracking
    enrollmentProgress: {
      status: {
        type: String,
        enum: ['not_started', 'guidance_viewed', 'requirements_reviewed', 'documents_reviewed', 'ready_to_enroll'],
        default: 'not_started',
      },
      completedSteps: {
        type: [String],
        default: [],
      },
      completedDocuments: {
        type: [String],
        default: [],
      },
      lastUpdated: {
        type: Date,
        default: Date.now,
      },
    },
  },
  {
    timestamps: true,
  }
);

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: [2, 'Full name must be at least 2 characters'],
      maxlength: [100, 'Full name cannot exceed 100 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email address is required'],
      unique: true,
      trim: true,
      lowercase: true,
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,})+$/,
        'Please provide a valid email address',
      ],
    },
    mobileNumber: {
      type: String,
      required: [true, 'Mobile number is required'],
      trim: true,
      match: [
        /^[6-9]\d{9}$/,
        'Please provide a valid 10-digit Indian mobile number',
      ],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters long'],
      select: false, // Ensures password hash is excluded from query results by default
    },
    categoryInterest: {
      type: String,
      enum: ['both', 'health', 'agriculture'],
      default: 'both',
    },
    hasExistingPolicy: {
      type: String,
      enum: ['yes', 'no'],
      default: 'no',
    },
    existingPolicies: {
      type: [policySchema],
      default: [],
    },
    selectedPolicies: {
      type: [selectedPolicySchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

/**
 * Pre-save middleware: hash password before saving if modified
 */
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    return next();
  }

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

/**
 * Instance method: Compare entered password with stored bcrypt hash
 */
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model('User', userSchema);

export default User;
