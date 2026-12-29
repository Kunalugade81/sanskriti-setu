const buildListRouter = require('./_listRouterFactory');
const Craft = require('../models/Craft');

module.exports = buildListRouter(Craft, { searchFields: ['name', 'location', 'state'] });
