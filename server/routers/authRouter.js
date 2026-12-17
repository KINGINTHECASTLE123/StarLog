import { Router } from "express";
import { isLoggedIn } from "../middleware/authMiddleware.js";
import { hashPassword, comparePassword } from "../util/passwordUtil.js";
import db from "../database/connection.js";

const router = Router();

router.get("/api/profile", isLoggedIn, (req, res) => {
  res.send({ data: req.session.user });
});

router.post("/api/signup", async (req, res) => {
  let { email, password } = req.body || {};

  if (typeof email !== "string" || typeof password !== "string") {
    return res.status(400).send({ message: "Email and password are required" });
  }

  email = email?.trim().toLowerCase();

  if (!email || !password) {
    return res.status(400).send({ message: "Email and password are required" });
  }

  if (!email.includes("@")) {
    return res.status(400).send({ message: "Enter a valid email address" });
  }

  if (password.length < 8) {
    return res.status(400).send({
      message: "Password must be at least 8 characters long",
    });
  }

  try {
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

    res.status(201).send({ message: "User created" });
  } catch {
    return res.status(500).send({ message: "Error creating the user" });
  }
});

router.post("/api/login", async (req, res) => {
  let { email, password } = req.body || {};

  if (typeof email !== "string" || typeof password !== "string") {
    return res.status(400).send({
      message: "Email and password are required",
    });
  }

  email = email?.trim().toLowerCase();

  if (!email || !password) {
    return res.status(400).send({ message: "Email and password are required" });
  }

  try {
    const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email);

    if (!user || !(await comparePassword(password, user.password))) {
      return res.status(401).send({ message: "Wrong email or password" });
    }

    req.session.user = {
      id: user.id,
      email: user.email,
    };

    res.send({ data: req.session.user });
  } catch {
    return res.status(500).send({ message: "Error logging in" });
  }
});

router.post("/api/logout", (req, res) => {
  req.session.destroy((error) => {
    if (error) {
      return res.status(500).send({ message: "Error logging out" });
    }

    res.send({ message: "Logged out" });
  });
});

router.delete("/api/users/me", isLoggedIn, (req, res) => {
  const userId = req.session.user.id;

  try {
    db.prepare("DELETE FROM observations WHERE user_id = ?").run(userId);
    db.prepare("DELETE FROM users WHERE id = ?").run(userId);
  } catch {
    return res.status(500).send({ message: "Error deleting the account" });
  }

  req.session.destroy((error) => {
    if (error) {
      return res
        .status(500)
        .send({ message: "Error destroying the user session" });
    }

    res.send({ message: "Account deleted" });
  });
});

export default router;
