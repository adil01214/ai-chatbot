const express = require("express");
const rateLimit = require("express-rate-limit");
const controller = require("../controllers/chatController");
const { requireAuth } = require("../middleware/auth");
const { requireDatabase } = require("../middleware/database");

const router = express.Router();
router.use(requireDatabase, requireAuth);
router.post("/send", rateLimit({
  windowMs: 60 * 1000,
  limit: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "You are sending messages too quickly. Please wait a moment." },
}), controller.sendMessage);
router.post("/feedback", controller.saveFeedback);

module.exports = router;
