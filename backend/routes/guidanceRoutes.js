import express from 'express';
import {
  getEnrollmentGuidance,
  updateEnrollmentProgress,
  getRenewalGuidance,
  updateRenewalProgress,
  getClaimGuidance,
  updateClaimProgress,
  getCatalogueClaimGuidance,
} from '../controllers/guidanceController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public catalogue claim inspection (optional auth)
router.get('/catalogue-claim/:policyId', getCatalogueClaimGuidance);

// Protected routes: require user session
router.use(protect);

// Enrollment Guidance & Progress
router.get('/enrollment/:policyId', getEnrollmentGuidance);
router.put('/enrollment/:policyId/progress', updateEnrollmentProgress);

// Renewal Guidance & Review
router.get('/renewal/:existingPolicyId', getRenewalGuidance);
router.put('/renewal/:existingPolicyId/review', updateRenewalProgress);

// Claim Preparation Guidance & Checklists
router.get('/claim/:existingPolicyId', getClaimGuidance);
router.put('/claim/:existingPolicyId/progress', updateClaimProgress);

export default router;
