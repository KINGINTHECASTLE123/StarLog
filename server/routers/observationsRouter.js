import { Router } from "express";
import { isLoggedIn } from "../middleware/authMiddleware.js";
import db from "../database/connection.js";

const router = Router();

const categories = ["planet", "moon", "star", "galaxy", "nebula"];

router.get("/api/observations", isLoggedIn, (req, res) => {
  try {
    const result = db
      .prepare(
        "SELECT * FROM observations WHERE user_id = ? ORDER BY observed_at DESC",
      )
      .all(req.session.user.id);

    res.send({ data: result });
  } catch {
    return res.status(500).send({
      message: "Error fetching observations",
    });
  }
});

router.post("/api/observations", isLoggedIn, (req, res) => {
  let { object, notes, category } = req.body || {};

  if (typeof object !== "string") {
    return res.status(400).send({ message: "Object is required" });
  }

  object = object.trim();

  if (!object) {
    return res.status(400).send({ message: "Object is required" });
  }

  if (notes !== undefined && typeof notes !== "string") {
    return res.status(400).send({ message: "Notes must be text" });
  }

  if (!categories.includes(category)) {
    return res.status(400).send({ message: "Choose a valid category" });
  }

  try {
    const result = db
      .prepare(
        "INSERT INTO observations (user_id, object, notes, category) VALUES (?, ?, ?, ?)",
      )
      .run(req.session.user.id, object, notes ?? null, category);

    res.status(201).send({ data: result });
  } catch {
    return res.status(500).send({ message: "Error creating the observation" });
  }
});

router.put("/api/observations/:id", isLoggedIn, (req, res) => {
  let { object, notes, category } = req.body || {};

  if (typeof object !== "string") {
    return res.status(400).send({ message: "Object is required" });
  }

  object = object.trim();

  if (!object) {
    return res.status(400).send({ message: "Object is required" });
  }

  if (notes !== undefined && typeof notes !== "string") {
    return res.status(400).send({ message: "Notes must be text" });
  }

  if (!categories.includes(category)) {
    return res.status(400).send({ message: "Choose a valid category" });
  }

  try {
    const result = db
      .prepare(
        "UPDATE observations SET object = ?, notes = ?, category = ? WHERE id = ? AND user_id = ?",
      )
      .run(object, notes ?? null, category, req.params.id, req.session.user.id);

    if (result.changes === 0) {
      return res.status(404).send({ message: "Observation not found" });
    }

    res.send({ data: result });
  } catch {
    return res.status(500).send({ message: "Error updating the observation" });
  }
});

router.delete("/api/observations/:id", isLoggedIn, (req, res) => {
  try {
    const result = db
      .prepare("DELETE FROM observations WHERE id = ? AND user_id = ?")
      .run(req.params.id, req.session.user.id);

    if (result.changes === 0) {
      return res.status(404).send({ message: "Observation not found" });
    }

    res.send({ data: result });
  } catch {
    return res.status(500).send({ message: "Error deleting the observation" });
  }
});

export default router;
