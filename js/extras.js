window.COPA = window.COPA || {};

COPA.Extras = (() => {
  let varPlayerId = "p01";
  let varMode = "llena"; // llena | linea | esquinas
  let impostorRevealed = false;
  let mobileImpRound = 1;

  // ---- VAR DETERMINISTA ----
  function checkVictory(board16, calledSet, mode) {
    const hit = board16.map((id) => calledSet.has(id));
    if (mode === "llena") return hit.every(Boolean);
    if (mode === "esquinas") return hit[0] && hit[3] && hit[12] && hit[15];
    // linea: 4 filas, 4 columnas, 2 diagonales
    const lines = [
      [0,1,2,3], [4,5,6,7], [8,9,10,11], [12,13,14,15],
      [0,4,8,12], [1,5,9,13], [2,6,10,14], [3,7,11,15],
      [0,5,10,15], [3,6,9,12],
    ];
    return lines.some((line) => line.every((idx) => hit[idx]));
  }

  function setVarPlayer(id) {
    varPlayerId = id;
    renderVar();
  }

  function setVarMode(mode) {
    varMode = mode;
    renderVar();
  }

  function renderVar() {
    const el = document.getElementById("tab-var");
    if (!el) return;
    const room = COPA.App.getRoom();
    const round = COPA.Players.getState().loteriaRound || 1;
    const calledSet = new Set(COPA.Loteria.getCalledCards());
    const board = COPA.Loteria.getBoardCards(room, varPlayerId, round);
    const valid = checkVictory(board, calledSet, varMode);
    const hitsCount = board.filter((id) => calledSet.has(id)).length;
    const player = COPA.Players.getById(varPlayerId);

    el.innerHTML = `
      <div class="card-box text-center">
        <h2>📺 Revisión Oficial VAR (Lotería)</h2>
        <p class="subtitle-sm">Sala <strong>${room}</strong> • Ronda <strong>${round}</strong> • Cartas cantadas: ${calledSet.size}</p>

        <div class="controls-row">
          <select class="select-input" style="width:auto;" onchange="COPA.Extras.setVarPlayer(this.value)">
            ${COPA.PLAYERS_CATALOG.map((p) => `
              <option value="${p.id}" ${p.id === varPlayerId ? "selected" : ""}>${p.name}</option>
            `).join("")}
          </select>
          <select class="select-input" style="width:auto;" onchange="COPA.Extras.setVarMode(this.value)">
            <option value="llena" ${varMode === "llena" ? "selected" : ""}>Tabla Llena (16)</option>
            <option value="linea" ${varMode === "linea" ? "selected" : ""}>Línea (Fila/Col/Diag)</option>
            <option value="esquinas" ${varMode === "esquinas" ? "selected" : ""}>4 Esquinas</option>
          </select>
        </div>

        <div style="margin:12px auto;padding:12px;max-width:440px;border-radius:12px;font-weight:800;background:${valid ? "rgba(44,193,130,0.2)" : "rgba(235,77,75,0.2)"};border:1px solid ${valid ? "#2cc182" : "#eb4d4b"};">
          ${valid
            ? `✅ ¡LOTERÍA VÁLIDA para ${player.name}! (${hitsCount}/16 cantadas)`
            : `🚨 FALSO GRITO — Aún NO completa (${hitsCount}/16 cantadas)`}
        </div>

        <div class="controls-row">
          ${valid
            ? `<button class="btn btn-gold" onclick="COPA.Audio.playSfx('fanfare');COPA.Extras.launchConfetti();COPA.Players.addPoints('${player.id}', 30);">🏆 Validar y Dar +30 pts</button>`
            : `<button class="btn btn-danger" onclick="COPA.Players.addPoints('${player.id}', -10);COPA.Players.addMezcal('${player.id}', 1);">🥃 Castigo Falso Grito (-10 pts y +1 Mezcal)</button>`}
        </div>

        <div class="var-board-grid">
          ${board.map((id) => {
            const c = COPA.getCardById(id);
            const ok = calledSet.has(id);
            return `
              <div class="var-cell ${ok ? "called" : "missing"}">
                <img src="${COPA.cardImgSrc(id)}" onerror="COPA.handleCardImgError(this, ${id})" alt="${c.name}">
                <div class="var-tag">${ok ? "✅" : "❌"} #${COPA.pad2(id)}</div>
              </div>
            `;
          }).join("")}
        </div>
      </div>
    `;
  }

  // ---- EL IMPOSTOR (DETERMINISTA POR SALA + RONDA) ----
  function computeImpostorRound(roomCode, round, count = 1) {
    const words = COPA.Net.seededShuffle(COPA.CONTENT.impostorWords, `IMP_W::${roomCode}`);
    const word = words[(round - 1) % words.length];
    const shuffledPlayers = COPA.Net.seededShuffle(
      COPA.PLAYERS_CATALOG.map((p) => p.id),
      `IMP_P::${roomCode}::R${round}`
    );
    const impostors = shuffledPlayers.slice(0, count);
    return { word, impostors };
  }

  function changeHostImpostorRound(delta) {
    const st = COPA.Players.getState();
    st.impostorRound = Math.max(1, (st.impostorRound || 1) + delta);
    impostorRevealed = false;
    COPA.Players.persist();
    COPA.Audio.playSfx("click");
    renderImpostorHost();
  }

  function setImpostorCount(n) {
    const st = COPA.Players.getState();
    st.impostorCount = Number(n);
    impostorRevealed = false;
    COPA.Players.persist();
    renderImpostorHost();
  }

  function toggleRevealImpostor() {
    impostorRevealed = !impostorRevealed;
    COPA.Audio.playSfx(impostorRevealed ? "fanfare" : "click");
    renderImpostorHost();
  }

  function renderImpostorHost() {
    const el = document.getElementById("tab-impostor");
    if (!el) return;
    const room = COPA.App.getRoom();
    const st = COPA.Players.getState();
    const round = st.impostorRound || 1;
    const count = st.impostorCount || 1;
    const data = computeImpostorRound(room, round, count);
    const impNames = data.impostors.map((id) => COPA.Players.getById(id).name).join(", ");

    el.innerHTML = `
      <div class="card-box text-center" style="max-width:720px;margin:0 auto;">
        <h2>🕵️ El Impostor Familiar</h2>
        <p class="subtitle-sm">Dile a todos que abran <strong>Mi Rol</strong> en su celular y pongan la <strong>Ronda ${round}</strong>.</p>

        <div class="controls-row">
          <button class="btn btn-outline" onclick="COPA.Extras.changeHostImpostorRound(-1)">◀ Ronda Anterior</button>
          <span class="badge-gold" style="margin:0;padding:8px 16px;">RONDA ${round}</span>
          <button class="btn btn-gold" onclick="COPA.Extras.changeHostImpostorRound(1)">Siguiente Ronda ▶</button>
        </div>

        <div class="controls-row mt-12">
          <label style="font-size:0.88rem;color:var(--muted);">Impostores:</label>
          <button class="btn btn-xs ${count === 1 ? "btn-gold" : "btn-outline"}" onclick="COPA.Extras.setImpostorCount(1)">1 Impostor</button>
          <button class="btn btn-xs ${count === 2 ? "btn-gold" : "btn-outline"}" onclick="COPA.Extras.setImpostorCount(2)">2 Impostores</button>
        </div>

        <div class="secret-box">
          ${impostorRevealed ? `
            <div style="color:var(--muted);font-size:0.85rem;">Palabra Secreta:</div>
            <div class="secret-word">${data.word}</div>
            <div style="color:var(--muted);font-size:0.85rem;margin-top:10px;">Impostor(es):</div>
            <div class="secret-impostor">🕵️ ${impNames}</div>
          ` : `
            <div style="font-size:2.4rem;">🤫</div>
            <p class="subtitle-sm" style="margin:6px 0 0;">Oculto en la TV para que nadie haga trampa.</p>
          `}
        </div>

        <button class="btn ${impostorRevealed ? "btn-outline" : "btn-danger"}" onclick="COPA.Extras.toggleRevealImpostor()">
          ${impostorRevealed ? "🙈 Ocultar de nuevo" : "🚨 Revelar Palabra e Impostor"}
        </button>
      </div>
    `;
  }

  function changeMobileImpRound(delta) {
    mobileImpRound = Math.max(1, mobileImpRound + delta);
    COPA.Audio.playSfx("click");
    renderImpostorMobile();
  }

  function renderImpostorMobile() {
    const el = document.getElementById("mtab-impostor");
    const player = COPA.App.getCurrentPlayer();
    if (!el || !player) return;
    const room = COPA.App.getRoom();
    const { word, impostors } = computeImpostorRound(room, mobileImpRound, 1);
    const isImp = impostors.includes(player.id);

    el.innerHTML = `
      <div class="dice-stage">
        <span class="badge-gold">EL IMPOSTOR • MODO SECRETO</span>
        <div class="controls-row mt-12">
          <button class="btn btn-xs btn-outline" onclick="COPA.Extras.changeMobileImpRound(-1)">-</button>
          <span class="pill pill-gold">Ronda ${mobileImpRound}</span>
          <button class="btn btn-xs btn-outline" onclick="COPA.Extras.changeMobileImpRound(1)">+</button>
        </div>

        <div id="mobile-secret-box" class="secret-box">
          <div style="font-size:2rem;">🙈</div>
          <p class="subtitle-sm" style="margin:6px 0 0;">Mantén presionado el botón de abajo para ver tu rol.</p>
        </div>

        <button id="btn-hold-secret" class="btn btn-gold btn-lg">
          👁️ Mantener para ver mi Rol
        </button>
      </div>
    `;

    const btn = document.getElementById("btn-hold-secret");
    const box = document.getElementById("mobile-secret-box");
    const show = (e) => {
      e.preventDefault();
      box.innerHTML = isImp
        ? `<div class="secret-impostor">🕵️ ERES EL IMPOSTOR</div><p class="subtitle-sm" style="margin-top:6px;">Disimula y trata de adivinar la palabra sin que te descubran.</p>`
        : `<div style="font-size:0.8rem;color:var(--muted);">La palabra secreta es:</div><div class="secret-word">${word}</div><p class="subtitle-sm" style="margin-top:6px;">Da una pista sutil sin regalar la palabra.</p>`;
    };
    const hide = () => {
      box.innerHTML = `<div style="font-size:2rem;">🙈</div><p class="subtitle-sm" style="margin:6px 0 0;">Oculto. Mantén presionado para volver a ver.</p>`;
    };

    btn.addEventListener("pointerdown", show);
    btn.addEventListener("pointerup", hide);
    btn.addEventListener("pointerleave", hide);
    btn.addEventListener("pointercancel", hide);
  }

  // ---- CEREMONIA FINAL & CONFETTI ----
  function launchConfetti() {
    const layer = document.getElementById("confetti-layer");
    if (!layer) return;
    layer.innerHTML = "";
    const colors = ["#f5c542", "#d9383a", "#2cc182", "#ffffff", "#ff9f43"];
    for (let i = 0; i < 65; i++) {
      const piece = document.createElement("div");
      piece.className = "confetti-piece";
      piece.style.left = `${Math.random() * 100}%`;
      piece.style.background = colors[i % colors.length];
      piece.style.animationDuration = `${2 + Math.random() * 2.5}s`;
      piece.style.animationDelay = `${Math.random() * 0.6}s`;
      layer.appendChild(piece);
    }
    setTimeout(() => { layer.innerHTML = ""; }, 5000);
  }

  function renderCeremonia() {
    const el = document.getElementById("tab-ceremonia");
    if (!el) return;
    const sorted = COPA.Players.getSortedByPoints();
    const top3 = [sorted[1], sorted[0], sorted[2]].filter(Boolean);
    const mezcalKing = [...sorted].sort((a, b) => b.mezcales - a.mezcales)[0];

    el.innerHTML = `
      <div class="card-box text-center">
        <span class="badge-gold">GRAN FINAL • NOCHEBUENA 2026</span>
        <h2>👑 Ceremonia de Premiación</h2>
        <img src="${COPA.CONFIG.EVENTS_PATH}evt_campeon.webp" class="event-art" style="max-height:170px;" onerror="this.classList.add('hidden')" alt="Campeón">

        <div class="podium-grid">
          ${top3.map((p) => {
            const rank = sorted.indexOf(p) + 1;
            return `
              <div class="podium-card ${rank === 1 ? "first" : ""}">
                <div style="font-size:1.8rem;">${rank === 1 ? "🥇" : rank === 2 ? "🥈" : "🥉"}</div>
                <img src="${COPA.cardImgSrc(p.cardId)}" onerror="COPA.handleCardImgError(this, ${p.cardId})" alt="${p.name}">
                <h3>${p.name}</h3>
                <div style="font-size:1.25rem;font-weight:900;color:var(--gold);">${p.points} pts</div>
              </div>
            `;
          }).join("")}
        </div>

        <div style="background:rgba(245,197,66,0.12);border:1px solid var(--border);border-radius:12px;padding:12px;max-width:420px;margin:0 auto 14px;">
          <strong>🥃 Premio Mezcalímetro de Oro:</strong><br>
          ${mezcalKing ? `${mezcalKing.name} (${mezcalKing.mezcales} tragos)` : "Sin registros"}
        </div>

        <button class="btn btn-gold btn-lg" style="max-width:340px;" onclick="COPA.Audio.playSfx('fanfare');COPA.Extras.launchConfetti();">
          🎉 ¡Celebrar Campeón!
        </button>
      </div>
    `;
  }

  return {
    setVarPlayer,
    setVarMode,
    renderVar,
    changeHostImpostorRound,
    setImpostorCount,
    toggleRevealImpostor,
    renderImpostorHost,
    changeMobileImpRound,
    renderImpostorMobile,
    launchConfetti,
    renderCeremonia,
  };
})();
