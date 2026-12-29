const buildListRouter = require('./_listRouterFactory');
const CultureStay = require('../models/CultureStay');

module.exports = buildListRouter(CultureStay, {
  searchFields: ['name', 'location', 'state'],
  ownerRole: 'homestay_owner',
});
