import "dotenv/config";

import express from "express";

import "./database/createDatabase.js";

const app = express();

import helmet from "helmet";
app.use(helmet());

app.use(express.json());

import cors from "cors";
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  }),
);

import session from "express-session";
const sessionMiddleware = session({
  secret: process.env.SESSION_KEY,
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false },
});
app.use(sessionMiddleware);

import { rateLimit } from "express-rate-limit";
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 200,
  legacyHeaders: false,
  message: {
    message: "Too many requests. Try again later",
  },
});
app.use(limiter);

const authenticationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 10,
  skipSuccessfulRequests: true,
  legacyHeaders: false,
  message: {
    message: "Too many login or signup attempts. Try again later.",
  },
});
app.use(["/api/login", "/api/signup"], authenticationLimiter);

import authRouter from "./routers/authRouter.js";
import observationsRouter from "./routers/observationsRouter.js";
app.use(authRouter);
app.use(observationsRouter);

app.all("/{*splat}", (req, res) => {
  res.status(404).send({ message: "Route not found" });
});

const PORT = process.env.PORT ?? 9090;

import http from "http";
const server = http.createServer(app);

import { Server } from "socket.io";
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    credentials: true,
  },
});

io.engine.use(sessionMiddleware);

io.on("connection", (socket) => {
  const session = socket.request.session;

  if (!session.user) {
    socket.disconnect();
    return;
  }

  socket.on("client-sent-observation", (data) => {
    if (typeof data?.object !== "string" || !data.object.trim()) {
      return;
    }

    socket.broadcast.emit("server-sent-observation", {
      object: data.object,
    });
  });
});

server.listen(PORT, () => {
  console.log("Server is running on port", PORT);
});
