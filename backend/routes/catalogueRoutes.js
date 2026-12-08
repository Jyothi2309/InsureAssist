import express from 'express';
import {
  getCataloguePolicies,
  getCataloguePolicyById,
  assessPolicyEligibility,
  comparePolicies,
} from '../controllers/catalogueController.js';

const router = express.Router();

// Public routes for policy discovery, assessment, and comparison
router.get('/', getCataloguePolicies);
router.post('/compare', comparePolicies);
router.get('/:id', getCataloguePolicyById);
router.post('/:id/assess-eligibility', assessPolicyEligibility);

export default router;
