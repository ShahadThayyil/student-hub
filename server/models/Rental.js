const mongoose = require('mongoose');

const rentalSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  pricePerDay: { type: Number, required: true },
  pricePerWeek: { type: Number },
  depositAmount: { type: Number, default: 0 },
  category: {
    type: String,
    enum: ['Electronics', 'Books', 'Sports Equipment', 'Clothing', 'Tools', 'Other'],
  },
  images: [String],
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  college: { type: String, required: true },
  isAvailable: { type: Boolean, default: true },
  availableFrom: { type: Date },
  availableTo: { type: Date },
  currentRenter: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  rentRequests: [{
    renter: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    fromDate: Date,
    toDate: Date,
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    requestedAt: { type: Date, default: Date.now },
  }],
}, { timestamps: true });

module.exports = mongoose.model('Rental', rentalSchema);