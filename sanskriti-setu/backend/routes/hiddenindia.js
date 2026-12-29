const buildListRouter = require('./_listRouterFactory');
const HiddenIndia = require('../models/HiddenIndia');

module.exports = buildListRouter(HiddenIndia, { searchFields: ['name', 'location', 'state'] });
