const Conversation = require("../models/Conversation");
const { conversationJson } = require("../utils/conversationJson");
const {
  conversationCreateSchema,
  conversationUpdateSchema,
  objectIdSchema,
} = require("../utils/validation");

async function listConversations(request, response) {
  const conversations = await Conversation.find({ userId: request.user.id })
    .select("title updatedAt messages")
    .sort({ updatedAt: -1 })
    .lean();
  return response.json({
    conversations: conversations.map(({ _id, title, updatedAt, messages }) => ({
      id: _id,
      title,
      updatedAt,
      messageCount: messages.length,
    })),
  });
}

async function createConversation(request, response) {
  const parsed = conversationCreateSchema.safeParse(request.body ?? {});
  if (!parsed.success) return response.status(400).json({ error: "Enter a valid conversation title." });
  const conversation = await Conversation.create({
    userId: request.user.id,
    title: parsed.data.title || "New chat",
  });
  return response.status(201).json({ conversation: conversationJson(conversation) });
}

async function getConversation(request, response) {
  if (!objectIdSchema.safeParse(request.params.id).success) {
    return response.status(400).json({ error: "Invalid conversation ID." });
  }
  const conversation = await Conversation.findOne({
    _id: request.params.id,
    userId: request.user.id,
  });
  if (!conversation) return response.status(404).json({ error: "Conversation not found." });
  return response.json({ conversation: conversationJson(conversation) });
}

async function renameConversation(request, response) {
  if (!objectIdSchema.safeParse(request.params.id).success) {
    return response.status(400).json({ error: "Invalid conversation ID." });
  }
  const parsed = conversationUpdateSchema.safeParse(request.body);
  if (!parsed.success) return response.status(400).json({ error: "Enter a title of 1 to 80 characters." });
  const conversation = await Conversation.findOneAndUpdate(
    { _id: request.params.id, userId: request.user.id },
    { $set: { title: parsed.data.title } },
    { new: true, runValidators: true }
  );
  if (!conversation) return response.status(404).json({ error: "Conversation not found." });
  return response.json({ conversation: conversationJson(conversation) });
}

async function deleteConversation(request, response) {
  if (!objectIdSchema.safeParse(request.params.id).success) {
    return response.status(400).json({ error: "Invalid conversation ID." });
  }
  const conversation = await Conversation.findOneAndDelete({
    _id: request.params.id,
    userId: request.user.id,
  });
  if (!conversation) return response.status(404).json({ error: "Conversation not found." });
  return response.json({ message: "Conversation deleted." });
}

module.exports = {
  createConversation,
  deleteConversation,
  getConversation,
  listConversations,
  renameConversation,
};
