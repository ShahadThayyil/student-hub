const Product = require('../models/Product');

exports.createProduct = async (req, res) => {
  try {
    const { title, description, price, category, condition } = req.body;
    const images = req.files?.map(f => f.path) || [];
    const product = await Product.create({
      title, description, price, category, condition, images,
      seller: req.user._id,
      college: req.user.college,
      department: req.user.department,
    });
    await product.populate('seller', 'name profileImage college');
    res.status(201).json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getProducts = async (req, res) => {
  try {
    const { college, category, department, minPrice, maxPrice, search, page = 1, limit = 12 } = req.query;
    const query = { isAvailable: true };
    if (college) query.college = college;
    if (category) query.category = category;
    if (department) query.department = department;
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }
    if (search) query.$text = { $search: search };
    const total = await Product.countDocuments(query);
    const products = await Product.find(query)
      .populate('seller', 'name profileImage college')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));
    res.json({ products, total, pages: Math.ceil(total / limit), currentPage: Number(page) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('seller', 'name profileImage college department rating');
    if (!product) return res.status(404).json({ message: 'Product not found' });
    product.views += 1;
    await product.save();
    res.json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Not found' });
    if (product.seller.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Not authorized' });
    Object.assign(product, req.body);
    if (req.files?.length) product.images = req.files.map(f => f.path);
    await product.save();
    res.json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Not found' });
    if (product.seller.toString() !== req.user._id.toString() && req.user.role !== 'admin')
      return res.status(403).json({ message: 'Not authorized' });
    await product.deleteOne();
    res.json({ message: 'Product deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.reportProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    product.isReported = true;
    product.reportReason = req.body.reason;
    await product.save();
    res.json({ message: 'Product reported' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};