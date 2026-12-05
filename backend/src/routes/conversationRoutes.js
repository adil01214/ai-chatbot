const express = require("express");
const rateLimit = require("express-rate-limit");
const controller = require("../controllers/conversationController");
const { requireAuth } = require("../middleware/auth");
const { requireDatabase } = require("../middleware/database");

const router = express.Router();
router.use(requireDatabase, requireAuth, rateLimit({
  windowMs: 60 * 1000,
  limit: 120,
  standardHeaders: "draft-8",
  legacyHeaders: false,
}));
router.route("/").get(controller.listConversations).post(controller.createConversation);
router.route("/:id").get(controller.getConversation).patch(controller.renameConversation).delete(controller.deleteConversation);

module.exports = router;
