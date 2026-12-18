# 🔍 Find It!

A fast spot-the-object game. A target emoji is shown; find the identical one hidden in a
crowd of look-alikes scattered at random positions, sizes and rotations.
Hard from round 1 (55+ objects) and gets harder every round.

- **Solo mode** - just press "Play solo".
- **Multiplayer** - create a room, share the 5-letter code, friend joins, press Start.
  Both players get identical puzzles and a live scoreboard.

## Run

```
npm i
npm start
```

Then open http://localhost:3000

### Play with a friend
- Host taps Start (needs 2+ players). First to find the object wins the round.
- Same Wi-Fi: friend opens `http://<your-computer-IP>:3000`
- Over the internet: expose the port with a tunnel (e.g. `npx localtunnel --port 3000`
  or ngrok) and send them the URL, or deploy to any Node host (Render, Railway, Fly.io).
  Set the `PORT` env var if your host requires it.

## Scoring
- 50 + up to 100 speed bonus per correct find (15 s per round)
- Wrong tap: -15
- 8 rounds

## Files
- `server.js` - Express static server + WebSocket room server
- `public/index.html`, `style.css`, `game.js` - the game
- `public/sound.js` - sound effects (Web Audio, no audio files; 🔊 button mutes)

## Invite link
In the lobby press **Copy invite link** and send it to your friend. Opening the link joins the
room automatically. They can also type the 5-letter code manually. Player names are random
(e.g. "Swift Fox") and can be edited; duplicate names in a room are made unique automatically.
Note: the link uses the address you opened the game from, so open the game via your public
URL / tunnel / LAN IP (not `localhost`) before copying, or your friend can't reach it.
