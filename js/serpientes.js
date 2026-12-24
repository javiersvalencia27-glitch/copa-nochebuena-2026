window.COPA = window.COPA || {};

COPA.Serpientes = (() => {
  const LADDERS = { 4: 14, 9: 26, 20: 38, 28: 45, 40: 58 };
  const SNAKES = { 17: 7, 32: 18, 47: 29, 54: 35, 62: 43 };
  const SPECIALS = {
    6: "mezcal", 23: "mezcal", 42: "mezcal", 56: "mezcal",
    12: "piso_roto", 36: "piso_roto", 51: "piso_roto",
    15: "chascarrillo", 31: "chascarrillo", 49: "chascarrillo",
    11: "reto", 25: "reto", 44: "reto", 59: "reto",
    19: "quiz", 34: "quiz", 52: "quiz",
  };

  let lastLog = "Selecciona un jugador y elige su dado [1..6] o tira al azar.";

  // Estado dado celular (anti-trampas)
  let rollCount = 0;
  let lastRoll = null;
  let rollHistory = [];
  let lockUntil = 0;
  let lockTimer = null;

  function buildBoardCellsOrder() {
    // 8 filas, de arriba (fila 7: 57..64) hacia abajo (fila 0: 1..8) en zig-zag
    const order = [];
    for (let row = 7; row >= 0; row--) {
      const start = row * 8 + 1;
      const rowNums = [];
      for (let c = 0; c < 8; c++) rowNums.push(start + c);
      if (row % 2 === 1) rowNums.reverse();
      order.push(...rowNums);
    }
    return order;
  }

  function selectTurn(idx) {
    const st = COPA.Players.getState();
    st.turnIndex = idx;
    COPA.Players.persist();
    COPA.Audio.playSfx("click");
    renderHost();
  }

  function rollRandomHost() {
    const n = Math.floor(Math.random() * 6) + 1;
    moveCurrent(n);
  }

  function moveCurrent(steps) {
    const st = COPA.Players.getState();
    const player = COPA.PLAYERS_CATALOG[st.turnIndex] || COPA.PLAYERS_CATALOG[0];
    const pData = st.players[player.id];
    const from = pData.pos;
    let to = Math.min(64, from + steps);

    COPA.Audio.playSfx("dice");
    COPA.Players.setPos(player.id, to);
    lastLog = `🎲 ${player.name} sacó ${steps}: casilla ${from} → ${to}.`;

    // Revisar meta
    if (to >= 64) {
      COPA.Audio.playSfx("fanfare");
      COPA.Extras.launchConfetti();
      COPA.App.openEventModal({
        eventKey: "campeon",
        title: `👑 ¡${player.name} ganó Serpientes y Escaleras!`,
        desc: "Llegó a la casilla 64. Puedes otorgarle +50 puntos oficiales.",
        actions: [
          { label: "🏆 Dar +50 pts al Campeón", cls: "btn-gold", onClick: () => { COPA.Players.addPoints(player.id, 50); COPA.App.closeEventModal(); } },
        ],
      });
      advanceTurn();
      renderHost();
      return;
    }

    // Revisar escalera o serpiente
    if (LADDERS[to]) {
      const dest = LADDERS[to];
      COPA.Players.setPos(player.id, dest);
      to = dest;
      COPA.Audio.playSfx("ladder");
      lastLog += ` 🪜 ¡Escalera hasta ${dest}!`;
      COPA.App.openEventModal({
        eventKey: "escalera",
        title: `🪜 ¡Escalera para ${player.name}!`,
        desc: `Sube directo hasta la casilla <strong>${dest}</strong>.`,
      });
    } else if (SNAKES[to]) {
      const dest = SNAKES[to];
      COPA.Players.setPos(player.id, dest);
      to = dest;
      COPA.Audio.playSfx("snake");
      lastLog += ` 🐍 ¡Serpiente hasta ${dest}!`;
      COPA.App.openEventModal({
        eventKey: "serpiente",
        title: `🐍 ¡Mordida de serpiente para ${player.name}!`,
        desc: `Resbala hasta la casilla <strong>${dest}</strong>.`,
      });
    } else if (SPECIALS[to]) {
      triggerSpecial(player, SPECIALS[to], to);
    }

    // Revisar Pisotón (si cae exactamente donde ya está otro jugador en 2..63)
    if (to > 1 && to < 64) {
      const victim = COPA.PLAYERS_CATALOG.find(
        (other) => other.id !== player.id && st.players[other.id].pos === to
      );
      if (victim) {
        const back = Math.max(1, to - 2);
        COPA.Players.setPos(victim.id, back);
        COPA.Audio.playSfx("snake");
        lastLog += ` 👟 ¡Pisotón a ${victim.name} (baja a ${back})!`;
        COPA.App.openEventModal({
          eventKey: "pisoton",
          title: `👟 ¡Pisotón de ${player.name} a ${victim.name}!`,
          desc: `${victim.name} retrocede 2 casillas (queda en la <strong>${back}</strong>).`,
        });
      }
    }

    advanceTurn();
    renderHost();
  }

  function triggerSpecial(player, kind, cell) {
    if (kind === "piso_roto") {
      const back = Math.max(1, cell - 3);
      COPA.Players.setPos(player.id, back);
      COPA.Audio.playSfx("snake");
      lastLog += ` 💥 Piso roto → baja a ${back}.`;
      COPA.App.openEventModal({
        eventKey: "piso_roto",
        title: `💥 ¡Piso Roto para ${player.name}!`,
        desc: `No usaron formato 60×60. Retrocede 3 casillas hasta la <strong>${back}</strong>.`,
      });
    } else if (kind === "mezcal") {
      COPA.Players.addMezcal(player.id, 1);
      lastLog += ` 🥃 ¡Mezcalito sumado!`;
      COPA.App.openEventModal({
        eventKey: "mezcal",
        title: `🥃 ¡Mezcalito para ${player.name}!`,
        desc: "Se suma automáticamente +1 al Mezcalímetro. ¡Salud!",
      });
    } else if (kind === "chascarrillo") {
      const txt = COPA.CONTENT.chascarrillos[Math.floor(Math.random() * COPA.CONTENT.chascarrillos.length)];
      COPA.Audio.playSfx("click");
      COPA.App.openEventModal({
        eventKey: "chascarrillo",
        title: `😂 Chascarrillo para ${player.name}`,
        desc: txt,
        actions: [
          { label: "✅ Cumplió (+10 pts)", cls: "btn-green", onClick: () => { COPA.Players.addPoints(player.id, 10); COPA.App.closeEventModal(); } },
        ],
      });
    } else if (kind === "reto") {
      const txt = COPA.CONTENT.retos[Math.floor(Math.random() * COPA.CONTENT.retos.length)];
      COPA.Audio.playSfx("click");
      COPA.App.openEventModal({
        eventKey: "reto",
        title: `🔥 Reto para ${player.name}`,
        desc: txt,
        actions: [
          { label: "✅ Cumplió (+15 pts)", cls: "btn-green", onClick: () => { COPA.Players.addPoints(player.id, 15); COPA.App.closeEventModal(); } },
          { label: "🥃 Prefiere Mezcal", cls: "btn-gold", onClick: () => { COPA.Players.addMezcal(player.id, 1); COPA.App.closeEventModal(); } },
        ],
      });
    } else if (kind === "quiz") {
      const item = COPA.CONTENT.quizzes[Math.floor(Math.random() * COPA.CONTENT.quizzes.length)];
      COPA.Audio.playSfx("click");
      COPA.App.openEventModal({
        eventKey: "quiz",
        title: `🧠 Quiz para ${player.name}`,
        desc: `<strong>${item.q}</strong><br><br><small style="color:var(--muted);">Respuesta oficial: ${item.a}</small>`,
        actions: [
          { label: "✅ Correcta (+15 pts)", cls: "btn-green", onClick: () => { COPA.Players.addPoints(player.id, 15); COPA.App.closeEventModal(); } },
          { label: "❌ Falló (+1 Mezcal)", cls: "btn-danger", onClick: () => { COPA.Players.addMezcal(player.id, 1); COPA.App.closeEventModal(); } },
        ],
      });
    }
  }

  function advanceTurn() {
    const st = COPA.Players.getState();
    st.turnIndex = (st.turnIndex + 1) % COPA.PLAYERS_CATALOG.length;
    COPA.Players.persist();
  }

  function resetBoard() {
    if (!confirm("¿Regresar a todos los jugadores a la casilla 1?")) return;
    COPA.Players.resetPositions();
    lastLog = "Tablero reiniciado. Todos en la casilla 1.";
    renderHost();
  }

  function renderHost() {
    const el = document.getElementById("tab-serpientes");
    if (!el) return;
    const st = COPA.Players.getState();
    const activePlayer = COPA.PLAYERS_CATALOG[st.turnIndex] || COPA.PLAYERS_CATALOG[0];
    const order = buildBoardCellsOrder();

    const cellHtml = order.map((num) => {
      let cls = num % 2 === 0 ? "cell alt" : "cell";
      let tag = "";
      if (num === 64) { cls += " cell-meta"; tag = "👑"; }
      else if (LADDERS[num]) { cls += " cell-ladder"; tag = `🪜${LADDERS[num]}`; }
      else if (SNAKES[num]) { cls += " cell-snake"; tag = `🐍${SNAKES[num]}`; }
      else if (SPECIALS[num] === "mezcal") { cls += " cell-mezcal"; tag = "🥃"; }
      else if (SPECIALS[num] === "piso_roto") { cls += " cell-special"; tag = "💥"; }
      else if (SPECIALS[num] === "chascarrillo") { cls += " cell-special"; tag = "😂"; }
      else if (SPECIALS[num] === "reto") { cls += " cell-special"; tag = "🔥"; }
      else if (SPECIALS[num] === "quiz") { cls += " cell-special"; tag = "🧠"; }

      const here = COPA.PLAYERS_CATALOG.filter((p) => st.players[p.id].pos === num);
      return `
        <div class="${cls}">
          <div style="display:flex;justify-content:space-between;">
            <span class="cell-num">${num}</span>
            <span class="cell-tag">${tag}</span>
          </div>
          <div class="cell-tokens">
            ${here.map((p) => `
              <span class="token-dot" title="${p.name}">
                <img src="${COPA.cardImgSrc(p.cardId)}" onerror="COPA.handleCardImgError(this, ${p.cardId})" alt="${p.short}">
              </span>
            `).join("")}
          </div>
        </div>
      `;
    }).join("");

    el.innerHTML = `
      <div class="snakes-layout">
        <div class="card-box">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:8px;">
            <h2>🐍 Serpientes y Escaleras (8×8)</h2>
            <button class="btn btn-xs btn-danger" onclick="COPA.Serpientes.resetBoard()">Reiniciar Tablero</button>
          </div>
          <div class="board-8x8">${cellHtml}</div>
          <p class="subtitle-sm mt-12" style="margin-bottom:0;">${lastLog}</p>
        </div>

        <div class="card-box">
          <h3>Turno actual</h3>
          <div style="display:flex;align-items:center;gap:10px;background:rgba(245,197,66,0.12);padding:10px;border-radius:12px;border:1px solid var(--gold);">
            <img class="avatar-sm" src="${COPA.cardImgSrc(activePlayer.cardId)}" onerror="COPA.handleCardImgError(this, ${activePlayer.cardId})" alt="${activePlayer.name}">
            <div>
              <strong>${activePlayer.name}</strong>
              <div style="font-size:0.8rem;color:var(--muted);">Casilla actual: ${st.players[activePlayer.id].pos} / 64</div>
            </div>
          </div>

          <p class="subtitle-sm mt-12" style="margin-bottom:4px;">Mover según dado del celular:</p>
          <div class="dice-pad">
            ${[1, 2, 3, 4, 5, 6].map((n) => `
              <button class="dice-btn" onclick="COPA.Serpientes.moveCurrent(${n})">${n}</button>
            `).join("")}
          </div>

          <button class="btn btn-gold btn-lg" onclick="COPA.Serpientes.rollRandomHost()">
            🎲 Tirar Dado al Azar en TV
          </button>

          <h3 class="mt-16" style="font-size:0.95rem;">Jugadores (toca para cambiar turno)</h3>
          <div class="turn-list">
            ${COPA.PLAYERS_CATALOG.map((p, i) => `
              <div class="turn-row ${i === st.turnIndex ? "active-turn" : ""}" onclick="COPA.Serpientes.selectTurn(${i})">
                <div class="turn-info">
                  <img class="avatar-sm" src="${COPA.cardImgSrc(p.cardId)}" onerror="COPA.handleCardImgError(this, ${p.cardId})" alt="${p.name}">
                  <span>${p.name}</span>
                </div>
                <span class="pill pill-dark">Casilla ${st.players[p.id].pos}</span>
              </div>
            `).join("")}
          </div>
        </div>
      </div>
    `;
  }

  // ---- DADO CELULAR ANTI-TRAMPAS ----
  function rollMobileDice() {
    const now = Date.now();
    if (now < lockUntil) return;

    COPA.Audio.playSfx("dice");
    const faceEl = document.getElementById("mobile-dice-face");
    const btnEl = document.getElementById("btn-roll-mobile");
    if (btnEl) btnEl.disabled = true;
    if (faceEl) faceEl.classList.add("rolling");

    setTimeout(() => {
      const value = Math.floor(Math.random() * 6) + 1;
      rollCount += 1;
      lastRoll = value;
      const timeStr = new Date().toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
      rollHistory.unshift({ num: rollCount, value, time: timeStr });
      rollHistory = rollHistory.slice(0, 4);
      lockUntil = Date.now() + COPA.CONFIG.DICE_COOLDOWN_SEC * 1000;
      renderMobile();
      startCooldownTick();
    }, 550);
  }

  function startCooldownTick() {
    if (lockTimer) clearInterval(lockTimer);
    lockTimer = setInterval(() => {
      const rem = lockUntil - Date.now();
      const fill = document.getElementById("dice-cooldown-fill");
      const label = document.getElementById("dice-lock-label");
      const btn = document.getElementById("btn-roll-mobile");
      if (rem <= 0) {
        clearInterval(lockTimer);
        lockTimer = null;
        if (fill) fill.style.width = "0%";
        if (label) label.textContent = "Listo para tu siguiente turno";
        if (btn) btn.disabled = false;
      } else {
        const pct = (rem / (COPA.CONFIG.DICE_COOLDOWN_SEC * 1000)) * 100;
        if (fill) fill.style.width = `${pct}%`;
        if (label) label.textContent = `🔒 Bloqueo anti-trampas: ${Math.ceil(rem / 1000)}s`;
      }
    }, 200);
  }

  function renderMobile() {
    const el = document.getElementById("mtab-dado");
    if (!el) return;
    const locked = Date.now() < lockUntil;
    const remSec = Math.max(0, Math.ceil((lockUntil - Date.now()) / 1000));

    el.innerHTML = `
      <div class="dice-stage">
        <span class="badge-gold">DADO OFICIAL ANTI-TRAMPAS</span>
        <div id="mobile-dice-face" class="dice-face">${lastRoll || "🎲"}</div>
        <p style="font-weight:700;margin-bottom:4px;">
          ${lastRoll ? `Tiro #${rollCount} — Sacaste un ${lastRoll}` : "Tira cuando sea tu turno en la TV"}
        </p>
        <p id="dice-lock-label" class="subtitle-sm" style="margin-bottom:6px;">
          ${locked ? `🔒 Bloqueo anti-trampas: ${remSec}s` : "Listo para tu siguiente turno"}
        </p>
        <div class="cooldown-bar">
          <div id="dice-cooldown-fill" class="cooldown-fill" style="width:${locked ? (remSec / COPA.CONFIG.DICE_COOLDOWN_SEC) * 100 : 0}%"></div>
        </div>
        <button id="btn-roll-mobile" class="btn btn-gold btn-lg" onclick="COPA.Serpientes.rollMobileDice()" ${locked ? "disabled" : ""}>
          🎲 Lanzar Dado
        </button>

        ${rollHistory.length > 0 ? `
          <div style="margin-top:16px;text-align:left;background:rgba(255,255,255,0.04);padding:10px;border-radius:10px;">
            <small style="color:var(--gold);font-weight:700;">Historial verificable:</small>
            ${rollHistory.map((h) => `
              <div style="font-size:0.82rem;color:var(--muted);margin-top:4px;">
                Tiro #${h.num}: <strong style="color:#fff;">${h.value}</strong> (${h.time})
              </div>
            `).join("")}
          </div>
        ` : ""}
      </div>
    `;
    if (locked) startCooldownTick();
  }

  return {
    selectTurn,
    moveCurrent,
    rollRandomHost,
    resetBoard,
    renderHost,
    rollMobileDice,
    renderMobile,
  };
})();
