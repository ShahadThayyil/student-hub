const express = require('express');
const router = express.Router();
const {
  register, login, getProfile, updateProfile, verifyEmail, toggleWishlist,
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.post('/register', register);
router.post('/login', login);
router.get('/verify/:token', verifyEmail);
router.get('/profile', protect, getProfile);
router.put('/profile', protect, upload.single('profileImage'), updateProfile);
router.put('/wishlist/:productId', protect, toggleWishlist);

module.exports = router;