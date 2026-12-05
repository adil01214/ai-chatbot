const jwt = require("jsonwebtoken");
const User = require("../models/User");

function getToken(request) {
  const authorization = request.get("authorization");
  if (authorization?.startsWith("Bearer ")) return authorization.slice(7);
  return request.cookies?.token;
}

async function requireAuth(request, response, next) {
  const token = getToken(request);
  if (!token) return response.status(401).json({ error: "Please sign in to continue." });
  if (!process.env.JWT_SECRET) {
    return response.status(503).json({ error: "Authentication is not configured on the server." });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.sub);
    if (!user) return response.status(401).json({ error: "Your session is no longer valid." });
    request.user = user;
    return next();
  } catch (error) {
    if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
      return response.status(401).json({ error: "Your session has expired. Please sign in again." });
    }
    return next(error);
  }
}

module.exports = { requireAuth };
