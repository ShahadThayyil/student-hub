const Service = require('../models/Service');

exports.createService = async (req, res) => {
  try {
    const { skillTitle, description, category, price, experience } = req.body;
    const portfolio = req.files?.map(f => f.path) || [];
    const service = await Service.create({
      skillTitle, description, category, price, experience, portfolio,
      provider: req.user._id,
      college: req.user.college,
    });
    await service.populate('provider', 'name profileImage college department');
    res.status(201).json(service);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getServices = async (req, res) => {
  try {
    const { category, college, search, page = 1, limit = 12 } = req.query;
    const query = { isActive: true };
    if (category) query.category = category;
    if (college) query.college = college;
    if (search) query.$text = { $search: search };
    const total = await Service.countDocuments(query);
    const services = await Service.find(query)
      .populate('provider', 'name profileImage college department rating')
      .sort({ averageRating: -1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));
    res.json({ services, total, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getService = async (req, res) => {
  try {
    const service = await Service.findById(req.params.id)
      .populate('provider', 'name profileImage college department rating')
      .populate('reviews.reviewer', 'name profileImage');
    if (!service) return res.status(404).json({ message: 'Service not found' });
    res.json(service);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.addReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const service = await Service.findById(req.params.id);
    const alreadyReviewed = service.reviews.find(
      r => r.reviewer.toString() === req.user._id.toString()
    );
    if (alreadyReviewed) return res.status(400).json({ message: 'Already reviewed' });
    service.reviews.push({ reviewer: req.user._id, rating, comment });
    service.totalReviews = service.reviews.length;
    service.averageRating = service.reviews.reduce((a, r) => a + r.rating, 0) / service.totalReviews;
    await service.save();
    await service.populate('reviews.reviewer', 'name profileImage');
    res.json(service);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteService = async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) return res.status(404).json({ message: 'Not found' });
    if (service.provider.toString() !== req.user._id.toString() && req.user.role !== 'admin')
      return res.status(403).json({ message: 'Not authorized' });
    await service.deleteOne();
    res.json({ message: 'Service deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
// Add this to your exports in the service controller file
exports.updateService = async (req, res) => {
  try {
    let service = await Service.findById(req.params.id);
    
    if (!service) {
      return res.status(404).json({ message: 'Service not found' });
    }

    // Security Check: Verify that the person editing is the owner
    if (service.provider.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to edit this service' });
    }

    // Update text fields from req.body
    const updatedFields = {
      skillTitle: req.body.skillTitle,
      description: req.body.description,
      category: req.body.category,
      price: req.body.price,
      experience: req.body.experience
    };

    // Only update portfolio if new images were uploaded
    if (req.files && req.files.length > 0) {
      updatedFields.portfolio = req.files.map(f => f.path);
    }

    const updatedService = await Service.findByIdAndUpdate(
      req.params.id,
      { $set: updatedFields },
      { new: true, runValidators: true }
    ).populate('provider', 'name profileImage college department rating');

    res.json(updatedService);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};