window.COPA = window.COPA || {};

COPA.Loteria = (() => {
  let deck = [];
  let called = [];
  let autoTimer = null;
  let autoIntervalMs = 6000;

  // Estado celular
  let mobileRound = 1;
  let markedSet = new Set();

  function getBoardCards(roomCode, playerId, round) {
    const ids = COPA.CARDS.map((c) => c.id);
    const seed = `LOTERIA::${roomCode}::${playerId}::R${round}`;
    return COPA.Net.seededShuffle(ids, seed).slice(0, 16);
  }

  function initHostDeck() {
    const room = COPA.App.getRoom();
    const round = COPA.Players.getState().loteriaRound || 1;
    const ids = COPA.CARDS.map((c) => c.id);
    deck = COPA.Net.seededShuffle(ids, `DECK::${room}::R${round}::${Date.now()}`);
    called = [];
    stopAuto();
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
    const nextId = deck.shift();
    called.unshift(nextId);
    COPA.Audio.playCard(nextId);
    renderHost();
    if (COPA.Extras) COPA.Extras.renderVar();
  }

  function repeatVoice() {
    if (called.length === 0) return;
    COPA.Audio.playCard(called[0]);
  }

  function stopAuto() {
    if (autoTimer) {
      clearInterval(autoTimer);
      autoTimer = null;
    }
  }

  function toggleAuto() {
    if (autoTimer) {
      stopAuto();
    } else {
      if (deck.length === 0) return;
      drawNext();
      autoTimer = setInterval(() => {
        if (deck.length === 0) {
          stopAuto();
          renderHost();
        } else {
          drawNext();
        }
      }, autoIntervalMs);
    }
    renderHost();
  }

  function setSpeed(ms) {
    autoIntervalMs = Number(ms);
    if (autoTimer) {
      stopAuto();
      toggleAuto();
    }
  }

  function renderHost() {
    const el = document.getElementById("tab-loteria");
    if (!el) return;
    if (deck.length === 0 && called.length === 0) initHostDeck();

    const round = COPA.Players.getState().loteriaRound || 1;
    const currentId = called[0] || null;
    const currentCard = currentId ? COPA.getCardById(currentId) : null;

    el.innerHTML = `
      <div class="panel-grid">
        <div class="card-box cantor-stage">
          <div style="display:flex;justify-content:space-between;width:100%;align-items:center;margin-bottom:6px;">
            <span class="badge-gold">RONDA ${round}</span>
            <span class="pill pill-dark">Cantadas: ${called.length} / 54</span>
          </div>

          <div class="cantor-frame">
            ${currentCard ? `
              <img src="${COPA.cardImgSrc(currentCard.id)}" onerror="COPA.handleCardImgError(this, ${currentCard.id})" alt="${currentCard.name}">
              <span class="cantor-num">#${COPA.pad2(currentCard.id)}</span>
            ` : `
              <div style="padding:20px;color:var(--muted);">
                <div style="font-size:3rem;">🎴</div>
                <p>Pulsa <strong>Cantar Carta</strong> para iniciar la Ronda ${round}</p>
              </div>
            `}
          </div>

          <h2 style="margin-bottom:6px;">${currentCard ? currentCard.name : "Listo para cantar"}</h2>
          <div class="cantor-phrase">${currentCard ? currentCard.phrase : "Asegúrate que todos los celulares estén en la Ronda " + round + "."}</div>

          <div class="controls-row">
            <button class="btn btn-gold" onclick="COPA.Loteria.drawNext()" ${deck.length === 0 ? "disabled" : ""}>
              🎙️ Cantar Carta
            </button>
            <button class="btn btn-outline" onclick="COPA.Loteria.repeatVoice()" ${!currentCard ? "disabled" : ""}>
              🔁 Repetir Voz
            </button>
            <button class="btn ${autoTimer ? "btn-danger" : "btn-green"}" onclick="COPA.Loteria.toggleAuto()">
              ${autoTimer ? "⏸ Pausar Auto" : "▶ Auto-Cantor"}
            </button>
          </div>

          <div class="controls-row">
            <select class="select-input" style="width:auto;padding:7px 10px;font-size:0.85rem;" onchange="COPA.Loteria.setSpeed(this.value)">
              <option value="4500" ${autoIntervalMs === 4500 ? "selected" : ""}>Rápido (4.5s)</option>
              <option value="6000" ${autoIntervalMs === 6000 ? "selected" : ""}>Normal (6s)</option>
              <option value="8500" ${autoIntervalMs === 8500 ? "selected" : ""}>Relajado (8.5s)</option>
            </select>
            <button class="btn btn-sm btn-outline" onclick="COPA.App.openHostTab('var')">📺 Revisar en VAR</button>
            <button class="btn btn-sm btn-outline" onclick="COPA.Loteria.startNewRound()">🔄 Nueva Ronda (${round + 1})</button>
          </div>
        </div>

        <div class="card-box">
          <h3>Historial de Cartas Cantadas (${called.length})</h3>
          ${called.length === 0
            ? `<p class="subtitle-sm">Aún no se canta ninguna carta en esta ronda.</p>`
            : `<div class="history-grid">
                ${called.map((id) => {
                  const c = COPA.getCardById(id);
                  return `
                    <div class="hist-chip" title="${c.name}">
                      <img src="${COPA.cardImgSrc(id)}" onerror="COPA.handleCardImgError(this, ${id})" alt="${c.name}">
                      <span>#${COPA.pad2(id)}</span>
                    </div>
                  `;
                }).join("")}
              </div>`
          }
        </div>
      </div>
    `;
  }

  // ---- CELULAR (TABLA 4x4 DETERMINISTA) ----
  function setMobileRound(delta) {
    mobileRound = Math.max(1, mobileRound + delta);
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
    COPA.Audio.playSfx("fanfare");
    const player = COPA.App.getCurrentPlayer();
    const room = COPA.App.getRoom();
    COPA.App.openEventModal({
      badge: "📣 ¡GRITO DE LOTERÍA!",
      title: `¡${player.name} gritó LOTERÍA!`,
      desc: `Muestra o dicta esto a Javi en la TV para el VAR:<br><br><strong>Sala:</strong> ${room} &nbsp;|&nbsp; <strong>Ronda:</strong> ${mobileRound} &nbsp;|&nbsp; <strong>Frijolitos puestos:</strong> ${markedSet.size}/16`,
    });
  }

  function renderMobile() {
    const el = document.getElementById("mtab-loteria");
    const player = COPA.App.getCurrentPlayer();
    if (!el || !player) return;
    const room = COPA.App.getRoom();
    const cards = getBoardCards(room, player.id, mobileRound);

    el.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
        <div>
          <strong style="color:var(--gold);">Tu Tabla 4×4</strong>
          <div style="font-size:0.78rem;color:var(--muted);">Toca cada carta para poner frijolito</div>
        </div>
        <div style="display:flex;align-items:center;gap:6px;">
          <button class="btn btn-xs btn-outline" onclick="COPA.Loteria.setMobileRound(-1)">-</button>
          <span class="pill pill-gold">Ronda ${mobileRound}</span>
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

      <button class="btn btn-gold btn-lg" onclick="COPA.Loteria.shoutLoteria()">
        📣 ¡LOTERÍA! (Pedir VAR)
      </button>
    `;
  }

  return {
    getBoardCards,
    getCalledCards: () => called.slice(),
    startNewRound,
    drawNext,
    repeatVoice,
    toggleAuto,
    setSpeed,
    renderHost,
    setMobileRound,
    toggleBean,
    shoutLoteria,
    renderMobile,
  };
})();
