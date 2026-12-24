window.COPA = window.COPA || {};

COPA.Serpientes = (() => {
  const GOAL = 36;
  const LADDERS = { 3: 11, 9: 19, 16: 26, 23: 31 };
  const SNAKES = { 14: 8, 24: 17, 33: 27 };
  const SPECIALS = {
    5: "mezcal", 21: "mezcal", 30: "mezcal",
    12: "piso_roto", 28: "piso_roto",
    7: "chascarrillo", 22: "chascarrillo",
    10: "reto", 20: "reto", 32: "reto",
    15: "quiz", 29: "quiz",
  };
  const DICE_GLYPHS = ["🎲", "⚀", "⚁", "⚂", "⚃", "⚄", "⚅"];

  let lastLog = "Tablero rápido 6×6 (36 casillas). Toca [1..6] según el dado o tira en TV.";

  // Estado del dado celular
  let rollCount = 0;
  let lastRoll = null;
  let rollHistory = [];
  let lockUntil = 0;
  let isRolling = false;
  let lockTimer = null;

  function buildBoardCellsOrder() {
    // 6 filas en zig-zag (36 arriba-izq, 1 abajo-izq)
    const order = [];
    for (let row = 5; row >= 0; row--) {
      const start = row * 6 + 1;
      const rowNums = [];
      for (let c = 0; c < 6; c++) rowNums.push(start + c);
      if (row % 2 === 1) rowNums.reverse();
      order.push(...rowNums);
    }
    return order;
  }

  function unlockFromHost() {
    COPA.Players.setGameUnlocked("serpientes", true);
    COPA.Audio.playSfx("unlock");
    COPA.App.refreshHostNavLocks();
    renderHost();
  }

  function selectTurn(idx) {
    const st = COPA.Players.getState();
    st.turnIndex = idx;
    COPA.Players.persist();
    COPA.Audio.playSfx("click");
    renderHost();
  }

  function rollRandomHost() {
    moveCurrent(Math.floor(Math.random() * 6) + 1);
  }

  function moveCurrent(steps) {
    const st = COPA.Players.getState();
    const player = COPA.PLAYERS_CATALOG[st.turnIndex] || COPA.PLAYERS_CATALOG[0];
    const from = st.players[player.id].pos;
    let to = Math.min(GOAL, from + steps);

    COPA.Audio.playSfx("dice");
    COPA.Players.setPos(player.id, to);
    lastLog = `🎲 ${player.name} sacó ${steps}: casilla ${from} → ${to}.`;

    if (to >= GOAL) {
      COPA.Audio.playSfx("fanfare");
      COPA.Extras.launchConfetti();
      COPA.App.openEventModal({
        eventKey: "campeon",
        title: `👑 ¡${player.name} ganó Serpientes y Escaleras!`,
        desc: `Llegó a la casilla ${GOAL}. Otórgale +50 puntos oficiales.`,
        actions: [
          { label: "🏆 Dar +50 pts", cls: "btn-gold", onClick: () => { COPA.Players.addPoints(player.id, 50); COPA.App.closeEventModal(); } },
        ],
      });
      advanceTurn();
      renderHost();
      return;
    }

    if (LADDERS[to]) {
      const dest = LADDERS[to];
      COPA.Players.setPos(player.id, dest);
      to = dest;
      COPA.Audio.playSfx("ladder");
      lastLog += ` 🪜 ¡Escalera a ${dest}!`;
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
      lastLog += ` 🐍 ¡Serpiente a ${dest}!`;
      COPA.App.openEventModal({
        eventKey: "serpiente",
        title: `🐍 ¡Serpiente para ${player.name}!`,
        desc: `Resbala hasta la casilla <strong>${dest}</strong>.`,
      });
    } else if (SPECIALS[to]) {
      triggerSpecial(player, SPECIALS[to], to);
    }

    if (to > 1 && to < GOAL) {
      const victim = COPA.PLAYERS_CATALOG.find(
        (other) => other.id !== player.id && st.players[other.id].pos === to
      );
      if (victim) {
        const back = Math.max(1, to - 1);
        COPA.Players.setPos(victim.id, back);
        COPA.Audio.playSfx("snake");
        lastLog += ` 👟 ¡Pisotón a ${victim.name} (baja a ${back})!`;
        COPA.App.openEventModal({
          eventKey: "pisoton",
          title: `👟 ¡Pisotón de ${player.name} a ${victim.name}!`,
          desc: `${victim.name} retrocede 1 casilla hasta la <strong>${back}</strong>.`,
        });
      }
    }

    advanceTurn();
    renderHost();
  }

  function triggerSpecial(player, kind, cell) {
    if (kind === "piso_roto") {
      const back = Math.max(1, cell - 2);
      COPA.Players.setPos(player.id, back);
      COPA.Audio.playSfx("snake");
      lastLog += ` 💥 Piso roto → baja a ${back}.`;
      COPA.App.openEventModal({
        eventKey: "piso_roto",
        title: `💥 ¡Piso Roto para ${player.name}!`,
        desc: `Faltó formato 60×60. Retrocede 2 casillas hasta la <strong>${back}</strong>.`,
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
          { label: "✅ Cumplió (+10 pts)", cls: "btn-teal", onClick: () => { COPA.Players.addPoints(player.id, 10); COPA.App.closeEventModal(); } },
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
          { label: "✅ Cumplió (+15 pts)", cls: "btn-teal", onClick: () => { COPA.Players.addPoints(player.id, 15); COPA.App.closeEventModal(); } },
          { label: "🥃 Prefiere Mezcal", cls: "btn-gold", onClick: () => { COPA.Players.addMezcal(player.id, 1); COPA.App.closeEventModal(); } },
        ],
      });
    } else if (kind === "quiz") {
      const item = COPA.CONTENT.quizzes[Math.floor(Math.random() * COPA.CONTENT.quizzes.length)];
      COPA.Audio.playSfx("click");
      COPA.App.openEventModal({
        eventKey: "quiz",
        title: `🧠 Quiz para ${player.name}`,
        desc: `<strong>${item.q}</strong><br><br><small style="color:var(--gold);">Respuesta: ${item.a}</small>`,
        actions: [
          { label: "✅ Correcta (+15 pts)", cls: "btn-teal", onClick: () => { COPA.Players.addPoints(player.id, 15); COPA.App.closeEventModal(); } },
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

    if (!COPA.Players.isGameUnlocked("serpientes")) {
      el.innerHTML = `
        <div class="card-box lock-stage">
          <div class="big-lock">🔒</div>
          <h2>Juego 2: Serpientes y Escaleras 6×6 (Rápido)</h2>
          <p class="subtitle">Tablero ágil de <strong>36 casillas</strong> pensado para 11 jugadores. Cuando lo actives, dicta el código <strong>${COPA.CONFIG.UNLOCK_CODES.serpientes}</strong> para los celulares.</p>
          <button class="btn btn-gold btn-lg" onclick="COPA.Serpientes.unlockFromHost()">
            🔓 Desbloquear Serpientes 6×6
          </button>
        </div>
      `;
      return;
    }

    const st = COPA.Players.getState();
    const activePlayer = COPA.PLAYERS_CATALOG[st.turnIndex] || COPA.PLAYERS_CATALOG[0];
    const order = buildBoardCellsOrder();

    const cellHtml = order.map((num) => {
      let cls = num % 2 === 0 ? "cell alt" : "cell";
      let tag = "";
      if (num === GOAL) { cls += " cell-meta"; tag = "👑"; }
      else if (LADDERS[num]) { cls += " cell-ladder"; tag = `🪜${LADDERS[num]}`; }
      else if (SNAKES[num]) { cls += " cell-snake"; tag = `🐍${SNAKES[num]}`; }
      else if (SPECIALS[num] === "mezcal") { cls += " cell-mezcal"; tag = "🥃"; }
      else if (SPECIALS[num] === "piso_roto") { cls += " cell-piso"; tag = "💥"; }
      else if (SPECIALS[num] === "chascarrillo") { cls += " cell-chascarrillo"; tag = "😂"; }
      else if (SPECIALS[num] === "reto") { cls += " cell-reto"; tag = "🔥"; }
      else if (SPECIALS[num] === "quiz") { cls += " cell-quiz"; tag = "🧠"; }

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
        <div class="card-box board-card">
          <div class="board-6x6">${cellHtml}</div>
          <div style="margin-top:6px;font-size:0.82rem;color:var(--gold);font-weight:700;text-align:center;">${lastLog}</div>
        </div>

        <div class="card-box side-panel">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
            <span class="badge-festive" style="margin:0;">🔑 Cód. Cel: ${COPA.CONFIG.UNLOCK_CODES.serpientes}</span>
            <button class="btn btn-xs btn-danger" onclick="COPA.Serpientes.resetBoard()">Reiniciar</button>
          </div>

          <div style="display:flex;align-items:center;gap:9px;background:rgba(255,202,58,0.16);padding:8px 10px;border-radius:11px;border:1px solid var(--gold);">
            <img class="avatar-sm" src="${COPA.cardImgSrc(activePlayer.cardId)}" onerror="COPA.handleCardImgError(this, ${activePlayer.cardId})" alt="${activePlayer.name}">
            <div>
              <strong style="font-size:0.92rem;">Turno: ${activePlayer.name}</strong>
              <div style="font-size:0.76rem;color:var(--cyan);">Casilla ${st.players[activePlayer.id].pos} / ${GOAL}</div>
            </div>
          </div>

          <div class="dice-pad">
            ${[1, 2, 3, 4, 5, 6].map((n) => `
              <button class="dice-btn" onclick="COPA.Serpientes.moveCurrent(${n})">${n}</button>
            `).join("")}
          </div>

          <button class="btn btn-gold btn-sm" style="width:100%;" onclick="COPA.Serpientes.rollRandomHost()">
            🎲 Tirar Dado al Azar en TV
          </button>

          <div class="turn-list">
            ${COPA.PLAYERS_CATALOG.map((p, i) => `
              <div class="turn-row ${i === st.turnIndex ? "active-turn" : ""}" onclick="COPA.Serpientes.selectTurn(${i})">
                <div class="turn-info">
                  <img class="avatar-sm" src="${COPA.cardImgSrc(p.cardId)}" onerror="COPA.handleCardImgError(this, ${p.cardId})" alt="${p.name}">
                  <span>${p.name}</span>
                </div>
                <span class="pill pill-dark">#${st.players[p.id].pos}</span>
              </div>
            `).join("")}
          </div>
        </div>
      </div>
    `;
  }

  // ---- DADO CELULAR ANTI-TRAMPAS ----
  function rollMobileDice() {
    if (isRolling || Date.now() < lockUntil) return;
    isRolling = true;
    COPA.Audio.playSfx("dice");

    const faceEl = document.getElementById("mobile-dice-face");
    const btnEl = document.getElementById("btn-roll-mobile");
    const statusEl = document.getElementById("dice-status-text");
    if (btnEl) btnEl.disabled = true;
    if (faceEl) faceEl.classList.add("rolling");
    if (statusEl) statusEl.textContent = "Girando el dado...";

    let ticks = 0;
    const anim = setInterval(() => {
      ticks += 1;
      const tmp = Math.floor(Math.random() * 6) + 1;
      if (faceEl) faceEl.textContent = DICE_GLYPHS[tmp];
      if (ticks >= 8) {
        clearInterval(anim);
        const finalValue = Math.floor(Math.random() * 6) + 1;
        rollCount += 1;
        lastRoll = finalValue;
        const timeStr = new Date().toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
        rollHistory.unshift({ num: rollCount, value: finalValue, time: timeStr });
        rollHistory = rollHistory.slice(0, 5);
        lockUntil = Date.now() + COPA.CONFIG.DICE_COOLDOWN_SEC * 1000;
        isRolling = false;
        renderMobile();
      }
    }, 70);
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
        if (label) label.textContent = "✅ Listo para tu siguiente turno";
        if (btn) btn.disabled = false;
      } else {
        const pct = (rem / (COPA.CONFIG.DICE_COOLDOWN_SEC * 1000)) * 100;
        if (fill) fill.style.width = `${pct}%`;
        if (label) label.textContent = `🔒 Bloqueo anti-trampas: ${Math.ceil(rem / 1000)}s`;
      }
    }, 150);
  }

  function renderMobile() {
    const el = document.getElementById("mtab-dado");
    if (!el) return;

    if (!COPA.App.isMobileGameUnlocked("serpientes")) {
      el.innerHTML = `
        <div class="dice-stage">
          <div style="font-size:3rem;margin-bottom:8px;">🔒</div>
          <h3 style="color:var(--gold);margin-bottom:6px;">Dado Bloqueado</h3>
          <p class="subtitle-sm">Espera a que Javi inicie <strong>Serpientes 6×6</strong> en la TV y dicte el código.</p>
          <button id="btn-unlock-dice" class="btn btn-gold btn-lg">🔓 Ingresar Código</button>
        </div>
      `;
      document.getElementById("btn-unlock-dice").addEventListener("click", () => COPA.App.promptMobileUnlock("serpientes"));
      return;
    }

    const locked = Date.now() < lockUntil;
    const remSec = Math.max(0, Math.ceil((lockUntil - Date.now()) / 1000));
    const faceText = lastRoll ? DICE_GLYPHS[lastRoll] : "🎲";

    el.innerHTML = `
      <div class="dice-stage">
        <span class="badge-festive">DADO OFICIAL ANTI-TRAMPAS</span>
        <div id="mobile-dice-face" class="dice-face" title="Toca para lanzar">${faceText}</div>
        <p id="dice-status-text" style="font-weight:800;font-size:1.08rem;color:var(--gold);margin-bottom:4px;">
          ${lastRoll ? `Tiro #${rollCount}: ¡Sacaste un ${lastRoll}!` : "Toca el dado o el botón para lanzar"}
        </p>
        <p style="font-size:0.78rem;color:var(--muted);margin-bottom:6px;">
          ${lastRoll ? "Muéstrale este resultado a Javi para avanzar tu ficha en la TV." : "Se bloquea 6s tras cada tiro para evitar repeticiones."}
        </p>
        <p id="dice-lock-label" class="subtitle-sm" style="margin-bottom:4px;font-weight:700;">
          ${locked ? `🔒 Bloqueo anti-trampas: ${remSec}s` : "✅ Listo para tu siguiente turno"}
        </p>
        <div class="cooldown-bar">
          <div id="dice-cooldown-fill" class="cooldown-fill" style="width:${locked ? (remSec / COPA.CONFIG.DICE_COOLDOWN_SEC) * 100 : 0}%"></div>
        </div>
        <button id="btn-roll-mobile" class="btn btn-gold btn-lg" ${locked ? "disabled" : ""}>
          🎲 Lanzar Dado
        </button>

        ${rollHistory.length > 0 ? `
          <div style="margin-top:14px;text-align:left;background:rgba(255,255,255,0.05);padding:10px;border-radius:10px;">
            <small style="color:var(--gold);font-weight:800;">Historial verificable:</small>
            ${rollHistory.map((h) => `
              <div style="font-size:0.82rem;color:var(--muted);margin-top:4px;">
                Tiro #${h.num}: <strong style="color:#fff;">${h.value} ${DICE_GLYPHS[h.value]}</strong> <span style="opacity:0.75;">(${h.time})</span>
              </div>
            `).join("")}
          </div>
        ` : ""}
      </div>
    `;

    document.getElementById("btn-roll-mobile").addEventListener("click", rollMobileDice);
    document.getElementById("mobile-dice-face").addEventListener("click", rollMobileDice);
    if (locked) startCooldownTick();
  }

  return {
    unlockFromHost,
    selectTurn,
    moveCurrent,
    rollRandomHost,
    resetBoard,
    renderHost,
    rollMobileDice,
    renderMobile,
  };
})();
