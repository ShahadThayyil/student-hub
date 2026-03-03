const User = require('../models/User');
const Product = require('../models/Product');
const Service = require('../models/Service');

exports.getDashboardStats = async (req, res) => {
  try {
    const [totalUsers, totalProducts, totalServices, reportedProducts] = await Promise.all([
      User.countDocuments(),
      Product.countDocuments(),
      Service.countDocuments(),
      Product.countDocuments({ isReported: true }),
    ]);
    res.json({ totalUsers, totalProducts, totalServices, reportedProducts });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.toggleBlockUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    user.isBlocked = !user.isBlocked;
    await user.save();
    res.json({ message: `User ${user.isBlocked ? 'blocked' : 'unblocked'}`, isBlocked: user.isBlocked });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getReportedListings = async (req, res) => {
  try {
    const products = await Product.find({ isReported: true }).populate('seller', 'name email');
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.clearReport = async (req, res) => {
  try {
    await Product.findByIdAndUpdate(req.params.id, { isReported: false, reportReason: '' });
    res.json({ message: 'Report cleared' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};