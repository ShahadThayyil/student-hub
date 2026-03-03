const express = require('express');
const router = express.Router();
const {
  getDashboardStats, getAllUsers, toggleBlockUser, getReportedListings, clearReport,
} = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.use(protect, adminOnly);
router.get('/stats', getDashboardStats);
router.get('/users', getAllUsers);
router.put('/users/:id/block', toggleBlockUser);
router.get('/reported', getReportedListings);
router.put('/reported/:id/clear', clearReport);

module.exports = router;