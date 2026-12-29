const mongoose = require('mongoose');

// Powers the "Kawach" safety screen: static/state helplines plus a log
// of SOS alerts a tourist has triggered.
const emergencyContactSchema = new mongoose.Schema(
  {
    label: { type: String, required: true }, // "Police", "Ambulance", "Women Helpline", "Tourist Helpline"
    number: { type: String, required: true },
    state: { type: String, default: 'All India' },
  },
  { timestamps: true }
);

const sosAlertSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    location: {
      lat: Number,
      lng: Number,
      label: String,
    },
    status: { type: String, enum: ['active', 'resolved'], default: 'active' },
  },
  { timestamps: true }
);

module.exports = {
  EmergencyContact: mongoose.model('EmergencyContact', emergencyContactSchema),
  SosAlert: mongoose.model('SosAlert', sosAlertSchema),
};
