
import express from "express";
import { createServer } from "http";
import { WebSocketServer, WebSocket } from "ws";

const app = express();
const server = createServer(app);
const wss = new WebSocketServer({ server });

app.use(express.json());

let safe = false;

app.get("/", (req, res) => {
  res.send("Synchronized Extension Server Online");
});

app.get("/status", (req, res) => {
  res.json({ safe });
});

wss.on("connection", (ws) => {
  ws.send(JSON.stringify({ safe }));

  ws.on("error", console.error);
});

// Authorized dashboard control can update this
app.post("/status", (req, res) => {
  if (typeof req.body.safe !== "boolean") {
    return res.status(400).json({
      error: "safe must be a boolean"
    });
  }

  safe = req.body.safe;

  const message = JSON.stringify({ safe });

  for (const client of wss.clients) {
    if (client.readyState === WebSocket.OPEN) {
      client.send(message);
    }
  }

  res.json({ success: true, safe });
});

server.listen(process.env.PORT || 3000, "0.0.0.0", () => {
  console.log("Server running");
});
