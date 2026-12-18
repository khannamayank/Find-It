const express = require("express");
const http = require("http");
const path = require("path");
const { WebSocketServer } = require("ws");

const PORT = process.env.PORT || 3000;
const app = express();
app.use(express.static(path.join(__dirname, "public")));
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

const ROUNDS = 8, LIMIT = 15, MIN_PLAYERS = 2;
const rooms = new Map(); // code -> { code, go, players: Map }
let nextId = 1;

const send = (ws, obj) => { if (ws.readyState === 1) ws.send(JSON.stringify(obj)); };
const snapshot = (r) => ({
  type: "state", code: r.code, go: r.go, over: !!r.over,
  hostId: r.players.size ? r.players.values().next().value.id : null,
  players: [...r.players.values()].map(p => ({ id: p.id, name: p.name, score: p.score, won: p.won, done: !!r.over }))
});
const broadcast = (r, obj) => { const m = obj || snapshot(r); for (const p of r.players.values()) send(p.ws, m); };

function resetPlayers(r) { for (const p of r.players.values()) { p.score = 0; p.won = 0; } }

function startRound(r) {
  clearTimeout(r.timer);
  if (r.round >= ROUNDS) { r.over = true; broadcast(r); return; }
  r.resolved = false; r.roundStart = Date.now();
  broadcast(r, { type: "round", n: r.round });
  r.timer = setTimeout(() => endRound(r, null), (LIMIT + 1) * 1000);
}

// A round ends for EVERYONE as soon as one player finds the target (or time runs out).
function endRound(r, winner) {
  if (r.resolved) return;
  r.resolved = true; clearTimeout(r.timer);
  let pts = 0;
  if (winner) {
    const left = Math.max(0, LIMIT - (Date.now() - r.roundStart) / 1000);
    pts = 50 + Math.round(left / LIMIT * 100);
    winner.score += pts; winner.won++;
  }
  broadcast(r, { type: "roundEnd", n: r.round, winnerId: winner ? winner.id : null, name: winner ? winner.name : null, pts });
  broadcast(r);
  r.round++;
  r.timer = setTimeout(() => startRound(r), 2400);
}

wss.on("connection", (ws) => {
  let room = null, me = null;

  function leave() {
    if (!room || !me) return;
    room.players.delete(me.id);
    if (room.players.size === 0) { clearTimeout(room.timer); rooms.delete(room.code); }
    else if (room.go && !room.over && room.players.size < MIN_PLAYERS) {
      clearTimeout(room.timer); room.go = null; room.over = false; resetPlayers(room);
      broadcast(room, { type: "abort", message: "Your opponent left. Game stopped." }); broadcast(room);
    } else broadcast(room);
    room = null; me = null;
  }

  ws.on("message", (raw) => {
    let m; try { m = JSON.parse(raw); } catch { return; }
    if (m.type === "join") {
      const code = String(m.code || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 5);
      if (code.length < 3) return send(ws, { type: "error", message: "Invalid room code" });
      leave();
      const r = rooms.get(code) || { code, go: null, over: false, round: 0, resolved: true, players: new Map() };
      if (r.players.size >= 8) return send(ws, { type: "error", message: "Room is full" });
      if (r.go) return send(ws, { type: "error", message: "That game already started. Try another code." });
      rooms.set(code, r); room = r;
      // names must be unique inside a room
      const base = String(m.name || "Player").slice(0, 14); let name = base, i = 2;
      while ([...r.players.values()].some(p => p.name.toLowerCase() === name.toLowerCase())) name = base.slice(0, 11) + " " + i++;
      me = { id: nextId++, ws, name, score: 0, won: 0 };
      room.players.set(me.id, me);
      send(ws, { type: "joined", id: me.id, code });
      broadcast(room);
    } else if (!room || !me) {
      return;
    } else if (m.type === "start") {
      if (room.go) return;
      if (room.players.values().next().value !== me) return send(ws, { type: "notice", message: "Only the room host can start the game." });
      if (room.players.size < MIN_PLAYERS) return send(ws, { type: "notice", message: "You need at least 2 players in the room to start." });
      room.go = String(Date.now()); room.over = false; room.round = 0; resetPlayers(room);
      broadcast(room, { type: "start", seed: room.code + "|" + room.go });
      broadcast(room);
      room.timer = setTimeout(() => startRound(room), 3500);
    } else if (m.type === "found") {
      if (!room.go || room.resolved || m.n !== room.round) return;
      endRound(room, me);
    } else if (m.type === "wrong") {
      if (!room.go || room.resolved) return;
      me.score = Math.max(0, me.score - 15); broadcast(room);
    } else if (m.type === "again") {
      if (room.go && room.over) { room.go = null; room.over = false; resetPlayers(room); broadcast(room); }
    }
  });

  ws.on("close", leave);
});

server.listen(PORT, () => {
  console.log(`Find It! running at http://localhost:${PORT}`);
});
