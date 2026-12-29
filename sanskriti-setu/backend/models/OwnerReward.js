const mongoose = require('mongoose');

const ownerRewardSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    role: { type: String, enum: ['hotel_owner', 'homestay_owner'], required: true },
    points: { type: Number, required: true },
    reason: { type: String, required: true, trim: true, maxlength: 160 },
    eventKey: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

ownerRewardSchema.index({ owner: 1, eventKey: 1 }, { unique: true });

module.exports = mongoose.model('OwnerReward', ownerRewardSchema);
