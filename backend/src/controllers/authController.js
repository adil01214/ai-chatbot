const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const {
  loginSchema,
  preferencesSchema,
  registerSchema,
} = require("../utils/validation");

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: "/",
};

function publicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    preferences: user.preferences,
  };
}

function issueSession(user, response) {
  if (!process.env.JWT_SECRET) {
    const error = new Error("Authentication is not configured on the server.");
    error.status = 503;
    throw error;
  }
  const token = jwt.sign({}, process.env.JWT_SECRET, { subject: user.id, expiresIn: "7d" });
  response.cookie("token", token, cookieOptions);
  return publicUser(user);
}

async function register(request, response) {
  if (!process.env.JWT_SECRET) {
    return response.status(503).json({ error: "Authentication is not configured on the server." });
  }
  const parsed = registerSchema.safeParse(request.body);
  if (!parsed.success) {
    return response.status(400).json({ error: "Enter a name, valid email, and password with at least 8 characters." });
  }
  const { name, email, password } = parsed.data;
  const existing = await User.exists({ email: email.toLowerCase() });
  if (existing) return response.status(409).json({ error: "An account with that email already exists." });

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({ name, email: email.toLowerCase(), passwordHash });
  return response.status(201).json({ user: issueSession(user, response) });
}

async function login(request, response) {
  if (!process.env.JWT_SECRET) {
    return response.status(503).json({ error: "Authentication is not configured on the server." });
  }
  const parsed = loginSchema.safeParse(request.body);
  if (!parsed.success) return response.status(400).json({ error: "Enter a valid email and password." });
  const user = await User.findOne({ email: parsed.data.email.toLowerCase() }).select("+passwordHash");
  if (!user || !(await bcrypt.compare(parsed.data.password, user.passwordHash))) {
    return response.status(401).json({ error: "Email or password is incorrect." });
  }
  return response.json({ user: issueSession(user, response) });
}

async function me(request, response) {
  return response.json({ user: publicUser(request.user) });
}

async function updatePreferences(request, response) {
  const parsed = preferencesSchema.safeParse(request.body);
  if (!parsed.success) return response.status(400).json({ error: "Choose a valid theme or chatbot name." });
  for (const [key, value] of Object.entries(parsed.data)) {
    request.user.set(`preferences.${key}`, value);
  }
  await request.user.save();
  return response.json({ user: publicUser(request.user) });
}

function logout(request, response) {
  response.clearCookie("token", { ...cookieOptions, maxAge: undefined });
  return response.json({ message: "You have been signed out." });
}

module.exports = { login, logout, me, register, updatePreferences };
