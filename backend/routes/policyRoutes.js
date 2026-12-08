import express from 'express';
import {
  getPolicies,
  addPolicy,
  updatePolicy,
  deletePolicy,
} from '../controllers/policyController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// All policy routes require valid authentication
router.use(protect);

router.route('/')
  .get(getPolicies)
  .post(addPolicy);

router.route('/:id')
  .put(updatePolicy)
  .delete(deletePolicy);

export default router;
