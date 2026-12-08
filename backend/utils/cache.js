const NodeCache = require('node-cache');

// Shared in-memory cache with 60-second TTL for Task 5
const app_cache = new NodeCache({ stdTTL: 60 });

module.exports = app_cache;
