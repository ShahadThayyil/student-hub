const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const sendEmail = require('../utils/sendEmail');
const crypto = require('crypto');

exports.register = async (req, res) => {
  try {
    const { name, email, password, college, department, year } = req.body;
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: 'Email already registered' });
    const verificationToken = crypto.randomBytes(32).toString('hex');
    const user = await User.create({ name, email, password, college, department, year, verificationToken });
    const verifyUrl = `${process.env.CLIENT_URL}/verify-email/${verificationToken}`;
    await sendEmail({
      to: email,
      subject: 'Verify your CampusHive account',
      html: `<h2>Welcome to CampusHive!</h2><p>Click <a href="${verifyUrl}">here</a> to verify your email.</p>`,
    });
    res.status(201).json({ message: 'Registration successful! Please verify your email.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.verifyEmail = async (req, res) => {
  try {
    const user = await User.findOne({ verificationToken: req.params.token });
    if (!user) return res.status(400).json({ message: 'Invalid token' });
    user.isVerified = true;
    user.verificationToken = undefined;
    await user.save();
    res.json({ message: 'Email verified! You can now login.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await user.matchPassword(password)))
      return res.status(401).json({ message: 'Invalid credentials' });
    if (!user.isVerified) return res.status(401).json({ message: 'Please verify your email first' });
    if (user.isBlocked) return res.status(403).json({ message: 'Account has been blocked' });
    res.json({
      token: generateToken(user._id),
      user: {
        _id: user._id, name: user.name, email: user.email,
        college: user.college, department: user.department,
        year: user.year, profileImage: user.profileImage,
        role: user.role, wishlist: user.wishlist,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getProfile = async (req, res) => {
  const user = await User.findById(req.user._id).select('-password');
  res.json(user);
};

exports.updateProfile = async (req, res) => {
  try {
    const { name, department, year } = req.body;
    const user = await User.findById(req.user._id);
    if (name) user.name = name;
    if (department) user.department = department;
    if (year) user.year = year;
    if (req.file) user.profileImage = req.file.path;
    await user.save();
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.toggleWishlist = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const productId = req.params.productId;
    const idx = user.wishlist.indexOf(productId);
    if (idx === -1) user.wishlist.push(productId);
    else user.wishlist.splice(idx, 1);
    await user.save();
    res.json({ wishlist: user.wishlist });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};