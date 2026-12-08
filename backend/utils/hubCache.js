const NodeCache = require('node-cache');

const hubCache = new NodeCache({ stdTTL: 60 });

module.exports = hubCache;
