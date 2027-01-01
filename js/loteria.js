window.COPA = window.COPA || {};

COPA.Loteria = (() => {
  let deck = [];
  let called = [];
  let autoTimer = null;
  let autoIntervalMs = 6000;
  let historyRevealed = false; // Oculto por defecto para evitar despistados/tramposos
  let historyQuery = "";

  let mobileRound = 1;
  let mobileBoardSlot = 1; // 1..6 (el jugador puede elegir tabla)
  let mobileDeckMode = "bonus31"; // "bonus31" (81) | "base" (54)
  let markedSet = new Set();

  function normText(str) {
    return String(str || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  }

  function getDeckMode() {
    const st = COPA.Players && COPA.Players.getState ? COPA.Players.getState() : null;
    return (st && st.loteriaDeckMode) || "bonus31";
  }

  function getVoiceOpts(cardId) {
    const card = COPA.getCardById(cardId);
    if (autoIntervalMs <= 3000) {
      return { turbo: true, rate: card.bonusKey ? 1.12 : 1.05 };
    }
    if (autoIntervalMs <= 4500) {
      return { turbo: true, rate: 1.0 };
    }
    return { turbo: false, rate: 1.0 };
  }

  function getBoardCards(roomCode, playerId, round, boardSlot = 1, deckMode = "bonus31") {
    const mode = deckMode === "base" ? "base" : "bonus31";
    const pool = COPA.getDeckCards(mode).map((c) => c.id);
    const slot = Math.max(1, Math.min(6, Number(boardSlot) || 1));
    const seed = mode === "bonus31"
      ? `LOTERIA::${roomCode}::${playerId}::R${round}::T${slot}::M31`
      : `LOTERIA::${roomCode}::${playerId}::R${round}::T${slot}`;
    return COPA.Net.seededShuffle(pool, seed).slice(0, 16);
  }

  function initHostDeck() {
    const room = COPA.App.getRoom();
    const round = COPA.Players.getState().loteriaRound || 1;
    const mode = getDeckMode();
    const ids = COPA.getDeckCards(mode).map((c) => c.id);
    deck = COPA.Net.seededShuffle(ids, `DECK::${room}::R${round}::${mode}::${Date.now()}`);
    called = [];
    historyRevealed = false;
    historyQuery = "";
    stopAuto();
  }

  function setDeckMode(mode) {
    const next = mode === "base" ? "base" : "bonus31";
    if (next === getDeckMode()) return;
    if (called.length > 0 && !confirm("Cambiar de mazo reiniciará las cartas cantadas de esta ronda. ¿Continuar?")) {
      renderHost();
      return;
    }
    const st = COPA.Players.getState();
    st.loteriaDeckMode = next;
    COPA.Players.persist();
    initHostDeck();
    COPA.Audio.playSfx("click");
    renderHost();
    if (COPA.Extras) COPA.Extras.renderVar();
  }

  function startNewRound(nextRoundNum) {
    stopAuto();
    const st = COPA.Players.getState();
    st.loteriaRound = nextRoundNum || (st.loteriaRound || 1) + 1;
    COPA.Players.persist();
    initHostDeck();
    COPA.Audio.playSfx("click");
    renderHost();
    if (COPA.Extras) COPA.Extras.renderVar();
  }

  function drawNext() {
    if (deck.length === 0) {
      stopAuto();
      COPA.Audio.playSfx("fanfare");
      renderHost();
      return;
    }
    historyRevealed = false;
    historyQuery = "";
    const nextId = deck.shift();
    called.unshift(nextId);
    COPA.Audio.playCard(nextId, getVoiceOpts(nextId));
    renderHost();
    if (COPA.Extras) COPA.Extras.renderVar();
  }

  function repeatVoice() {
    if (called.length === 0) return;
    const id = called[0];
    COPA.Audio.playCard(id, getVoiceOpts(id));
  }

  function playHistoryCard(cardId) {
    COPA.Audio.playCard(cardId, { turbo: false, rate: 1.0 });
  }

  function stopAuto() {
    if (autoTimer) {
      clearInterval(autoTimer);
      autoTimer = null;
    }
  }

  function startAutoLoop() {
    autoTimer = setInterval(() => {
      if (deck.length === 0) {
        stopAuto();
        renderHost();
      } else {
        drawNext();
      }
    }, autoIntervalMs);
  }

  function toggleAuto() {
    if (autoTimer) {
      stopAuto();
    } else {
      if (deck.length === 0) return;
      historyRevealed = false;
      historyQuery = "";
      drawNext();
      startAutoLoop();
    }
    renderHost();
  }

  function setSpeed(ms) {
    autoIntervalMs = Number(ms);
    if (autoTimer) {
      stopAuto();
      startAutoLoop();
    }
    renderHost();
  }

  function toggleHistory(forceState) {
    historyRevealed = typeof forceState === "boolean" ? forceState : !historyRevealed;
    if (historyRevealed) {
      stopAuto();
      COPA.Audio.stopCard();
    } else {
      historyQuery = "";
    }
    COPA.Audio.playSfx("click");
    renderHost();
  }

  function pauseForVar() {
    stopAuto();
    historyRevealed = false;
    COPA.Audio.stopCard();
    COPA.Audio.playSfx("click");
    renderHost();
    COPA.App.openHostTab("var");
  }

  function filterHistoryDOM(rawVal) {
    historyQuery = rawVal || "";
    const q = normText(historyQuery.trim());
    const chips = document.querySelectorAll("#loteria-history-grid .hist-chip");
    let visible = 0;
    chips.forEach((chip) => {
      const hay = chip.dataset.search || "";
      const match = !q || hay.includes(q);
      chip.style.display = match ? "" : "none";
      if (match) visible += 1;
    });
    const statusEl = document.getElementById("loteria-history-status");
    if (statusEl) {
      if (!q) {
        statusEl.textContent = "Toca cualquier carta cantada para repetir su voz.";
        statusEl.style.color = "var(--muted)";
      } else if (visible > 0) {
        statusEl.textContent = `✅ SÍ SALIÓ (${visible} coincidencia${visible === 1 ? "" : "s"})`;
        statusEl.style.color = "var(--teal)";
      } else {
        statusEl.textContent = `❌ "${historyQuery.trim()}" NO HA SALIDO en esta ronda`;
        statusEl.style.color = "var(--crimson)";
      }
    }
  }

  function renderHost() {
    const el = document.getElementById("tab-loteria");
    if (!el) return;
    if (deck.length === 0 && called.length === 0) initHostDeck();

    const round = COPA.Players.getState().loteriaRound || 1;
    const mode = getDeckMode();
    const totalCards = COPA.getDeckCards(mode).length;
    const currentId = called[0] || null;
    const currentCard = currentId ? COPA.getCardById(currentId) : null;
    const qNorm = normText(historyQuery.trim());

    el.innerHTML = `
      <div class="panel-grid">
        <div class="card-box cantor-stage">
          <div style="display:flex;justify-content:space-between;width:100%;align-items:center;gap:6px;flex-wrap:wrap;">
            <span class="badge-festive" style="margin:0;">🎴 LOTERÍA • RONDA ${round}</span>
            <span class="pill pill-teal">Cantadas: ${called.length} / ${totalCards}</span>
          </div>

          <div class="cantor-frame">
            ${currentCard ? `
              <img src="${COPA.cardImgSrc(currentCard.id)}" onerror="COPA.handleCardImgError(this, ${currentCard.id})" alt="${currentCard.name}">
              <span class="cantor-num">${COPA.cardCode(currentCard)}</span>
            ` : `
              <div style="padding:18px;color:var(--muted);">
                <div style="font-size:3rem;">🎴</div>
                <p>Pulsa <strong>Cantar Carta</strong> para arrancar la Ronda ${round}</p>
              </div>
            `}
          </div>

          <h2 style="margin-bottom:4px;">${currentCard ? currentCard.name : "Listo para cantar"}</h2>
          <div class="cantor-phrase">${currentCard ? currentCard.phrase : `Todos en Ronda ${round} • Mazo ${mode === "bonus31" ? "Edición 31 (81)" : "Base (54)"}.`}</div>

          <div class="controls-row">
            <button class="btn btn-gold" onclick="COPA.Loteria.drawNext()" ${deck.length === 0 ? "disabled" : ""}>
              🎙️ Cantar Carta
            </button>
            <button class="btn btn-outline" onclick="COPA.Loteria.repeatVoice()" ${!currentCard ? "disabled" : ""}>
              🔁 Repetir
            </button>
            <button class="btn ${autoTimer ? "btn-danger" : "btn-teal"}" onclick="COPA.Loteria.toggleAuto()">
              ${autoTimer ? "⏸ Pausar Auto" : "▶ Auto-Cantor"}
            </button>
          </div>

          <div class="controls-row" style="margin-bottom:0;flex-wrap:wrap;">
            <select class="select-input" style="width:auto;padding:6px 10px;font-size:0.82rem;text-transform:none;" onchange="COPA.Loteria.setSpeed(this.value)">
              <option value="2800" ${autoIntervalMs === 2800 ? "selected" : ""}>⚡ Turbo (2.8s · corto)</option>
              <option value="4000" ${autoIntervalMs === 4000 ? "selected" : ""}>🏃 Rápido (4s · corto)</option>
              <option value="6000" ${autoIntervalMs === 6000 ? "selected" : ""}>🎯 Normal (6s)</option>
              <option value="8500" ${autoIntervalMs === 8500 ? "selected" : ""}>☕ Relajado (8.5s)</option>
            </select>
            <select class="select-input" style="width:auto;padding:6px 10px;font-size:0.82rem;text-transform:none;" onchange="COPA.Loteria.setDeckMode(this.value)">
              <option value="bonus31" ${mode === "bonus31" ? "selected" : ""}>🎉 Ed. 31 (81 cartas)</option>
              <option value="base" ${mode === "base" ? "selected" : ""}>🎴 Base (54 cartas)</option>
            </select>
            <button class="btn btn-sm btn-magenta" onclick="COPA.Loteria.pauseForVar()">📺 Pausa y VAR</button>
            <button class="btn btn-sm btn-outline" onclick="COPA.Loteria.startNewRound()">🔄 Ronda ${round + 1}</button>
          </div>
        </div>

        <div class="card-box scroll-box">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
            <h3 style="margin:0;">${historyRevealed ? "👁️" : "🔒"} Historial Anti-Tramposos (${called.length})</h3>
            ${historyRevealed && called.length > 0 ? `
              <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                <input id="loteria-hist-search" type="search" value="${historyQuery.replace(/"/g, "&quot;")}"
                  placeholder="🔍 Verificar carta o #..."
                  oninput="COPA.Loteria.filterHistoryDOM(this.value)"
                  style="padding:5px 10px;border-radius:8px;border:1px solid var(--border);background:rgba(0,0,0,0.28);color:#fff;font-size:0.82rem;max-width:190px;" />
                <button class="btn btn-xs btn-danger" onclick="COPA.Loteria.toggleHistory(false)">🙈 Cerrar</button>
              </div>
            ` : ""}
          </div>

          ${called.length === 0
            ? `<p class="subtitle-sm">Aún no sale ninguna carta en esta ronda.</p>`
            : !historyRevealed
              ? `<div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:24px 16px;border:1px dashed var(--border);border-radius:14px;background:rgba(0,0,0,0.18);">
                  <div style="font-size:3rem;margin-bottom:8px;">🙈</div>
                  <h4 style="margin:0 0 6px;color:var(--gold);">Pantalla Cerrada (Modo Anti-Despistados)</h4>
                  <p class="subtitle-sm" style="max-width:340px;margin:0 0 14px;">
                    Las <strong>${called.length}</strong> cartas cantadas están ocultas para que nadie se ponga al corriente sin poner atención.
                  </p>
                  <button class="btn btn-outline" onclick="COPA.Loteria.toggleHistory(true)">
                    👁️ Abrir Historial (Solo Anfitrión)
                  </button>
                  <div style="font-size:0.74rem;color:var(--muted);margin-top:8px;">Pausa el Auto-Cantor al abrir y se cierra solo al cantar la siguiente carta.</div>
                </div>`
              : `<p id="loteria-history-status" class="subtitle-sm" style="margin:0 0 8px;font-weight:700;">Toca cualquier carta cantada para repetir su voz.</p>
                 <div class="history-grid" id="loteria-history-grid">
                  ${called.map((id, idx) => {
                    const c = COPA.getCardById(id);
                    const code = COPA.cardCode(c);
                    const turnNum = called.length - idx;
                    const searchKey = normText(`${c.name} ${code} ${id} ${c.slug}`);
                    const hide = qNorm && !searchKey.includes(qNorm) ? 'style="display:none;"' : "";
                    return `
                      <div class="hist-chip" ${hide} data-search="${searchKey}" title="Turno ${turnNum}° — ${c.name} (clic para oír)" onclick="COPA.Loteria.playHistoryCard(${id})" style="cursor:pointer;">
                        <img src="${COPA.cardImgSrc(id)}" onerror="COPA.handleCardImgError(this, ${id})" alt="${c.name}">
                        <span>${turnNum}° · ${code}</span>
                      </div>
                    `;
                  }).join("")}
                </div>`
          }
        </div>
      </div>
    `;
    if (historyRevealed && historyQuery.trim()) filterHistoryDOM(historyQuery);
  }

  function setMobileRound(delta) {
    if (markedSet.size > 0 && !confirm("Cambiar de ronda quitará tus frijolitos actuales. ¿Continuar?")) return;
    mobileRound = Math.max(1, mobileRound + delta);
    markedSet.clear();
    COPA.Audio.playSfx("click");
    renderMobile();
  }

  function setMobileBoardSlot(slot) {
    const next = Math.max(1, Math.min(6, Number(slot) || 1));
    if (next === mobileBoardSlot) return;
    if (markedSet.size > 0 && !confirm("Ya tienes frijolitos puestos. ¿Seguro que quieres cambiar a otra tabla?")) {
      renderMobile();
      return;
    }
    mobileBoardSlot = next;
    markedSet.clear();
    COPA.Audio.playSfx("click");
    renderMobile();
  }

  function setMobileDeckMode(mode, silent = false) {
    const next = mode === "base" ? "base" : "bonus31";
    if (next === mobileDeckMode) return;
    if (!silent && markedSet.size > 0 && !confirm("Cambiar de mazo quitará tus frijolitos actuales. ¿Continuar?")) {
      renderMobile();
      return;
    }
    mobileDeckMode = next;
    markedSet.clear();
    if (!silent) {
      COPA.Audio.playSfx("click");
      renderMobile();
    }
  }

  function clearBeans() {
    if (markedSet.size === 0) return;
    markedSet.clear();
    COPA.Audio.playSfx("click");
    renderMobile();
  }

  function toggleBean(cardId) {
    if (markedSet.has(cardId)) markedSet.delete(cardId);
    else markedSet.add(cardId);
    COPA.Audio.playSfx("bean");
    renderMobile();
  }

  function shoutLoteria() {
    if (markedSet.size < 16) return;
    COPA.Audio.playSfx("fanfare");
    const player = COPA.App.getCurrentPlayer();
    const room = COPA.App.getRoom();
    const deckLabel = mobileDeckMode === "bonus31" ? "Ed. 31 (81)" : "Base (54)";
    COPA.App.openEventModal({
      badge: "📣 ¡GRITO DE LOTERÍA!",
      title: `¡${player.name} llenó su tabla!`,
      desc: `Dile a Javi estos datos para revisión en el VAR:<br><br><strong>Sala:</strong> ${room} &nbsp;|&nbsp; <strong>Ronda:</strong> ${mobileRound} &nbsp;|&nbsp; <strong>Tabla:</strong> #${mobileBoardSlot}<br><strong>Mazo:</strong> ${deckLabel} &nbsp;|&nbsp; <strong>Frijolitos:</strong> 16 / 16 ✅`,
    });
  }

  function renderMobile() {
    const el = document.getElementById("mtab-loteria");
    const player = COPA.App.getCurrentPlayer();
    if (!el || !player) return;
    const room = COPA.App.getRoom();
    const cards = getBoardCards(room, player.id, mobileRound, mobileBoardSlot, mobileDeckMode);
    const remaining = 16 - markedSet.size;
    const ready = remaining === 0;

    el.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;margin-bottom:6px;gap:6px;">
        <div>
          <strong style="color:var(--gold);">Tabla #${mobileBoardSlot} (${markedSet.size}/16)</strong>
          <div style="font-size:0.73rem;color:var(--muted);">Elige tabla y mazo antes de empezar</div>
        </div>
        <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;">
          <select class="select-input" style="width:auto;padding:4px 8px;font-size:0.76rem;text-transform:none;" onchange="COPA.Loteria.setMobileDeckMode(this.value)">
            <option value="bonus31" ${mobileDeckMode === "bonus31" ? "selected" : ""}>🎉 Ed. 31</option>
            <option value="base" ${mobileDeckMode === "base" ? "selected" : ""}>🎴 Base 54</option>
          </select>
          <select class="select-input" style="width:auto;padding:4px 8px;font-size:0.76rem;text-transform:none;" onchange="COPA.Loteria.setMobileBoardSlot(this.value)">
            ${[1, 2, 3, 4, 5, 6].map((n) => `<option value="${n}" ${n === mobileBoardSlot ? "selected" : ""}>Tabla ${n}</option>`).join("")}
          </select>
          <button class="btn btn-xs btn-outline" onclick="COPA.Loteria.setMobileRound(-1)">-</button>
          <span class="pill pill-gold">R${mobileRound}</span>
          <button class="btn btn-xs btn-outline" onclick="COPA.Loteria.setMobileRound(1)">+</button>
        </div>
      </div>

      <div class="mobile-board-4x4">
        ${cards.map((id) => {
          const c = COPA.getCardById(id);
          const isMarked = markedSet.has(id);
          return `
            <div class="m-card ${isMarked ? "marked" : ""}" onclick="COPA.Loteria.toggleBean(${id})">
              <img src="${COPA.cardImgSrc(id)}" onerror="COPA.handleCardImgError(this, ${id})" alt="${c.name}">
              <div class="m-card-name">${c.name}</div>
            </div>
          `;
        }).join("")}
      </div>

      <button class="btn btn-gold btn-lg" onclick="COPA.Loteria.shoutLoteria()" ${ready ? "" : "disabled"}>
        ${ready ? `📣 ¡GRITAR LOTERÍA! (Tabla #${mobileBoardSlot})` : `🫘 Faltan ${remaining} frijolito${remaining === 1 ? "" : "s"} para gritar`}
      </button>
      ${markedSet.size > 0 ? `
        <div class="text-center mt-12">
          <button class="btn btn-xs btn-outline" onclick="COPA.Loteria.clearBeans()">🧹 Quitar frijolitos</button>
        </div>
      ` : ""}
    `;
  }

  return {
    getDeckMode,
    setDeckMode,
    getBoardCards,
    getCalledCards: () => called.slice(),
    startNewRound,
    drawNext,
    repeatVoice,
    playHistoryCard,
    stopAuto,
    toggleAuto,
    setSpeed,
    toggleHistory,
    pauseForVar,
    filterHistoryDOM,
    renderHost,
    setMobileRound,
    setMobileBoardSlot,
    setMobileDeckMode,
    clearBeans,
    toggleBean,
    shoutLoteria,
    renderMobile,
  };
})();
