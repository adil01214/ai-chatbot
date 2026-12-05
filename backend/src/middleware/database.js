const mongoose = require("mongoose");

function requireDatabase(request, response, next) {
  if (mongoose.connection.readyState !== 1) {
    return response.status(503).json({ error: "Database is unavailable. Check the server configuration." });
  }
  return next();
}

module.exports = { requireDatabase };
