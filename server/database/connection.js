import { DatabaseSync } from "node:sqlite";

const db = new DatabaseSync("StarLog.db");

export default db;
