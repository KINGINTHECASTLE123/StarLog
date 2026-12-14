import "dotenv/config";

import express from "express";

import "./database/createDatabase.js";

const app = express();

import helmet from "helmet";
app.use(helmet());

app.use(express.json());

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
  limit: 100, // Limit each IP to 100 requests per `window` (here, per 15 minutes).
  legacyHeaders: false,
});
app.use(limiter);

const authenticationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 5, // Limit each IP to 5 requests per `window` (here, per 15 minutes).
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
const io = new Server(server);

io.engine.use(sessionMiddleware);

io.on("connection", (socket) => {
  socket.on("client-sent-observation", (data) => {
    const session = socket.request.session;

    if (!session.user) {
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
