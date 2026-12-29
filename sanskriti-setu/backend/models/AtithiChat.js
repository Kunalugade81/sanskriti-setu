const mongoose = require('mongoose');

// Stores each Atithi AI conversation turn so "Plan a 3-day trip" style
// requests and replies persist across sessions for a user.
const atithiChatSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    role: { type: String, enum: ['user', 'assistant'], required: true },
    message: { type: String, required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('AtithiChat', atithiChatSchema);
