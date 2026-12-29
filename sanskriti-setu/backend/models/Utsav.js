const mongoose = require('mongoose');

// Festivals, Jatras and cultural events
const utsavSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    location: { type: String, required: true },
    state: { type: String },
    category: { type: String, enum: ['Festival', 'Jatra', 'Cultural Event'], default: 'Festival' },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    rating: { type: Number, default: 4.5 },
    reviewCount: { type: Number, default: 0 },
    reviews: [{
      author: { type: String, trim: true },
      rating: { type: Number, min: 1, max: 5 },
      comment: { type: String, trim: true, maxlength: 1000 },
      createdAt: { type: Date, default: Date.now },
    }],
    imageUrl: { type: String, default: '' },
    imageUrls: [{ type: String }],
    videoUrls: [{ type: String }],
    description: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Utsav', utsavSchema);
