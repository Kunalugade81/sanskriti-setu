const buildListRouter = require('./_listRouterFactory');
const Utsav = require('../models/Utsav');

module.exports = buildListRouter(Utsav, { searchFields: ['name', 'location', 'state'] });
