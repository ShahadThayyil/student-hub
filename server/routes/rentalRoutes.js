const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');
const Rental = require('../models/Rental');

router.get('/', async (req, res) => {
  try {
    const { college, category, page = 1, limit = 12 } = req.query;
    const query = { isAvailable: true };
    if (college) query.college = college;
    if (category) query.category = category;
    const total = await Rental.countDocuments(query);
    const rentals = await Rental.find(query)
      .populate('owner', 'name profileImage college')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));
    res.json({ rentals, total, pages: Math.ceil(total / limit) });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.get('/:id', async (req, res) => {
  try {
    const rental = await Rental.findById(req.params.id)
      .populate('owner', 'name profileImage college department');
    if (!rental) return res.status(404).json({ message: 'Rental not found' });
    res.json(rental);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.post('/', protect, upload.array('images', 5), async (req, res) => {
  try {
    const rental = await Rental.create({
      ...req.body,
      images: req.files?.map(f => f.path) || [],
      owner: req.user._id,
      college: req.user.college,
    });
    res.status(201).json(rental);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.post('/:id/request', protect, async (req, res) => {
  try {
    const rental = await Rental.findById(req.params.id);
    rental.rentRequests.push({ renter: req.user._id, ...req.body });
    await rental.save();
    res.json(rental);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.put('/:id/request/:reqId', protect, async (req, res) => {
  try {
    const rental = await Rental.findById(req.params.id);
    const request = rental.rentRequests.id(req.params.reqId);
    request.status = req.body.status;
    await rental.save();
    res.json(rental);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.delete('/:id', protect, async (req, res) => {
  try {
    const rental = await Rental.findById(req.params.id);
    if (!rental) return res.status(404).json({ message: 'Not found' });
    if (rental.owner.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Not authorized' });
    await rental.deleteOne();
    res.json({ message: 'Rental deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;