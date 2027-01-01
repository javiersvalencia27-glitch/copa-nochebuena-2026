window.COPA = window.COPA || {};

COPA.Players = (() => {
  let state = {};

  function defaultState() {
    const players = {};
    COPA.PLAYERS_CATALOG.forEach((p) => {
      players[p.id] = { points: 0, mezcales: 0, pos: 1 };
    });
    return {
      players,
      loteriaRound: 1,
      loteriaDeckMode: "bonus31",
      impostorRound: 1,
      impostorCount: 1,
      impostorMode: "prima",
      turnIndex: 0,
      unlocked: {
        loteria: true,
        serpientes: false,
        impostor: false,
        secretos: false,
        ceremonia: false,
      },
    };
  }

  function init(roomCode) {
    const maxPos = COPA.CONFIG.BOARD_SIZE || 36;
    const saved = COPA.Net.loadState(roomCode);
    state = saved && saved.players ? saved : defaultState();
    if (!state.unlocked) {
      state.unlocked = { loteria: true, serpientes: false, impostor: false, secretos: false, ceremonia: false };
    }
    if (typeof state.unlocked.secretos !== "boolean") state.unlocked.secretos = false;
    COPA.PLAYERS_CATALOG.forEach((p) => {
      if (!state.players[p.id]) state.players[p.id] = { points: 0, mezcales: 0, pos: 1 };
      state.players[p.id].pos = Math.max(1, Math.min(maxPos, state.players[p.id].pos || 1));
    });
  }

  function persist() {
    COPA.Net.saveState(COPA.App.getRoom(), state);
  }

  function getState() { return state; }
  function getById(id) { return COPA.PLAYERS_CATALOG.find((p) => p.id === id) || COPA.PLAYERS_CATALOG[0]; }
  function isGameUnlocked(gameKey) { return !!(state.unlocked && state.unlocked[gameKey]); }

  function setGameUnlocked(gameKey, val) {
    if (!state.unlocked) state.unlocked = { loteria: true };
    state.unlocked[gameKey] = !!val;
    persist();
  }

  function addPoints(id, delta) {
    if (!state.players[id]) return;
    state.players[id].points += delta;
    persist();
    COPA.Audio.playSfx(delta >= 0 ? "click" : "snake");
    renderScoreboard();
    if (COPA.Extras) COPA.Extras.renderCeremonia();
  }

  function addMezcal(id, delta) {
    if (!state.players[id]) return;
    state.players[id].mezcales = Math.max(0, state.players[id].mezcales + delta);
    persist();
    if (delta > 0) COPA.Audio.playSfx("mezcal");
    renderMezcalimetro();
    renderScoreboard();
    if (COPA.Extras) COPA.Extras.renderCeremonia();
  }

  function setPos(id, pos) {
    if (!state.players[id]) return;
    const maxPos = COPA.CONFIG.BOARD_SIZE || 36;
    state.players[id].pos = Math.max(1, Math.min(maxPos, pos));
    persist();
  }

  function resetPositions() {
    COPA.PLAYERS_CATALOG.forEach((p) => { state.players[p.id].pos = 1; });
    state.turnIndex = 0;
    persist();
  }

  function resetAllScores() {
    if (!confirm("¿Reiniciar todos los puntos, posiciones y candados de esta sala?")) return;
    state = defaultState();
    persist();
    COPA.App.refreshHostNavLocks();
    renderScoreboard();
    renderMezcalimetro();
    if (COPA.Loteria) COPA.Loteria.renderHost();
    if (COPA.Serpientes) COPA.Serpientes.renderHost();
    if (COPA.Extras) {
      COPA.Extras.renderImpostorHost();
      COPA.Extras.renderSecretosHost();
      COPA.Extras.renderCeremonia();
    }
  }

  function getSortedByPoints() {
    return COPA.PLAYERS_CATALOG
      .map((p) => ({ ...p, ...state.players[p.id] }))
      .sort((a, b) => b.points - a.points || a.name.localeCompare(b.name));
  }

  function mezcalLevel(n) {
    if (n === 0) return "🥤 Sobrio";
    if (n <= 2) return "😊 Calentando motores";
    if (n <= 4) return "🔥 En modo brindis";
    if (n <= 6) return "🎉 Alma de la fiesta";
    return "👑 Leyenda del Mezcal";
  }

  function renderScoreboard() {
    const el = document.getElementById("tab-marcador");
    if (!el) return;
    const sorted = getSortedByPoints();
    el.innerHTML = `
      <div class="card-box scroll-box">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
          <h2>🏅 Marcador Oficial (Solo TV)</h2>
          <button class="btn btn-sm btn-danger" onclick="COPA.Players.resetAllScores()">Reiniciar Sala</button>
        </div>
        <div class="score-list">
          ${sorted.map((p, i) => `
            <div class="score-row">
              <div class="score-left">
                <span class="rank-num">${i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : i + 1}</span>
                <img class="avatar-sm" src="${COPA.cardImgSrc(p.cardId)}" onerror="COPA.handleCardImgError(this, ${p.cardId})" alt="${p.name}">
                <div>
                  <strong>${p.name} ${p.locked ? "🔒" : ""}</strong>
                  <div style="font-size:0.76rem;color:var(--muted);">Tablero: Casilla ${p.pos}/${COPA.CONFIG.BOARD_SIZE} • 🥃 ${p.mezcales}</div>
                </div>
              </div>
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                <span class="score-pts">${p.points} pts</span>
                <div class="score-btns">
                  <button class="btn btn-xs btn-danger" onclick="COPA.Players.addPoints('${p.id}', -10)">-10</button>
                  <button class="btn btn-xs btn-outline" onclick="COPA.Players.addPoints('${p.id}', -5)">-5</button>
                  <button class="btn btn-xs btn-outline" onclick="COPA.Players.addPoints('${p.id}', 5)">+5</button>
                  <button class="btn btn-xs btn-teal" onclick="COPA.Players.addPoints('${p.id}', 10)">+10</button>
                  <button class="btn btn-xs btn-gold" onclick="COPA.Players.addPoints('${p.id}', 25)">+25</button>
                  <button class="btn btn-xs btn-magenta" onclick="COPA.Players.addMezcal('${p.id}', 1)" title="Sumar 1 mezcal">🥃+1</button>
                </div>
              </div>
            </div>
          `).join("")}
        </div>
      </div>
    `;
  }

  function renderMezcalimetro() {
    const el = document.getElementById("tab-mezcal");
    if (!el) return;
    const list = COPA.PLAYERS_CATALOG
      .map((p) => ({ ...p, ...state.players[p.id] }))
      .sort((a, b) => b.mezcales - a.mezcales);
    const total = list.reduce((acc, p) => acc + p.mezcales, 0);

    el.innerHTML = `
      <div class="card-box scroll-box">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
          <h2>🥃 Mezcalímetro Familiar</h2>
          <span class="badge-festive" style="margin:0;">Total: ${total} tragos</span>
        </div>
        <div class="score-list">
          ${list.map((p) => `
            <div class="score-row">
              <div class="score-left">
                <img class="avatar-sm" src="${COPA.cardImgSrc(p.cardId)}" onerror="COPA.handleCardImgError(this, ${p.cardId})" alt="${p.name}">
                <div>
                  <strong>${p.name}</strong>
                  <div style="font-size:0.78rem;color:var(--muted);">${mezcalLevel(p.mezcales)}</div>
                </div>
              </div>
              <div style="display:flex;align-items:center;gap:8px;">
                <span class="score-pts">🥃 ${p.mezcales}</span>
                <button class="btn btn-xs btn-outline" onclick="COPA.Players.addMezcal('${p.id}', -1)">-1</button>
                <button class="btn btn-xs btn-gold" onclick="COPA.Players.addMezcal('${p.id}', 1)">+1 Salud</button>
              </div>
            </div>
          `).join("")}
        </div>
      </div>
    `;
  }

  return {
    init,
    persist,
    getState,
    getById,
    isGameUnlocked,
    setGameUnlocked,
    addPoints,
    addMezcal,
    setPos,
    resetPositions,
    resetAllScores,
    getSortedByPoints,
    renderScoreboard,
    renderMezcalimetro,
  };
})();
