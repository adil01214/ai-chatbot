const express = require("express");
const rateLimit = require("express-rate-limit");
const authController = require("../controllers/authController");
const { requireAuth } = require("../middleware/auth");
const { requireDatabase } = require("../middleware/database");

const router = express.Router();
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "Too many sign-in attempts. Please wait 15 minutes and try again." },
});

router.post("/register", authLimiter, requireDatabase, authController.register);
router.post("/login", authLimiter, requireDatabase, authController.login);
router.post("/logout", authController.logout);
router.get("/me", requireDatabase, requireAuth, authController.me);
router.patch("/preferences", requireDatabase, requireAuth, authController.updatePreferences);

module.exports = router;
