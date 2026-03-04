const express = require('express');
const router = express.Router();
const {
  createService, 
  getServices, 
  getService, 
  addReview, 
  deleteService,
  updateService // 1. Import the new update controller
} = require('../controllers/gigController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.get('/', getServices);
router.get('/:id', getService);
router.post('/', protect, upload.array('portfolio', 5), createService);
router.post('/:id/review', protect, addReview);

// 2. Add the PUT route for editing
// Matches the frontend call: api.put(`/gigs/${id}`, data)
router.put('/:id', protect, upload.array('portfolio', 5), updateService);

router.delete('/:id', protect, deleteService);

module.exports = router;