(function () {
  const $ = (id) => document.getElementById(id);
  const clean = (s) => Array.from(s.replace(/[\uFE0F\u200D]/g, ""));
  const CATS = [
    "😀😃😄😁😆😅😂🤣😊😇🙂🙃😉😌😍🥰😘😗😙😚😋😛😝😜🤪🤨🧐🤓😎🥳😏😒😞😔😟😕🙁😣😖😫😩🥺😢😭😤😠😡🤯😳🥵🥶😱😨😰😥😓🤗🤔🤭🤫🙄😬😮😯😲😴🤤😪😵🤐🥴🤢🤮🤧😷",
    "🐶🐱🐭🐹🐰🦊🐻🐼🐨🐯🦁🐮🐷🐸🐵🐔🐧🐦🐤🦆🦅🦉🦇🐺🐗🐴🦄🐝🐛🦋🐌🐞🐜🦗🕷🦂🐢🐍🦎🦖🐙🦑🦐🦀🐡🐠🐟🐬🐳🐋🦈🐊🐅🐆🦓🦍🐘🦏🐪🐫🦒🦘🐃🐂🐄🐎🐖🐏🐑🐐🦌🐕🐩🐈🐓🦃🦚🦜🦢🐇🦔",
    "🍏🍎🍐🍊🍋🍌🍉🍇🍓🍈🍒🍑🥭🍍🥥🥝🍅🍆🥑🥦🥬🥒🌶🌽🥕🥔🍠🥐🍞🥖🥨🧀🥚🍳🥞🥓🥩🍗🍖🌭🍔🍟🍕🥪🌮🌯🥗🍝🍜🍲🍛🍣🍱🥟🍤🍙🍚🍘🍥🥠🍢🍡🍧🍨🍦🥧🍰🎂🍮🍭🍬🍫🍿🍩🍪",
    "⌚📱💻⌨🖥🖨🖱💽💾💿📀📷📸📹🎥📞☎📟📠📺📻🎙⏰⏱🔋🔌💡🔦🕯🧯💰💳💎🔧🔨⛏🔩⚙💣🔪🛡🔬🔭📡💉💊🧬🧪🧫🌡🧹🧺🧻🚽🚿🛁🔑🗝🚪🛋🛏🧸🖼🛍🎁🎈🎀📦✉📧📜📃📄📊📈📉📆📌📎📏✂🗃🗑🔒🔓",
    "🚗🚕🚙🚌🚎🏎🚓🚑🚒🚐🚚🚛🚜🛴🚲🛵🏍🚨🚔🚍🚘🚖🚡🚠🚟🚃🚋🚞🚝🚄🚅🚈🚂🚆🚇🚊🚉✈🛫🛬🚁🛸🚀🛶⛵🚤🛥🛳⛴🚢",
    "⚽🏀🏈⚾🥎🎾🏐🏉🥏🎱🏓🏸🏒🏑🥍🏏🥅⛳🏹🎣🥊🥋🎽🛹🛷⛸🥌🎿🏆🥇🥈🥉🏅🎖🏵🎗🎫🎟🎪🎭🎨🎬🎤🎧🎼🎹🥁🎷🎺🎸🎻🎲🎯🎳🎮🎰"
  ].map(clean);

  const ROUNDS = 8, LIMIT = 15;
  const ADJ = ["Swift","Lucky","Sneaky","Brave","Cosmic","Jolly","Mighty","Sunny","Clever","Wild","Silent","Turbo","Fuzzy","Epic","Chill","Sparky"];
  const ANI = ["Fox","Panda","Tiger","Otter","Falcon","Koala","Wolf","Dragon","Owl","Lynx","Bear","Hawk","Gecko","Yeti","Mango","Ninja"];
  const randName = () => ADJ[Math.floor(Math.random() * ADJ.length)] + " " + ANI[Math.floor(Math.random() * ANI.length)];
  const getName = () => ($("nm").value.trim() || randName()).slice(0, 14);
  const st = { mode: "solo", name: "Player", seed: "", round: 0, score: 0, found: 0, t0: 0, timer: null, lock: false,
               ws: null, code: "", state: null, phase: "menu", counting: false, cur: null };

  // ---------- deterministic random (same puzzles for every player in a room) ----------
  function hash(s) { let h = 1779033703 ^ s.length; for (let i = 0; i < s.length; i++) { h = Math.imul(h ^ s.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; } return () => { h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); return (h ^= h >>> 16) >>> 0; }; }
  function rng(seed) { let a = hash(seed)(); return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  function show(id) { st.phase = id; ["menu", "lobby", "game", "end"].forEach(x => $(x).classList.toggle("hide", x !== id)); }

  // ---------- puzzle builder: HARD from round 1 ----------
  function build(r) {
    const R = rng(st.seed + "|" + r);
    const cat = CATS[Math.floor(R() * CATS.length)].slice();
    const cnt = Math.min(55 + r * 8, 110);               // 55 objects in round 1 -> 111 by the end
    const cols = Math.ceil(Math.sqrt(cnt * 0.75));
    for (let i = cat.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [cat[i], cat[j]] = [cat[j], cat[i]]; }
    const target = cat[0], pool = cat.slice(1);
    const items = [target];
    while (items.length < cnt) items.push(pool[(items.length - 1) % pool.length]);
    for (let k = items.length - 1; k > 0; k--) { const m = Math.floor(R() * (k + 1)); [items[k], items[m]] = [items[m], items[k]]; }
    const rows = Math.ceil(cnt / cols);
    const pos = items.map((_, k) => {
      const c = k % cols, r2 = Math.floor(k / cols);
      return { x: (c + 0.05 + 0.9 * R()) / cols * 92 + 4, y: (r2 + 0.05 + 0.9 * R()) / rows * 92 + 4,
               z: 0.95 + R() * 1.0, a: Math.round((R() - 0.5) * 360) };
    });
    return { target, items, pos };
  }

  // ---------- network ----------
  function net(obj) { if (st.ws && st.ws.readyState === 1) st.ws.send(JSON.stringify(obj)); }
  function pres() {}

  function connect(code) {
    const mm = $("mm"); mm.textContent = "Connecting…";
    st.name = getName();
    const ws = new WebSocket((location.protocol === "https:" ? "wss://" : "ws://") + location.host);
    st.ws = ws;
    ws.onopen = () => net({ type: "join", code, name: st.name });
    ws.onerror = () => { mm.textContent = "Couldn't reach the server."; };
    ws.onclose = () => { if (st.mode === "multi" && st.phase !== "menu") { mm.textContent = "Disconnected from server."; resetToMenu(); } };
    ws.onmessage = (ev) => {
      const m = JSON.parse(ev.data);
      if (m.type === "error") { mm.textContent = m.message; ws.onclose = null; ws.close(); st.ws = null; }
      else if (m.type === "joined") { st.mode = "multi"; st.code = m.code; st.myId = m.id; $("lc").textContent = m.code; mm.textContent = ""; show("lobby"); $("ll").textContent = inviteLink(); }
      else if (m.type === "notice") $("lm").textContent = m.message;
      else if (m.type === "abort") { clearInterval(st.timer); st.counting = false; show("lobby"); $("lm").textContent = m.message; }
      else if (m.type === "start") countdown(m.seed);
      else if (m.type === "round") { st.round = m.n; nextRound(); }
      else if (m.type === "roundEnd") multiRoundEnd(m);
      else if (m.type === "state") {
        if (st.phase === "lobby" && st.state && m.players.length > st.state.players.length) SFX.join();
        st.state = m;
        const me = m.players.find(p => p.id === st.myId);
        if (m.go === null && (st.phase === "end" || st.phase === "game")) show("lobby");
        if (m.over && st.phase === "game") setTimeout(() => { if (st.phase === "game") finish(); }, 0);
        if (me && st.phase === "game") { st.score = me.score; $("hs").textContent = "⭐ " + me.score; }
        render();
      }
    };
  }

  function renderBoard(el) {
    el.innerHTML = "";
    const ps = ((st.state && st.state.players) || []).slice().sort((a, b) => b.score - a.score);
    ps.forEach(p => {
      const d = document.createElement("div"); d.className = "pl";
      const a = document.createElement("span"), c = document.createElement("span");
      a.textContent = (p.id === st.myId ? "👉 " : "") + p.name + (p.done ? " ✔" : "");
      c.textContent = p.score + " pts · " + p.won + " won";
      d.appendChild(a); d.appendChild(c); el.appendChild(d);
    });
    return ps;
  }

  function render() {
    if (st.phase === "lobby") renderLobby();
    else if (st.phase === "game" && st.mode === "multi") renderBoard($("sb"));
    else if (st.phase === "end") renderEnd();
  }

  function banner(kind, title, sub) {
    const rr = $("rr"); rr.className = "rr " + kind; $("rt").textContent = title; $("rs").textContent = sub || "";
  }
  const hideBanner = () => $("rr").classList.add("hide");

  function renderLobby() {
    const ps = renderBoard($("lp")), s = st.state;
    const host = s && s.hostId === st.myId, enough = ps.length >= 2;
    $("start").classList.toggle("hide", !host);
    $("start").disabled = !enough;
    $("start").textContent = enough ? "▶ Start game" : "Start game (need 2+ players)";
    $("lw").classList.toggle("hide", enough);
    $("lm").textContent = !enough ? "" : host ? "Everyone's here (" + ps.length + " players). Press Start!" : "Waiting for the host to start the game…";
  }

  function multiRoundEnd(m) {
    st.lock = true; clearInterval(st.timer);
    const grid = Array.from($("gr").children);
    if (m.winnerId === st.myId) {
      if (st.lastB) st.lastB.classList.add("ok");
      $("ts").textContent = "";
      banner("win", "🏆 You won this round!", "+" + m.pts + " points"); SFX.correct();
    } else {
      grid.forEach(c => { if (c.textContent === st.cur.target) c.classList.add("rev"); });
      $("ts").textContent = "";
      if (m.winnerId) { banner("lose", "😢 You lost this round", m.name + " found it first and gets the points"); SFX.lose(); }
      else { banner("draw", "⏰ Nobody found it", "No points this round"); SFX.timeout(); }
    }
  }

  function renderEnd() {
    const eb = $("eb"); eb.innerHTML = "";
    if (st.mode !== "multi") return;
    const ps = renderBoard(eb), me = ps.find(p => p.id === st.myId);
    if (!ps.length || !me) return;
    const top = ps[0], tie = ps.length > 1 && ps[1].score === top.score;
    const meBest = me.score === top.score;
    const big = $("es");
    if (tie && meBest) { big.textContent = "🤝 It's a tie!"; big.className = "big"; }
    else if (meBest) { big.textContent = "🏆 YOU WIN!"; big.className = "big win"; }
    else { big.textContent = "😢 YOU LOSE"; big.className = "big lose"; }
    $("ed").textContent = (tie && meBest ? "Same score as the top player. " : meBest ? "" : top.name + " wins the game. ") +
      "Your score: " + me.score + " · Rounds won: " + me.won + " of " + ROUNDS;
  }

  // ---------- game flow ----------
  function countdown(seed) {
    if (st.counting) return; st.counting = true;
    st.seed = seed; st.score = 0; st.found = 0; st.round = 0; hideBanner();
    show("game"); $("sb").classList.remove("hide"); $("gr").innerHTML = ""; $("tg").textContent = "❓";
    $("hr").textContent = "Get ready"; $("ht").textContent = ""; $("hs").textContent = "⭐ 0"; $("tb").style.width = "100%";
    let n = 3; $("ts").textContent = "Starting in " + n + "…"; SFX.tick();
    const iv = setInterval(() => {
      n--;
      if (n > 0) { $("ts").textContent = "Starting in " + n + "…"; SFX.tick(); }
      else { clearInterval(iv); $("ts").textContent = "Go!"; SFX.go(); st.counting = false; }
    }, 1000);
  }

  function startGame(seed) {
    st.seed = seed; st.round = 0; st.score = 0; st.found = 0;
    show("game"); $("sb").classList.toggle("hide", st.mode !== "multi");
    pres(); nextRound();
  }

  function nextRound() {
    if (st.mode === "solo" && st.round >= ROUNDS) return finish();
    hideBanner(); SFX.blip(); st.warnSec = 0;
    const d = build(st.round); st.cur = d; st.lock = false; st.sent = false; st.lastB = null;
    $("hr").textContent = "Round " + (st.round + 1) + "/" + ROUNDS;
    $("hs").textContent = "⭐ " + st.score;
    $("tg").textContent = d.target; $("ts").textContent = "";
    const g = $("gr"); g.innerHTML = "";
    d.items.forEach((e, i) => {
      const p = d.pos[i], b = document.createElement("button");
      b.className = "cell"; b.textContent = e;
      b.style.left = p.x + "%"; b.style.top = p.y + "%"; b.style.fontSize = p.z + "rem";
      b.style.transform = "translate(-50%,-50%) rotate(" + p.a + "deg)";
      b.onclick = () => pick(b, e);
      g.appendChild(b);
    });
    st.t0 = Date.now(); clearInterval(st.timer); st.timer = setInterval(tick, 100); tick();
  }

  function tick() {
    const left = Math.max(0, LIMIT - (Date.now() - st.t0) / 1000);
    $("tb").style.width = (left / LIMIT * 100) + "%";
    $("ht").textContent = left.toFixed(1) + "s";
    const sec = Math.ceil(left);
    if (!st.lock && sec > 0 && sec <= 3 && sec !== st.warnSec) { st.warnSec = sec; SFX.warn(); }
    if (left <= 0 && !st.lock) { if (st.mode === "solo") endRound(false, null); else $("ts").textContent = "⏰ Time's up…"; }
  }

  function pick(b, e) {
    if (st.lock) return;
    if (st.mode === "multi") {
      if (e === st.cur.target) { if (st.sent) return; st.sent = true; st.lastB = b; net({ type: "found", n: st.round }); }
      else { b.classList.add("bad"); $("ts").textContent = "Nope! −15"; SFX.wrong(); net({ type: "wrong" }); }
      return;
    }
    if (e === st.cur.target) endRound(true, b);
    else { st.score = Math.max(0, st.score - 15); $("hs").textContent = "⭐ " + st.score; b.classList.add("bad"); $("ts").textContent = "Nope! −15"; SFX.wrong(); pres(); }
  }

  function endRound(ok, b) {
    st.lock = true; clearInterval(st.timer);
    const left = Math.max(0, LIMIT - (Date.now() - st.t0) / 1000);
    if (ok) { const pts = 50 + Math.round(left / LIMIT * 100); st.score += pts; st.found++; b.classList.add("ok"); $("ts").textContent = "✅ +" + pts; SFX.correct(); }
    else {
      $("ts").textContent = "⏰ Time's up!"; SFX.timeout();
      Array.from($("gr").children).forEach(c => { if (c.textContent === st.cur.target) c.classList.add("rev"); });
    }
    $("hs").textContent = "⭐ " + st.score;
    st.round++; pres();
    setTimeout(nextRound, ok ? 700 : 1400);
  }

  function finish() {
    clearInterval(st.timer); show("end");
    const me = st.state && st.state.players.find(p => p.id === st.myId);
    hideBanner();
    if (st.mode === "solo") { $("es").className = "big"; $("es").textContent = "⭐ " + st.score; $("ed").textContent = "Found " + st.found + " of " + ROUNDS; }
    renderEnd();
    if (st.mode === "multi") { const k = $("es").className; if (k.includes("lose")) SFX.gameLose(); else SFX.gameWin(); }
    else SFX.gameWin();
  }

  function resetToMenu() {
    clearInterval(st.timer); st.counting = false;
    if (st.ws) { st.ws.onclose = null; st.ws.close(); st.ws = null; }
    st.mode = "solo"; st.state = null; show("menu");
    if (location.search) history.replaceState(null, "", location.pathname);
  }

  // ---------- buttons ----------
  const inviteLink = () => location.origin + location.pathname + "?room=" + st.code;
  $("copy").onclick = async () => {
    const url = inviteLink(), b = $("copy");
    try { await navigator.clipboard.writeText(url); }
    catch (e) { const t = document.createElement("textarea"); t.value = url; document.body.appendChild(t); t.select(); try { document.execCommand("copy"); } catch (e2) {} t.remove(); }
    b.textContent = "✅ Link copied!"; setTimeout(() => { b.textContent = "🔗 Copy invite link"; }, 1800);
  };
  $("nm").value = randName();
  const genCode = () => { const a = "ABCDEFGHJKLMNPQRSTUVWXYZ"; let s = ""; for (let i = 0; i < 5; i++) s += a[Math.floor(Math.random() * a.length)]; return s; };
  $("solo").onclick = () => { st.name = getName(); st.mode = "solo"; startGame("solo|" + Date.now()); };
  $("host").onclick = () => connect(genCode());
  $("join").onclick = () => {
    const c = $("cd").value.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (c.length < 3) { $("mm").textContent = "Enter the room code your friend shared."; return; }
    connect(c);
  };
  document.querySelectorAll("[data-how]").forEach(b => b.onclick = () => $("how").classList.remove("hide"));
  $("hclose").onclick = () => $("how").classList.add("hide");
  $("how").onclick = (e) => { if (e.target === $("how")) $("how").classList.add("hide"); };
  $("start").onclick = () => net({ type: "start" });
  $("leave").onclick = resetToMenu;
  $("home").onclick = resetToMenu;
  $("again").onclick = () => { if (st.mode === "multi") net({ type: "again" }); else startGame("solo|" + Date.now()); };
  // sound: mute toggle + click sound on buttons
  const mb = $("mute"), syncMute = () => { mb.textContent = SFX.isMuted() ? "🔇" : "🔊"; };
  mb.onclick = () => { SFX.setMuted(!SFX.isMuted()); syncMute(); SFX.click(); };
  syncMute();
  document.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b && b.id !== "mute" && !b.classList.contains("cell")) SFX.click(); });

  // Opened via an invite link (?room=ABCDE): join automatically
  const rc = (new URLSearchParams(location.search).get("room") || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 5);
  if (rc.length >= 3) { $("cd").value = rc; connect(rc); }
})();
