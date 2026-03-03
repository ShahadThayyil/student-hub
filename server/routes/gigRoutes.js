const express = require('express');
const router = express.Router();
const {
  createService, getServices, getService, addReview, deleteService,
} = require('../controllers/gigController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.get('/', getServices);
router.get('/:id', getService);
router.post('/', protect, upload.array('portfolio', 5), createService);
router.post('/:id/review', protect, addReview);
router.delete('/:id', protect, deleteService);

module.exports = router;