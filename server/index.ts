import cors from "cors";
import express from "express";
import { createServer } from "node:http";
import { Server } from "socket.io";
import { randomUUID } from "node:crypto";
import { addCall } from "./store";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { Call, Language, Outcome } from "../shared/types";
import { registerCallRoutes } from "./callsRouter";
import type {
  ClientToServerEvents,
  ServerToClientEvents,
} from "../shared/types";

const PORT = Number(process.env.PORT) || 3001;
const CLIENT_ORIGIN = "http://localhost:5173";

const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

registerCallRoutes(app);
const serverDir = path.dirname(fileURLToPath(import.meta.url));
const clientBuildDir = path.resolve(serverDir, "../client/dist");
app.use(express.static(clientBuildDir));
app.get("/{*path}", (req, res, next) => {
  if (req.path.startsWith("/api/") || req.path.startsWith("/socket.io/")) return next();
  res.sendFile(path.join(clientBuildDir, "index.html"));
});

const httpServer = createServer(app);

const io = new Server<ClientToServerEvents, ServerToClientEvents>(httpServer, {
  cors: { origin: true },
});

io.on("connection", (socket) => {
  console.log("socket connected", socket.id);
});

const languages: Language[] = ["english", "hindi", "marathi"];
const outcomes: Outcome[] = ["booked", "answered", "handed_off", "missed"];
const names = ["Asha Sharma", "Ravi Patel", "Meera Nair", "Imran Khan", "Priya Gupta"];
function createLiveCall(): Call {
  const outcome = outcomes[Math.floor(Math.random() * outcomes.length)] ?? "answered";
  const language = languages[Math.floor(Math.random() * languages.length)] ?? "english";
  const name = names[Math.floor(Math.random() * names.length)] ?? "Asha Sharma";
  return {
    id: randomUUID(), callerName: name,
    callerNumber: `+91 555 ${String(Math.floor(Math.random() * 100000)).padStart(5, "0")}`,
    startTime: new Date().toISOString(), durationSec: outcome === "missed" ? 0 : 45 + Math.floor(Math.random() * 300),
    language, outcome,
    transcript: outcome === "missed" ? [] : [
      { speaker: "agent", text: "Hello, this is the clinic assistant. How can I help?" },
      { speaker: "caller", text: "I have a question about a clinic visit." },
    ],
  };
}
function scheduleCall(): void {
  const delay = 15_000 + Math.floor(Math.random() * 5_001);
  setTimeout(() => {
    const call = createLiveCall();
    addCall(call);
    io.emit("call:new", call);
    scheduleCall();
  }, delay);
}
scheduleCall();

httpServer.listen(PORT, () => {
  console.log(`API listening on http://localhost:${PORT}`);
});
