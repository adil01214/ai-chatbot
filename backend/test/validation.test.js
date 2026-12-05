const test = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const Conversation = require("../src/models/Conversation");
const { conversationJson } = require("../src/utils/conversationJson");
const {
  chatSchema,
  firstMessageTitle,
  loginSchema,
  registerSchema,
} = require("../src/utils/validation");

test("registration validation enforces a valid email and strong minimum password", () => {
  assert.equal(registerSchema.safeParse({
    name: "Ada Lovelace",
    email: "ada@example.com",
    password: "correct-horse",
  }).success, true);
  assert.equal(registerSchema.safeParse({
    name: "Ada",
    email: "not-an-email",
    password: "short",
  }).success, false);
});

test("login validation rejects missing credentials", () => {
  assert.equal(loginSchema.safeParse({ email: "ada@example.com", password: "secret" }).success, true);
  assert.equal(loginSchema.safeParse({ email: "ada@example.com" }).success, false);
});

test("chat validation supports multiline content and rejects blank or oversized input", () => {
  const conversationId = "507f1f77bcf86cd799439011";
  assert.equal(chatSchema.safeParse({
    conversationId,
    content: "First line\nSecond line",
  }).success, true);
  assert.equal(chatSchema.safeParse({ conversationId, content: " \n " }).success, false);
  assert.equal(chatSchema.safeParse({ conversationId, content: "x".repeat(10001) }).success, false);
});

test("first-message titles normalize whitespace and truncate long messages", () => {
  assert.equal(firstMessageTitle("  Help \n me  "), "Help me");
  assert.equal(firstMessageTitle("a".repeat(60)), `${"a".repeat(47)}…`);
});

test("conversation responses expose a stable string ID and message IDs", () => {
  const conversation = new Conversation({
    userId: new mongoose.Types.ObjectId(),
    title: "A question",
    messages: [{ role: "user", content: "Hello" }],
  });
  const serialized = conversationJson(conversation);
  const json = JSON.parse(JSON.stringify(serialized));
  assert.equal(serialized.id, conversation._id.toString());
  assert.equal(typeof json.messages[0]._id, "string");
  assert.equal(json.messages[0].content, "Hello");
});
