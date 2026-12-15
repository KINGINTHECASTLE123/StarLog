import db from "../database/connection.js";
import { Router } from "express";
import { isLoggedIn } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/api/observations", isLoggedIn, (req, res) => {
  const result = db
    .prepare("SELECT * FROM observations WHERE user_id = ?")
    .all(req.session.user.id);

  res.send({ data: result });
});

router.post("/api/observations", isLoggedIn, (req, res) => {
  let { object, notes } = req.body || {};
  object = object?.trim();

  if (!object) {
    return res
      .status(400)
      .send({ message: "The object must be defined in the body" });
  }
  try {
    const result = db
      .prepare(
        "INSERT INTO observations (user_id, object, notes) VALUES(?, ?, ?)",
      )
      .run(req.session.user.id, object, notes ?? null);

    res.send({ data: result });
  } catch {
    res.status(500).send({ message: "Error creating a new observation" });
  }
});

router.delete("/api/observations/:id", isLoggedIn, (req, res) => {
  const result = db
    .prepare("DELETE FROM observations WHERE id = ? AND user_id = ?")
    .run(req.params.id, req.session.user.id);

  if (result.changes === 0) {
    return res.status(404).send({ message: "Observation not found" });
  }

  res.send({ data: result });
});

router.patch("/api/observations/:id", isLoggedIn, (req, res) => {
  let { object, notes } = req.body || {};
  object = object?.trim();

  if (!object) {
    return res
      .status(400)
      .send({ message: "The object must be defined in the body" });
  }
  try {
    const result = db
      .prepare(
        "UPDATE observations SET object = ?, notes = ? WHERE id = ? AND user_id = ?",
      )
      .run(object, notes ?? null, req.params.id, req.session.user.id);

    if (result.changes === 0) {
      return res.status(404).send({ message: "Observation not found" });
    }

    res.send({ data: result });
  } catch {
    res.status(500).send({ message: "Error updating the observation" });
  }
});

export default router;
