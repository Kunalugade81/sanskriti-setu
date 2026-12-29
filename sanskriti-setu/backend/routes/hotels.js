const buildListRouter = require('./_listRouterFactory');
const Hotel = require('../models/Hotel');

module.exports = buildListRouter(Hotel, {
  searchFields: ['name', 'location', 'state'],
  ownerRole: 'hotel_owner',
});
