const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  reviewer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  rating: { type: Number, min: 1, max: 5 },
  comment: String,
  createdAt: { type: Date, default: Date.now },
});

const serviceSchema = new mongoose.Schema({
  skillTitle: { type: String, required: true },
  description: { type: String, required: true },
  category: {
    type: String, required: true,
    enum: ['Tutoring', 'Assignment Help', 'Report Writing', 'Technical Support', 'Graphic Design', 'Photography', 'Music', 'Other'],
  },
  price: { type: Number, required: true },
  experience: { type: String },
  portfolio: [String],
  provider: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  college: { type: String, required: true },
  reviews: [reviewSchema],
  averageRating: { type: Number, default: 0 },
  totalReviews: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
  isReported: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model('Service', serviceSchema);