import express from 'express';
import {
  getDashboardData,
  getRecommendations,
  getSelectedPolicies,
  addSelectedPolicy,
  removeSelectedPolicy,
} from '../controllers/dashboardController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// All dashboard endpoints require valid authentication
router.use(protect);

router.get('/', getDashboardData);
router.get('/recommendations', getRecommendations);

router.route('/selected-policies')
  .get(getSelectedPolicies)
  .post(addSelectedPolicy);

router.route('/selected-policies/:id')
  .delete(removeSelectedPolicy);

export default router;
