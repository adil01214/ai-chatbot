const OpenAI = require("openai");
const Conversation = require("../models/Conversation");
const { conversationJson } = require("../utils/conversationJson");
const { chatSchema, feedbackSchema, firstMessageTitle, objectIdSchema } = require("../utils/validation");

let openai;
function getOpenAIClient() {
  if (!process.env.OPENAI_API_KEY) return null;
  if (!openai) openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  return openai;
}

async function sendMessage(request, response) {
  const parsed = chatSchema.safeParse(request.body);
  if (!parsed.success) return response.status(400).json({ error: "Enter a message and a valid conversation." });

  const conversation = await Conversation.findOne({
    _id: parsed.data.conversationId,
    userId: request.user.id,
  });
  if (!conversation) return response.status(404).json({ error: "Conversation not found." });

  const client = getOpenAIClient();
  if (!client) {
    return response.status(503).json({ error: "AI chat is unavailable until OPENAI_API_KEY is configured." });
  }

  let answer;
  try {
    const context = conversation.messages.slice(-20).map(({ role, content }) => ({ role, content }));
    context.push({ role: "user", content: parsed.data.content });
    const completion = await client.chat.completions.create({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      messages: context,
    });
    answer = completion.choices[0]?.message?.content?.trim();
  } catch (error) {
    if (error.status === 401) {
      console.error("OpenAI rejected the configured API key.");
      return response.status(502).json({ error: "The AI service rejected its credentials. Check OPENAI_API_KEY." });
    }
    if (error.status === 429) {
      return response.status(429).json({ error: "The AI service is busy. Please wait a moment and try again." });
    }
    if (error.status && error.status < 500) {
      console.error("OpenAI request rejected:", error.message);
      return response.status(502).json({ error: "The AI could not process that message. Please try again." });
    }
    console.error("OpenAI request failed:", error.message);
    return response.status(502).json({ error: "Could not reach the AI service. Please try again." });
  }

  if (!answer) {
    return response.status(502).json({ error: "The AI returned an empty response. Please try again." });
  }

  const wasEmpty = conversation.messages.length === 0;
  const userMessage = { role: "user", content: parsed.data.content };
  const assistantMessage = { role: "assistant", content: answer };
  if (wasEmpty && conversation.title === "New chat") {
    conversation.title = firstMessageTitle(parsed.data.content);
  }
  conversation.messages.push(userMessage, assistantMessage);
  await conversation.save();

  const messages = conversation.messages.slice(-2);
  const io = request.app.get("io");
  io.to(`user:${request.user.id}`).emit("chat:message", {
    conversationId: conversation.id,
    messages,
  });
  return response.json({ conversation: conversationJson(conversation), messages });
}

async function saveFeedback(request, response) {
  const parsed = feedbackSchema.safeParse(request.body);
  if (!parsed.success) return response.status(400).json({ error: "Provide valid feedback for a message." });
  const conversation = await Conversation.findOne({
    _id: parsed.data.conversationId,
    userId: request.user.id,
  });
  if (!conversation) return response.status(404).json({ error: "Conversation not found." });
  const message = conversation.messages.id(parsed.data.messageId);
  if (!message || message.role !== "assistant") {
    return response.status(404).json({ error: "Assistant message not found." });
  }
  message.feedback = parsed.data.feedback;
  await conversation.save();
  return response.json({ message: "Feedback saved." });
}

module.exports = { saveFeedback, sendMessage };
