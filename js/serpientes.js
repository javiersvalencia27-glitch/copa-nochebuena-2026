window.COPA = window.COPA || {};

COPA.Serpientes = (() => {
  const GOAL = 36;
  const LADDERS = { 3: 11, 9: 19, 16: 26, 23: 34 };
  const SNAKES = { 18: 8, 24: 14, 33: 27 };
  const SPECIALS = {
    5: "mezcal", 21: "mezcal", 30: "mezcal",
    12: "piso_roto", 28: "piso_roto",
    7: "chascarrillo", 22: "chascarrillo",
    10: "reto", 20: "reto", 32: "reto",
    15: "quiz", 29: "quiz",
  };
  const DICE_GLYPHS = ["🎲", "⚀", "⚁", "⚂", "⚃", "⚄", "⚅"];

  let lastLog = "Tablero rápido 6×6 (36 casillas). Sortea el orden o usa ▲/▼ y toca [1..6] para avanzar.";

  let rollCount = 0;
  let lastRoll = null;
  let rollHistory = [];
  let lockUntil = 0;
  let isRolling = false;
  let lockTimer = null;

  function buildBoardCellsOrder() {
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

  function cellCenter600(order, num) {
    const idx = order.indexOf(num);
    const col = idx % 6;
    const row = Math.floor(idx / 6);
    return { x: col * 100 + 50, y: row * 100 + 50 };
  }

  function renderBoardOverlaySvg(order) {
    const parts = [];

    Object.entries(LADDERS).forEach(([fromStr, toStr]) => {
      const a = cellCenter600(order, Number(fromStr));
      const b = cellCenter600(order, Number(toStr));
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const len = Math.hypot(dx, dy) || 1;
      const ux = dx / len;
      const uy = dy / len;
      const px = -uy * 10;
      const py = ux * 10;

      parts.push(`<line x1="${a.x + px}" y1="${a.y + py}" x2="${b.x + px}" y2="${b.y + py}" stroke="#0b1a14" stroke-width="7" stroke-linecap="round" opacity="0.65"/>`);
      parts.push(`<line x1="${a.x - px}" y1="${a.y - py}" x2="${b.x - px}" y2="${b.y - py}" stroke="#0b1a14" stroke-width="7" stroke-linecap="round" opacity="0.65"/>`);
      parts.push(`<line x1="${a.x + px}" y1="${a.y + py}" x2="${b.x + px}" y2="${b.y + py}" stroke="#5ef2c2" stroke-width="4" stroke-linecap="round" opacity="0.92"/>`);
      parts.push(`<line x1="${a.x - px}" y1="${a.y - py}" x2="${b.x - px}" y2="${b.y - py}" stroke="#5ef2c2" stroke-width="4" stroke-linecap="round" opacity="0.92"/>`);

      const steps = Math.max(4, Math.floor(len / 24));
      for (let i = 1; i < steps; i++) {
        const t = i / steps;
        const cx = a.x + dx * t;
        const cy = a.y + dy * t;
        parts.push(`<line x1="${cx + px}" y1="${cy + py}" x2="${cx - px}" y2="${cy - py}" stroke="#ffca3a" stroke-width="3.5" stroke-linecap="round" opacity="0.95"/>`);
      }
    });

    Object.entries(SNAKES).forEach(([fromStr, toStr]) => {
      const a = cellCenter600(order, Number(fromStr));
      const b = cellCenter600(order, Number(toStr));
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const len = Math.hypot(dx, dy) || 1;
      const px = (-dy / len) * 24;
      const py = (dx / len) * 24;

      const c1x = a.x + dx * 0.33 + px;
      const c1y = a.y + dy * 0.33 + py;
      const c2x = a.x + dx * 0.66 - px;
      const c2y = a.y + dy * 0.66 - py;
      const d = `M ${a.x} ${a.y} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${b.x} ${b.y}`;

      parts.push(`<path d="${d}" fill="none" stroke="#22060c" stroke-width="11" stroke-linecap="round" opacity="0.65"/>`);
      parts.push(`<path d="${d}" fill="none" stroke="#ff4d6d" stroke-width="7" stroke-linecap="round" opacity="0.92"/>`);
      parts.push(`<path d="${d}" fill="none" stroke="#ffca3a" stroke-width="3" stroke-dasharray="4 10" stroke-linecap="round" opacity="0.95"/>`);
      parts.push(`<circle cx="${a.x}" cy="${a.y}" r="8.5" fill="#e63946" stroke="#fff" stroke-width="2"/>`);
      parts.push(`<circle cx="${a.x - 2.6}" cy="${a.y - 1.5}" r="1.8" fill="#fff"/>`);
      parts.push(`<circle cx="${a.x + 2.6}" cy="${a.y - 1.5}" r="1.8" fill="#fff"/>`);
    });

    return `<svg class="board-svg-overlay" viewBox="0 0 600 600" preserveAspectRatio="none">${parts.join("")}</svg>`;
  }

  // ---- ORDEN DE TURNOS (ALEATORIO O MANUAL ▲ / ▼) ----
  function getTurnOrder() {
    const st = COPA.Players.getState();
    const allIds = COPA.PLAYERS_CATALOG.map((p) => p.id);
    if (
      !Array.isArray(st.turnOrder) ||
      st.turnOrder.length !== allIds.length ||
      !allIds.every((id) => st.turnOrder.includes(id))
    ) {
      st.turnOrder = allIds.slice();
      COPA.Players.persist();
    }
    return st.turnOrder;
  }

  function shuffleTurnOrder() {
    const st = COPA.Players.getState();
    const ids = COPA.PLAYERS_CATALOG.map((p) => p.id);
    st.turnOrder = COPA.Net.seededShuffle(ids, `TURN_ORDER::${Date.now()}::${Math.random()}`);
    st.turnIndex = 0;
    COPA.Players.persist();
    COPA.Audio.playSfx("dice");
    const first = COPA.Players.getById(st.turnOrder[0]);
    lastLog = `🔀 ¡Orden sorteado al azar! Abre el juego: ${first.name}.`;
    renderHost();
  }

  function moveTurnOrder(idx, delta) {
    const order = getTurnOrder();
    const next = idx + delta;
    if (next < 0 || next >= order.length) return;
    [order[idx], order[next]] = [order[next], order[idx]];
    COPA.Players.persist();
    COPA.Audio.playSfx("click");
    renderHost();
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
    const orderIds = getTurnOrder();
    const activeId = orderIds[st.turnIndex % orderIds.length];
    const player = COPA.Players.getById(activeId);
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
        desc: `Llegó a la casilla ${GOAL}. Otórgale +30 puntos oficiales.`,
        actions: [
          { label: "🏆 Dar +30 pts", cls: "btn-gold", onClick: () => { COPA.Players.addPoints(player.id, 30); COPA.App.closeEventModal(); } },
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
      lastLog += ` 🕳️ Hoyo / Piso roto → baja a ${back}.`;
      COPA.App.openEventModal({
        eventKey: "piso_roto",
        title: `🕳️ ¡Hoyo / Piso Roto para ${player.name}!`,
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
          { label: "✅ Cumplió (+5 pts)", cls: "btn-teal", onClick: () => { COPA.Players.addPoints(player.id, 5); COPA.App.closeEventModal(); } },
          { label: "🥃 Se rajó (+1 Mezcal)", cls: "btn-gold", onClick: () => { COPA.Players.addMezcal(player.id, 1); COPA.App.closeEventModal(); } },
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
          { label: "✅ Cumplió (+10 pts)", cls: "btn-teal", onClick: () => { COPA.Players.addPoints(player.id, 10); COPA.App.closeEventModal(); } },
          { label: "🥃 Prefiere Mezcal (+1)", cls: "btn-gold", onClick: () => { COPA.Players.addMezcal(player.id, 1); COPA.App.closeEventModal(); } },
        ],
      });
    } else if (kind === "quiz") {
      const item = COPA.CONTENT.quizzes[Math.floor(Math.random() * COPA.CONTENT.quizzes.length)];
      COPA.Audio.playSfx("click");
      COPA.App.openEventModal({
        eventKey: "quiz",
        title: `🧠 Quiz para ${player.name}`,
        desc: `
          <strong style="font-size:1.1rem;">${item.q}</strong>
          <div id="quiz-answer-box" class="hidden" style="margin-top:12px;padding:10px 12px;border-radius:10px;background:rgba(255,202,58,0.16);border:1px solid var(--gold);color:var(--gold);font-weight:900;">
            💡 Respuesta: ${item.a}
          </div>
        `,
        actions: [
          {
            label: "👁️ Liberar Respuesta",
            cls: "btn-gold",
            onClick: () => {
              const box = document.getElementById("quiz-answer-box");
              if (box) box.classList.remove("hidden");
              COPA.Audio.playSfx("unlock");
            },
          },
          {
            label: "✅ Correcta (+10 pts)",
            cls: "btn-teal",
            onClick: () => {
              COPA.Players.addPoints(player.id, 10);
              COPA.App.closeEventModal();
            },
          },
          {
            label: "❌ Falló (+1 Mezcal)",
            cls: "btn-danger",
            onClick: () => {
              COPA.Players.addMezcal(player.id, 1);
              COPA.App.closeEventModal();
            },
          },
        ],
      });
    }
  }

  function advanceTurn() {
    const st = COPA.Players.getState();
    const orderIds = getTurnOrder();
    st.turnIndex = (st.turnIndex + 1) % orderIds.length;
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
    const orderIds = getTurnOrder();
    const activeIdx = st.turnIndex % orderIds.length;
    const activePlayer = COPA.Players.getById(orderIds[activeIdx]);
    const order = buildBoardCellsOrder();

    const cellHtml = order.map((num) => {
      let cls = num % 2 === 0 ? "cell alt" : "cell";
      let badge = "";
      let evtKey = "";

      if (num === GOAL) { cls += " cell-meta"; badge = "👑 META"; evtKey = "campeon"; }
      else if (LADDERS[num]) { cls += " cell-ladder"; badge = `🪜→${LADDERS[num]}`; evtKey = "escalera"; }
      else if (SNAKES[num]) { cls += " cell-snake"; badge = `🐍→${SNAKES[num]}`; evtKey = "serpiente"; }
      else if (SPECIALS[num] === "mezcal") { cls += " cell-mezcal"; badge = "🥃 +1"; evtKey = "mezcal"; }
      else if (SPECIALS[num] === "piso_roto") { cls += " cell-piso"; badge = "🕳️ -2"; evtKey = "piso_roto"; }
      else if (SPECIALS[num] === "chascarrillo") { cls += " cell-chascarrillo"; badge = "😂 CHISME"; evtKey = "chascarrillo"; }
      else if (SPECIALS[num] === "reto") { cls += " cell-reto"; badge = "🔥 RETO"; evtKey = "reto"; }
      else if (SPECIALS[num] === "quiz") { cls += " cell-quiz"; badge = "🧠 QUIZ"; evtKey = "quiz"; }

      const bgArt = evtKey
        ? `<img class="cell-bg-art" src="${COPA.eventImgSrc(evtKey)}" onerror="this.remove()" alt="">`
        : "";
      const here = COPA.PLAYERS_CATALOG.filter((p) => st.players[p.id].pos === num);

      return `
        <div class="${cls}">
          ${bgArt}
          <div class="cell-top">
            <span class="cell-num">${num}</span>
            ${badge ? `<span class="cell-badge">${badge}</span>` : ""}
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
          <div class="board-wrap">
            <div class="board-6x6">${cellHtml}</div>
            ${renderBoardOverlaySvg(order)}
          </div>
          <div class="board-legend">
            <span>🪜 Escalera (sube)</span>
            <span>🐍 Serpiente (baja)</span>
            <span>🕳️ Hoyo/Piso roto (-2)</span>
            <span>👟 Pisotón (-1)</span>
            <span>🥃 Mezcal</span>
            <span>🔥 Reto</span>
            <span>🧠 Quiz</span>
            <span>😂 Chisme</span>
          </div>
          <div style="margin-top:4px;font-size:0.82rem;color:var(--gold);font-weight:700;text-align:center;">${lastLog}</div>
        </div>

        <div class="card-box side-panel">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;margin-bottom:6px;flex-wrap:wrap;">
            <span class="badge-festive" style="margin:0;">🔑 Cód: ${COPA.CONFIG.UNLOCK_CODES.serpientes}</span>
            <div style="display:flex;gap:5px;">
              <button class="btn btn-xs btn-teal" onclick="COPA.Serpientes.shuffleTurnOrder()" title="Sortear orden de turnos al azar">🔀 Orden al Azar</button>
              <button class="btn btn-xs btn-danger" onclick="COPA.Serpientes.resetBoard()">Reiniciar</button>
            </div>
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
            ${orderIds.map((pid, i) => {
              const p = COPA.Players.getById(pid);
              return `
                <div class="turn-row ${i === activeIdx ? "active-turn" : ""}" onclick="COPA.Serpientes.selectTurn(${i})">
                  <div class="turn-info" style="min-width:0;">
                    <span style="font-size:0.72rem;color:var(--gold);font-weight:900;width:16px;">${i + 1}.</span>
                    <img class="avatar-sm" src="${COPA.cardImgSrc(p.cardId)}" onerror="COPA.handleCardImgError(this, ${p.cardId})" alt="${p.name}">
                    <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${p.name}</span>
                  </div>
                  <div style="display:flex;align-items:center;gap:4px;flex-shrink:0;">
                    <button type="button" class="turn-move-btn" ${i === 0 ? "disabled" : ""} onclick="event.stopPropagation();COPA.Serpientes.moveTurnOrder(${i}, -1)" title="Subir turno">▲</button>
                    <button type="button" class="turn-move-btn" ${i === orderIds.length - 1 ? "disabled" : ""} onclick="event.stopPropagation();COPA.Serpientes.moveTurnOrder(${i}, 1)" title="Bajar turno">▼</button>
                    <span class="pill pill-dark">#${st.players[p.id].pos}</span>
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        </div>
      </div>
    `;
  }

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
    shuffleTurnOrder,
    moveTurnOrder,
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
