const express = require("express");
const session = require("express-session");
const path = require("path");
const crypto = require("crypto");

const app = express();
const PORT = process.env.PORT || 3000;

// In-memory user storage (simple demo, not for production)
// username -> { username, email, salt, hash }
const users = new Map();

function hashPassword(password, salt) {
  return crypto
    .pbkdf2Sync(password, salt, 10000, 64, "sha512")
    .toString("hex");
}

app.use(express.json());
app.use(
  session({
    secret: "star-wardrobe-secret",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: "lax",
    },
  })
);

// Serve static files
app.use("/public", express.static(path.join(__dirname, "public")));

// Simple auth middleware
function requireAuth(req, res, next) {
  if (!req.session || !req.session.username) {
    return res.status(401).json({ error: "Not authenticated" });
  }
  next();
}

// Auth routes
app.post("/api/auth/register", (req, res) => {
  const { username, email, password } = req.body || {};
  if (!username || !email || !password) {
    return res
      .status(400)
      .json({ error: "Username, email and password are required." });
  }
  const cleanUsername = String(username).trim().toLowerCase();
  const cleanEmail = String(email).trim().toLowerCase();
  if (!cleanUsername) {
    return res.status(400).json({ error: "Username cannot be empty." });
  }
  if (!cleanEmail || !cleanEmail.includes("@") || !cleanEmail.includes(".")) {
    return res.status(400).json({ error: "Please enter a valid email address." });
  }
  if (users.has(cleanUsername)) {
    return res.status(409).json({ error: "That username is already taken." });
  }
  for (const user of users.values()) {
    if (user.email === cleanEmail) {
      return res.status(409).json({ error: "That email is already registered." });
    }
  }
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = hashPassword(password, salt);
  users.set(cleanUsername, { username: cleanUsername, email: cleanEmail, salt, hash });
  req.session.username = cleanUsername;
  res.json({ username: cleanUsername, email: cleanEmail });
});

app.post("/api/auth/login", (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ error: "Username and password are required." });
  }
  const cleanUsername = String(username).trim().toLowerCase();
  const user = users.get(cleanUsername);
  if (!user) {
    return res.status(401).json({ error: "Invalid username or password." });
  }
  const hash = hashPassword(password, user.salt);
  if (hash !== user.hash) {
    return res.status(401).json({ error: "Invalid username or password." });
  }
  req.session.username = cleanUsername;
  res.json({ username: cleanUsername });
});

app.post("/api/auth/logout", (req, res) => {
  if (req.session) {
    req.session.destroy(() => {});
  }
  res.json({ ok: true });
});

app.get("/api/auth/me", (req, res) => {
  if (!req.session || !req.session.username) {
    return res.status(401).json({ error: "Not authenticated" });
  }
  res.json({ username: req.session.username });
});

// Home route
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.listen(PORT, () => {
  console.log(`StarWardrobe server running on http://localhost:${PORT}`);
});

