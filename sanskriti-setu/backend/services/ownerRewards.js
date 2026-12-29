const OwnerReward = require('../models/OwnerReward');

async function awardFirstListingReward(owner, role) {
  try {
    await OwnerReward.create({
      owner,
      role,
      points: 100,
      reason: 'Welcome reward for publishing your first listing',
      eventKey: 'first-listing',
    });
    return true;
  } catch (err) {
    if (err.code === 11000) return false;
    throw err;
  }
}

module.exports = { awardFirstListingReward };
