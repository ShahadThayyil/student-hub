const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  price: { type: Number, required: true, min: 0 },
  category: {
    type: String, required: true,
    enum: ['Books', 'Electronics', 'Stationery', 'Clothing', 'Sports', 'Furniture', 'Other'],
  },
  condition: { type: String, enum: ['New', 'Like New', 'Good', 'Fair', 'Poor'], required: true },
  images: [{ type: String }],
  seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  college: { type: String, required: true },
  department: { type: String },
  isAvailable: { type: Boolean, default: true },
  isFeatured: { type: Boolean, default: false },
  views: { type: Number, default: 0 },
  isReported: { type: Boolean, default: false },
  reportReason: { type: String },
}, { timestamps: true });

productSchema.index({ title: 'text', description: 'text' });
productSchema.index({ college: 1, category: 1 });

module.exports = mongoose.model('Product', productSchema);