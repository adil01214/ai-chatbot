const { z } = require("zod");

const objectIdSchema = z.string().regex(/^[a-f\d]{24}$/i, "Invalid conversation ID.");

const registerSchema = z.object({
  name: z.string().trim().min(1).max(60),
  email: z.string().trim().email().max(254),
  password: z.string().min(8).max(72),
});

const loginSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(1).max(72),
});

const chatSchema = z.object({
  conversationId: objectIdSchema,
  content: z.string().trim().min(1).max(10000),
});

const feedbackSchema = z.object({
  conversationId: objectIdSchema,
  messageId: objectIdSchema,
  feedback: z.enum(["up", "down"]).nullable(),
});

const conversationCreateSchema = z.object({
  title: z.string().trim().min(1).max(80).optional(),
});

const conversationUpdateSchema = z.object({
  title: z.string().trim().min(1).max(80),
});

const preferencesSchema = z.object({
  theme: z.enum(["light", "dark"]).optional(),
  chatbotName: z.string().trim().min(1).max(40).optional(),
}).refine((value) => Object.keys(value).length > 0, "Provide at least one preference.");

function firstMessageTitle(content) {
  const title = content.replace(/\s+/g, " ").trim();
  return title.length > 48 ? `${title.slice(0, 47).trimEnd()}…` : title;
}

module.exports = {
  chatSchema,
  conversationCreateSchema,
  conversationUpdateSchema,
  feedbackSchema,
  firstMessageTitle,
  loginSchema,
  objectIdSchema,
  preferencesSchema,
  registerSchema,
};
