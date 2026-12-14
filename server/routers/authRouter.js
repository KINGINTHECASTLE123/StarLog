import { Router } from "express";
import { isLoggedIn } from "../middleware/authMiddleware.js";
import { hashPassword, comparePassword } from "../util/passwordUtil.js";
import { sendWelcomeEmail } from "../util/emailUtil.js";
import db from "../database/connection.js";

const router = Router();

router.post("/api/signup", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).send({ message: "Email and password are required" });
  }

  const existingUser = db
    .prepare("SELECT id FROM users WHERE email = ?")
    .get(email);
  if (existingUser) {
    return res.status(409).send({ message: "Email is already in use" });
  }

  const hashedPassword = await hashPassword(password);

  db.prepare("INSERT INTO users (email, password) VALUES (?, ?)").run(
    email,
    hashedPassword,
  );

  try {
    await sendWelcomeEmail(email);
  } catch {
    // Ignore email errors, signup should succeed
  }

  res.status(201).send({ message: "User created" });
});

router.post("/api/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).send({ message: "Email and password are required" });
  }

  const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email);

  if (!user || !(await comparePassword(password, user.password))) {
    return res.status(401).send({ message: "Wrong email or password" });
  }

  req.session.user = {
    id: user.id,
    email: user.email,
  };

  res.send({ data: req.session.user });
});

router.post("/api/logout", (req, res) => {
  req.session.destroy((error) => {
    if (error) {
      return res.status(500).send({ message: "Could not log out" });
    }

    res.send({ message: "Logged out" });
  });
});

router.get("/api/profile", isLoggedIn, (req, res) => {
  res.send({ data: req.session.user });
});

router.delete("/api/users/me", isLoggedIn, (req, res) => {
  const userId = req.session.user.id;

  db.prepare("DELETE FROM observations WHERE user_id = ?").run(userId);
  db.prepare("DELETE FROM users WHERE id = ?").run(userId);

  req.session.destroy(() => {
    res.send({ message: "Account deleted" });
  });
});

export default router;
