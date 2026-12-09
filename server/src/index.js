import express from "express";
import { startStream } from "./stream.js";
import { agent } from "./agent.js";
import { canvas } from "./canvas.js";
import { readData, sources } from "./tools.js";

const app = express();
app.use(express.json());

// Online, the app asks for a password. On your own computer (no APP_PASSWORD) it opens as before.
app.use((req, res, next) => {
  const password = process.env.APP_PASSWORD;
  if (!password) return next();
  const [, encoded = ""] = (req.headers.authorization ?? "").split(" ");
  const given = Buffer.from(encoded, "base64").toString().split(":").slice(1).join(":");
  if (given === password) return next();
  res.set("WWW-Authenticate", 'Basic realm="My Server Manager"').status(401).send("Password required");
});

app.get("/api/health", (req, res) => {
  res.json({ ok: true });
});

app.get("/api/canvas", (req, res) => {
  res.json(canvas);
});

app.get("/api/data/:source", async (req, res) => {
  const { source } = req.params;
  if (!sources.includes(source)) {
    return res.status(404).json({ error: "Unknown source" });
  }
  res.json(await readData(source));
});

const toolLabels = {
  readServerData: "Reading your Hostinger data…",
  addWidget: "Adding a widget…",
  getCanvas: "Looking at your canvas…",
  updateWidget: "Updating a widget…",
  moveWidget: "Moving a widget…",
  removeWidget: "Removing a widget…",
};

app.post("/api/chat", async (req, res) => {
  const send = startStream(res);
  const stream = await agent.stream(
    { messages: req.body.messages },
    { streamMode: "messages" },
  );

  for await (const [chunk] of stream) {
    const toolName = chunk.tool_call_chunks?.[0]?.name;
    if (toolName) {
      send({ type: "tool", label: toolLabels[toolName] });
    }
    if (chunk.type === "ai" && chunk.text) {
      send({ type: "text", text: chunk.text });
    }
    if (chunk.type === "tool") {
      send({ type: "canvas", canvas });
    }
  }
  res.end();
});

app.use(express.static("../client/dist"));

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
