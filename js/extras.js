window.COPA = window.COPA || {};

COPA.Extras = (() => {
  let varPlayerId = "p01";
  let varBoardSlot = 1;
  let varMode = "llena";
  let impostorRevealed = false;
  let impostorAwarded = false;

  // Impostor móvil
  let mobileImpRound = 1;
  let mobileImpCount = 1;
  let mobileImpMode = "prima"; // "prima" | "clasico"

  // Probable / Secretos (TV)
  let partySubMode = "probable"; // "probable" | "boveda"
  let probableDeck = [];
  let probableIdx = 0;

  let vaultDeck = [];
  let vaultIdx = 0;
  let vaultRevealed = false;

  // Tablero de consenso / conteo de votos de mesa en TV
  let tallyVotes = {};

  // Voto bloqueado por número de pregunta en celular (no se puede cambiar)
  let mobileVoteRound = 1;

  // Cronómetro ascendente libre (hasta que se pause)
  let swSeconds = 0;
  let swRunning = false;
  let swInterval = null;

  function formatClock(sec) {
    const m = String(Math.floor(sec / 60)).padStart(2, "0");
    const s = String(sec % 60).padStart(2, "0");
    return `${m}:${s}`;
  }

  function updateAllStopwatchEls() {
    document.querySelectorAll(".stopwatch-readout").forEach((el) => {
      el.textContent = formatClock(swSeconds);
      el.classList.toggle("running", swRunning);
    });
    document.querySelectorAll(".sw-toggle-btn").forEach((btn) => {
      btn.textContent = swRunning ? "⏸ Pausar" : (swSeconds > 0 ? "▶ Reanudar" : "▶ Iniciar");
    });
  }

  function toggleStopwatch() {
    COPA.Audio.playSfx("click");
    if (swRunning) {
      swRunning = false;
      if (swInterval) { clearInterval(swInterval); swInterval = null; }
    } else {
      swRunning = true;
      swInterval = setInterval(() => {
        swSeconds += 1;
        updateAllStopwatchEls();
      }, 1000);
    }
    updateAllStopwatchEls();
  }

  function resetStopwatch() {
    swRunning = false;
    if (swInterval) { clearInterval(swInterval); swInterval = null; }
    swSeconds = 0;
    updateAllStopwatchEls();
  }

  function stopwatchHtml() {
    return `
      <div class="stopwatch-bar">
        <span style="font-size:0.82rem;">⏱️</span>
        <span class="stopwatch-readout ${swRunning ? "running" : ""}">${formatClock(swSeconds)}</span>
        <button class="btn btn-xs btn-teal sw-toggle-btn" onclick="COPA.Extras.toggleStopwatch()">
          ${swRunning ? "⏸ Pausar" : (swSeconds > 0 ? "▶ Reanudar" : "▶ Iniciar")}
        </button>
        <button class="btn btn-xs btn-outline" onclick="COPA.Extras.resetStopwatch()" title="Reiniciar cronómetro">🔄</button>
      </div>
    `;
  }

  // ---- VAR DETERMINISTA (CON SELECTOR DE TABLA 1..6, MAZO Y PUNTOS NIVELADOS) ----
  function checkVictory(board16, calledSet, mode) {
    const hit = board16.map((id) => calledSet.has(id));
    if (mode === "llena") return hit.every(Boolean);
    if (mode === "esquinas") return hit[0] && hit[3] && hit[12] && hit[15];
    const lines = [
      [0,1,2,3], [4,5,6,7], [8,9,10,11], [12,13,14,15],
      [0,4,8,12], [1,5,9,13], [2,6,10,14], [3,7,11,15],
      [0,5,10,15], [3,6,9,12],
    ];
    return lines.some((line) => line.every((idx) => hit[idx]));
  }

  function setVarPlayer(id) { varPlayerId = id; renderVar(); }
  function setVarBoardSlot(slot) { varBoardSlot = Math.max(1, Math.min(6, Number(slot) || 1)); renderVar(); }
  function setVarMode(mode) { varMode = mode; renderVar(); }

  function renderVar() {
    const el = document.getElementById("tab-var");
    if (!el) return;
    const room = COPA.App.getRoom();
    const round = COPA.Players.getState().loteriaRound || 1;
    const deckMode = COPA.Loteria.getDeckMode ? COPA.Loteria.getDeckMode() : "bonus31";
    const deckLabel = deckMode === "bonus31" ? "Ed. 31" : "Base 54";
    const calledSet = new Set(COPA.Loteria.getCalledCards());
    const board = COPA.Loteria.getBoardCards(room, varPlayerId, round, varBoardSlot, deckMode);
    const valid = checkVictory(board, calledSet, varMode);
    const hitsCount = board.filter((id) => calledSet.has(id)).length;
    const player = COPA.Players.getById(varPlayerId);
    const winPts = varMode === "llena" ? 25 : 15;

    el.innerHTML = `
      <div class="card-box scroll-box text-center">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
          <h2 style="margin:0;">📺 VAR Oficial (${room} • R${round} • Tabla #${varBoardSlot} • ${deckLabel})</h2>
          <div class="controls-row" style="margin:0;">
            <button class="btn btn-xs btn-outline" onclick="COPA.App.openHostTab('loteria')">◀ Volver a Lotería</button>
            <select class="select-input" style="width:auto;padding:6px 10px;font-size:0.84rem;text-transform:none;" onchange="COPA.Extras.setVarPlayer(this.value)">
              ${COPA.PLAYERS_CATALOG.map((p) => `<option value="${p.id}" ${p.id === varPlayerId ? "selected" : ""}>${p.name}</option>`).join("")}
            </select>
            <select class="select-input" style="width:auto;padding:6px 10px;font-size:0.84rem;text-transform:none;" onchange="COPA.Extras.setVarBoardSlot(this.value)">
              ${[1, 2, 3, 4, 5, 6].map((n) => `<option value="${n}" ${n === varBoardSlot ? "selected" : ""}>Tabla ${n}</option>`).join("")}
            </select>
            <select class="select-input" style="width:auto;padding:6px 10px;font-size:0.84rem;text-transform:none;" onchange="COPA.Extras.setVarMode(this.value)">
              <option value="llena" ${varMode === "llena" ? "selected" : ""}>Tabla Llena (16 · +25)</option>
              <option value="linea" ${varMode === "linea" ? "selected" : ""}>Línea (+15)</option>
              <option value="esquinas" ${varMode === "esquinas" ? "selected" : ""}>4 Esquinas (+15)</option>
            </select>
          </div>
        </div>

        <div style="display:flex;align-items:center;justify-content:center;gap:12px;flex-wrap:wrap;margin-bottom:8px;">
          <div style="padding:8px 14px;border-radius:10px;font-weight:800;background:${valid ? "rgba(0,184,148,0.22)" : "rgba(230,57,70,0.24)"};border:1px solid ${valid ? "var(--teal)" : "var(--crimson)"};">
            ${valid ? `✅ ¡LOTERÍA VÁLIDA para ${player.name} (Tabla #${varBoardSlot})! (${hitsCount}/16)` : `🚨 FALSO GRITO — Aún incompleta (${hitsCount}/16)`}
          </div>
          ${valid
            ? `<button class="btn btn-sm btn-gold" onclick="COPA.Audio.playSfx('fanfare');COPA.Extras.launchConfetti();COPA.Players.addPoints('${player.id}', ${winPts});">🏆 Validar (+${winPts} pts)</button>`
            : `<button class="btn btn-sm btn-danger" onclick="COPA.Players.addPoints('${player.id}', -10);COPA.Players.addMezcal('${player.id}', 1);">🥃 Castigo (-10 pts y +1 Mezcal)</button>`}
        </div>

        <div style="overflow-y:auto;flex:1;">
          <div class="var-board-grid">
            ${board.map((id) => {
              const c = COPA.getCardById(id);
              const ok = calledSet.has(id);
              return `
                <div class="var-cell ${ok ? "called" : "missing"}" title="${c.name}">
                  <img src="${COPA.cardImgSrc(id)}" onerror="COPA.handleCardImgError(this, ${id})" alt="${c.name}">
                  <div class="var-tag">${ok ? "✅" : "❌"} ${COPA.cardCode(c)}</div>
                </div>
              `;
            }).join("")}
          </div>
        </div>
      </div>
    `;
  }

  // ---- EL IMPOSTOR (MODO PALABRA PRIMA + CLÁSICO + PUNTOS NIVELADOS) ----
  function computeImpostorRound(roomCode, round, count, mode = "prima") {
    const safeCount = Math.max(1, Math.min(2, Number(count) || 1));
    const safeMode = mode === "clasico" ? "clasico" : "prima";
    let word = "";
    let cousinWord = "";

    if (safeMode === "prima" && COPA.CONTENT.impostorCousinPairs && COPA.CONTENT.impostorCousinPairs.length > 0) {
      const pairs = COPA.Net.seededShuffle(COPA.CONTENT.impostorCousinPairs, `IMP_PRIMA::${roomCode}`);
      const pair = pairs[(Math.max(1, round) - 1) % pairs.length];
      const flip = (COPA.Net.hashString(`IMP_FLIP::${roomCode}::R${round}`) & 1) === 1;
      word = flip ? pair[1] : pair[0];
      cousinWord = flip ? pair[0] : pair[1];
    } else {
      const words = COPA.Net.seededShuffle(COPA.CONTENT.impostorWords, `IMP_W::${roomCode}`);
      word = words[(Math.max(1, round) - 1) % words.length];
    }

    const shuffledPlayers = COPA.Net.seededShuffle(
      COPA.PLAYERS_CATALOG.map((p) => p.id),
      `IMP_P::${roomCode}::R${round}::C${safeCount}::${safeMode}`
    );
    const impostors = shuffledPlayers.slice(0, safeCount);
    return { word, cousinWord, impostors, count: safeCount, mode: safeMode };
  }

  function unlockImpostorHost() {
    COPA.Players.setGameUnlocked("impostor", true);
    COPA.Audio.playSfx("unlock");
    COPA.App.refreshHostNavLocks();
    renderImpostorHost();
  }

  function changeHostImpostorRound(delta) {
    const st = COPA.Players.getState();
    st.impostorRound = Math.max(1, (st.impostorRound || 1) + delta);
    impostorRevealed = false;
    impostorAwarded = false;
    resetStopwatch();
    COPA.Players.persist();
    COPA.Audio.playSfx("click");
    renderImpostorHost();
  }

  function setImpostorCount(n) {
    const st = COPA.Players.getState();
    st.impostorCount = Math.max(1, Math.min(2, Number(n) || 1));
    impostorRevealed = false;
    impostorAwarded = false;
    COPA.Players.persist();
    COPA.Audio.playSfx("click");
    renderImpostorHost();
  }

  function setImpostorMode(mode) {
    const st = COPA.Players.getState();
    st.impostorMode = mode === "clasico" ? "clasico" : "prima";
    impostorRevealed = false;
    impostorAwarded = false;
    COPA.Players.persist();
    COPA.Audio.playSfx("click");
    renderImpostorHost();
  }

  function toggleRevealImpostor() {
    impostorRevealed = !impostorRevealed;
    if (impostorRevealed && swRunning) toggleStopwatch();
    COPA.Audio.playSfx(impostorRevealed ? "fanfare" : "click");
    renderImpostorHost();
  }

  function awardImpostorWin(winnerType) {
    if (impostorAwarded) return;
    const room = COPA.App.getRoom();
    const st = COPA.Players.getState();
    const round = st.impostorRound || 1;
    const count = st.impostorCount || 1;
    const mode = st.impostorMode || "prima";
    const data = computeImpostorRound(room, round, count, mode);

    if (winnerType === "impostor") {
      data.impostors.forEach((id) => COPA.Players.addPoints(id, 20));
    } else {
      COPA.PLAYERS_CATALOG.forEach((p) => {
        if (!data.impostors.includes(p.id)) COPA.Players.addPoints(p.id, 10);
      });
      data.impostors.forEach((id) => COPA.Players.addMezcal(id, 1));
    }
    impostorAwarded = true;
    COPA.Audio.playSfx("fanfare");
    launchConfetti();
    renderImpostorHost();
  }

  function renderImpostorHost() {
    const el = document.getElementById("tab-impostor");
    if (!el) return;

    if (!COPA.Players.isGameUnlocked("impostor")) {
      el.innerHTML = `
        <div class="card-box lock-stage">
          <div class="big-lock">🔒</div>
          <h2>Juego 3: El Impostor Familiar (Palabra Prima / Clásico)</h2>
          <p class="subtitle">Al desbloquear, dicta el código <strong>${COPA.CONFIG.UNLOCK_CODES.impostor}</strong> para que cada quien vea su palabra en su celular.</p>
          <button class="btn btn-gold btn-lg" onclick="COPA.Extras.unlockImpostorHost()">
            🔓 Desbloquear El Impostor
          </button>
        </div>
      `;
      return;
    }

    const room = COPA.App.getRoom();
    const st = COPA.Players.getState();
    const round = st.impostorRound || 1;
    const count = st.impostorCount || 1;
    const mode = st.impostorMode || "prima";
    const data = computeImpostorRound(room, round, count, mode);
    const impNames = data.impostors.map((id) => COPA.Players.getById(id).name).join(" y ");

    el.innerHTML = `
      <div class="card-box text-center" style="max-width:780px;margin:auto;width:100%;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
          <span class="badge-festive" style="margin:0;">🔑 Cód. Celulares: ${COPA.CONFIG.UNLOCK_CODES.impostor}</span>
          ${stopwatchHtml()}
          <span class="pill pill-teal">Ronda ${round} • ${mode === "prima" ? "🎭 Palabra Prima" : "🕵️ Clásico"}</span>
        </div>

        <h2>${mode === "prima" ? "🎭 Impostor: Palabra Prima" : "🕵️ El Impostor Clásico"}</h2>
        <p class="subtitle-sm">
          ${mode === "prima"
            ? "Todos ven una palabra, pero <strong>el impostor recibe una palabra prima/parecida sin saber que es el impostor</strong>. ¡A ver quién se delata!"
            : "Los inocentes ven la palabra en su celular. <strong>Los impostores NO ven ninguna palabra.</strong>"}
        </p>

        <div class="controls-row">
          <button class="btn btn-outline" onclick="COPA.Extras.changeHostImpostorRound(-1)">◀ Anterior</button>
          <span class="badge-festive" style="margin:0;padding:8px 16px;font-size:0.95rem;">RONDA ${round}</span>
          <button class="btn btn-gold" onclick="COPA.Extras.changeHostImpostorRound(1)">Siguiente ▶</button>
        </div>

        <div class="controls-row mt-12">
          <button class="btn btn-sm ${mode === "prima" ? "btn-gold" : "btn-outline"}" onclick="COPA.Extras.setImpostorMode('prima')">🎭 Palabra Prima</button>
          <button class="btn btn-sm ${mode === "clasico" ? "btn-gold" : "btn-outline"}" onclick="COPA.Extras.setImpostorMode('clasico')">🕵️ Clásico</button>
          <button class="btn btn-sm ${count === 1 ? "btn-magenta" : "btn-outline"}" onclick="COPA.Extras.setImpostorCount(1)">1 Impostor</button>
          <button class="btn btn-sm ${count === 2 ? "btn-magenta" : "btn-outline"}" onclick="COPA.Extras.setImpostorCount(2)">2 Impostores</button>
        </div>

        <div class="secret-box">
          ${impostorRevealed ? `
            <div style="color:var(--muted);font-size:0.85rem;">${mode === "prima" ? "Palabra Real (Inocentes):" : `Palabra Secreta de la Ronda ${round}:`}</div>
            <div class="secret-word">${data.word}</div>
            ${mode === "prima" ? `
              <div style="color:var(--muted);font-size:0.85rem;margin-top:8px;">Palabra Prima (Impostor):</div>
              <div style="font-size:1.35rem;font-weight:900;color:var(--gold);">${data.cousinWord}</div>
            ` : ""}
            <div style="color:var(--muted);font-size:0.85rem;margin-top:10px;">Impostor${count > 1 ? "es" : ""}:</div>
            <div class="secret-impostor">🕵️ ${impNames}</div>
          ` : `
            <div style="font-size:2.6rem;">🤫</div>
            <p class="subtitle-sm" style="margin:6px 0 0;">Oculto en la TV durante el debate de los 11 jugadores.</p>
          `}
        </div>

        <div class="controls-row" style="margin-bottom:0;">
          <button class="btn ${impostorRevealed ? "btn-outline" : "btn-danger"}" onclick="COPA.Extras.toggleRevealImpostor()">
            ${impostorRevealed ? "🙈 Volver a Ocultar" : "🚨 Revelar Palabra e Impostor(es)"}
          </button>
        </div>

        ${impostorRevealed ? `
          <div class="controls-row mt-12" style="margin-bottom:0;">
            ${impostorAwarded
              ? `<span class="pill pill-teal">✅ Puntos de la Ronda ${round} registrados en Marcador</span>`
              : `<button class="btn btn-sm btn-magenta" onclick="COPA.Extras.awardImpostorWin('impostor')">🕵️ Ganó Impostor (+20 pts c/u)</button>
                 <button class="btn btn-sm btn-teal" onclick="COPA.Extras.awardImpostorWin('inocentes')">🛡️ Ganan Inocentes (+10 pts y 🥃 al impostor)</button>`}
          </div>
        ` : ""}
      </div>
    `;
  }

  function changeMobileImpRound(delta) { mobileImpRound = Math.max(1, mobileImpRound + delta); COPA.Audio.playSfx("click"); renderImpostorMobile(); }
  function setMobileImpCount(n) { mobileImpCount = Math.max(1, Math.min(2, Number(n) || 1)); COPA.Audio.playSfx("click"); renderImpostorMobile(); }
  function setMobileImpMode(mode) { mobileImpMode = mode === "clasico" ? "clasico" : "prima"; COPA.Audio.playSfx("click"); renderImpostorMobile(); }

  function renderImpostorMobile() {
    const el = document.getElementById("mtab-impostor");
    const player = COPA.App.getCurrentPlayer();
    if (!el || !player) return;

    if (!COPA.App.isMobileGameUnlocked("impostor")) {
      el.innerHTML = `
        <div class="dice-stage">
          <div style="font-size:3rem;margin-bottom:8px;">🔒</div>
          <h3 style="color:var(--gold);margin-bottom:6px;">El Impostor Bloqueado</h3>
          <p class="subtitle-sm">Espera a que Javi active <strong>El Impostor</strong> en la TV y dicte el código.</p>
          <button id="btn-unlock-imp" class="btn btn-gold btn-lg">🔓 Ingresar Código</button>
        </div>
      `;
      document.getElementById("btn-unlock-imp").addEventListener("click", () => COPA.App.promptMobileUnlock("impostor"));
      return;
    }

    const room = COPA.App.getRoom();
    const { word, cousinWord, impostors, mode } = computeImpostorRound(room, mobileImpRound, mobileImpCount, mobileImpMode);
    const isImp = impostors.includes(player.id);

    el.innerHTML = `
      <div class="dice-stage">
        <span class="badge-festive">EL IMPOSTOR • ${mode === "prima" ? "PALABRA PRIMA" : "CLÁSICO"}</span>
        <div class="controls-row mt-12">
          <button class="btn btn-xs btn-outline" onclick="COPA.Extras.changeMobileImpRound(-1)">-</button>
          <span class="pill pill-gold">Ronda ${mobileImpRound}</span>
          <button class="btn btn-xs btn-outline" onclick="COPA.Extras.changeMobileImpRound(1)">+</button>
        </div>
        <div class="controls-row">
          <button class="btn btn-xs ${mobileImpMode === "prima" ? "btn-gold" : "btn-outline"}" onclick="COPA.Extras.setMobileImpMode('prima')">🎭 Prima</button>
          <button class="btn btn-xs ${mobileImpMode === "clasico" ? "btn-gold" : "btn-outline"}" onclick="COPA.Extras.setMobileImpMode('clasico')">🕵️ Clásico</button>
          <button class="btn btn-xs ${mobileImpCount === 1 ? "btn-magenta" : "btn-outline"}" onclick="COPA.Extras.setMobileImpCount(1)">1 Imp.</button>
          <button class="btn btn-xs ${mobileImpCount === 2 ? "btn-magenta" : "btn-outline"}" onclick="COPA.Extras.setMobileImpCount(2)">2 Imp.</button>
        </div>

        <div id="mobile-secret-box" class="secret-box">
          <div style="font-size:2.2rem;">🙈</div>
          <p class="subtitle-sm" style="margin:6px 0 0;">Mantén presionado el botón de abajo para ver tu ${mode === "prima" ? "palabra" : "rol"} sin que nadie mire.</p>
        </div>

        <button id="btn-hold-secret" class="btn btn-gold btn-lg">👁️ Mantener para ver mi ${mode === "prima" ? "Palabra" : "Rol"}</button>
      </div>
    `;

    const btn = document.getElementById("btn-hold-secret");
    const box = document.getElementById("mobile-secret-box");
    const show = (e) => {
      e.preventDefault();
      if (mode === "prima") {
        const myWord = isImp ? cousinWord : word;
        box.innerHTML = `
          <div style="font-size:0.8rem;color:var(--gold);font-weight:800;">🎭 TU PALABRA SECRETA:</div>
          <div class="secret-word">${myWord}</div>
          <p class="subtitle-sm" style="margin-top:6px;">Da una pista sutil. <strong>No sabes si tu palabra es la real o la prima.</strong></p>
        `;
      } else if (isImp) {
        box.innerHTML = `
          <div class="secret-impostor">🕵️ ¡ERES EL IMPOSTOR!</div>
          <p class="subtitle-sm" style="margin-top:8px;color:#ffd6df;">
            <strong>NO tienes palabra secreta.</strong><br>
            Escucha las pistas de los demás, disimula y evita que te descubran.
          </p>
        `;
      } else {
        box.innerHTML = `
          <div style="font-size:0.8rem;color:var(--teal);font-weight:800;">🎄 ERES INOCENTE • PALABRA SECRETA:</div>
          <div class="secret-word">${word}</div>
          <p class="subtitle-sm" style="margin-top:6px;">Da una pista sutil sin regalarle la palabra al impostor.</p>
        `;
      }
    };
    const hide = () => {
      box.innerHTML = `<div style="font-size:2.2rem;">🙈</div><p class="subtitle-sm" style="margin:6px 0 0;">Oculto. Mantén presionado para volver a ver.</p>`;
    };

    btn.addEventListener("pointerdown", show);
    btn.addEventListener("pointerup", hide);
    btn.addEventListener("pointerleave", hide);
    btn.addEventListener("pointercancel", hide);
  }

  // ---- ¿QUIÉN ES MÁS PROBABLE? + BÓVEDA DE SECRETOS (CON CONSENSO EN TV) ----
  function ensurePartyDecks() {
    if (probableDeck.length === 0) {
      probableDeck = COPA.Net.seededShuffle(COPA.CONTENT.mostLikely, `PROB::${COPA.App.getRoom()}`);
    }
    if (vaultDeck.length === 0) {
      vaultDeck = COPA.Net.seededShuffle(COPA.CONTENT.vaultSecrets, `VAULT::${COPA.App.getRoom()}`);
    }
  }

  function resetTally() {
    tallyVotes = {};
  }

  function addTallyVote(playerId) {
    tallyVotes[playerId] = (tallyVotes[playerId] || 0) + 1;
    const total = Object.values(tallyVotes).reduce((a, b) => a + b, 0);
    const nonZero = Object.values(tallyVotes).filter((v) => v > 0);
    if (total === COPA.PLAYERS_CATALOG.length && nonZero.length === 1) {
      COPA.Audio.playSfx("fanfare");
      launchConfetti();
    } else {
      COPA.Audio.playSfx("bean");
    }
    renderSecretosHost();
  }

  function clearTallyVotes() {
    resetTally();
    COPA.Audio.playSfx("click");
    renderSecretosHost();
  }

  function renderTallyBoardHtml() {
    const entries = COPA.PLAYERS_CATALOG.map((p) => ({
      ...p,
      votes: tallyVotes[p.id] || 0,
    }));
    const total = entries.reduce((sum, p) => sum + p.votes, 0);
    const maxVotes = Math.max(0, ...entries.map((p) => p.votes));
    const leaders = maxVotes > 0 ? entries.filter((p) => p.votes === maxVotes) : [];
    const isUnanimous = leaders.length === 1 && total >= 2 && leaders[0].votes === total;

    let bannerHtml = `<p class="subtitle-sm" style="margin:6px 0 0;">A la cuenta de 3, todos muestran su celular sellado y tú tocas aquí a los votados para ver si hubo consenso:</p>`;
    if (leaders.length === 1) {
      const win = leaders[0];
      bannerHtml = `
        <div class="consensus-banner ${isUnanimous ? "unanimous" : ""}">
          ${isUnanimous
            ? `🔥 ¡UNANIMIDAD TOTAL! Todos (${total}/${total}) votaron por ${win.name}`
            : `👑 Más votado: ${win.name} (${win.votes} de ${total} votos)`}
        </div>
        <div class="controls-row mt-12" style="margin-bottom:0;">
          <button class="btn btn-xs btn-gold" onclick="COPA.Players.addPoints('${win.id}', 10)">🏅 +10 pts a ${win.name}</button>
          <button class="btn btn-xs btn-magenta" onclick="COPA.Players.addMezcal('${win.id}', 1)">🥃 +1 Mezcal a ${win.name}</button>
        </div>
      `;
    } else if (leaders.length > 1) {
      const names = leaders.map((l) => l.name).join(" y ");
      bannerHtml = `
        <div class="consensus-banner">
          ⚖️ ¡EMPATE con ${maxVotes} votos c/u!: ${names}
        </div>
      `;
    }

    return `
      <div class="tally-panel">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">
          <strong style="font-size:0.84rem;color:var(--gold);">🗳️ Conteo de Mesa (${total} / ${COPA.PLAYERS_CATALOG.length} votos)</strong>
          ${total > 0 ? `<button class="btn btn-xs btn-outline" onclick="COPA.Extras.clearTallyVotes()">🧹 Limpiar votos</button>` : ""}
        </div>
        <div class="tally-grid">
          ${entries.map((p) => `
            <button type="button" class="tally-chip ${maxVotes > 0 && p.votes === maxVotes ? "leading" : ""}" onclick="COPA.Extras.addTallyVote('${p.id}')">
              <span class="tally-chip-left">
                <img class="avatar-sm" style="width:24px;height:24px;" src="${COPA.cardImgSrc(p.cardId)}" onerror="COPA.handleCardImgError(this, ${p.cardId})" alt="${p.short}">
                <span class="tally-chip-name">${p.name}</span>
              </span>
              <span class="tally-count">${p.votes}</span>
            </button>
          `).join("")}
        </div>
        ${bannerHtml}
      </div>
    `;
  }

  function unlockSecretosHost() {
    COPA.Players.setGameUnlocked("secretos", true);
    COPA.Audio.playSfx("unlock");
    COPA.App.refreshHostNavLocks();
    renderSecretosHost();
  }

  function setPartySubMode(mode) {
    partySubMode = mode;
    vaultRevealed = false;
    resetTally();
    resetStopwatch();
    COPA.Audio.playSfx("click");
    renderSecretosHost();
  }

  function moveProbable(delta) {
    ensurePartyDecks();
    probableIdx = (probableIdx + delta + probableDeck.length) % probableDeck.length;
    resetTally();
    resetStopwatch();
    COPA.Audio.playSfx("click");
    renderSecretosHost();
  }

  function shuffleProbable() {
    probableDeck = COPA.Net.seededShuffle(COPA.CONTENT.mostLikely, `PROB::${Date.now()}`);
    probableIdx = 0;
    resetTally();
    resetStopwatch();
    COPA.Audio.playSfx("dice");
    renderSecretosHost();
  }

  function moveVault(delta) {
    ensurePartyDecks();
    vaultIdx = (vaultIdx + delta + vaultDeck.length) % vaultDeck.length;
    vaultRevealed = false;
    resetTally();
    resetStopwatch();
    COPA.Audio.playSfx("click");
    renderSecretosHost();
  }

  function shuffleVault() {
    vaultDeck = COPA.Net.seededShuffle(COPA.CONTENT.vaultSecrets, `VAULT::${Date.now()}`);
    vaultIdx = 0;
    vaultRevealed = false;
    resetTally();
    resetStopwatch();
    COPA.Audio.playSfx("dice");
    renderSecretosHost();
  }

  function revealVaultAuthor() {
    vaultRevealed = true;
    if (swRunning) toggleStopwatch();
    COPA.Audio.playSfx("fanfare");
    launchConfetti();
    renderSecretosHost();
  }

  function renderSecretosHost() {
    const el = document.getElementById("tab-secretos");
    if (!el) return;

    if (!COPA.Players.isGameUnlocked("secretos")) {
      el.innerHTML = `
        <div class="card-box lock-stage">
          <div class="big-lock">🔒</div>
          <h2>Juego 4: ¿Quién es más probable? & Bóveda de Secretos</h2>
          <p class="subtitle">Ya están precargadas las <strong>${COPA.CONTENT.mostLikely.length} preguntas</strong> y <strong>${COPA.CONTENT.vaultSecrets.length} confesiones/anécdotas</strong> de la encuesta familiar. Código para celulares: <strong>${COPA.CONFIG.UNLOCK_CODES.secretos}</strong>.</p>
          <button class="btn btn-gold btn-lg" onclick="COPA.Extras.unlockSecretosHost()">
            🔓 Desbloquear Probable / Secretos
          </button>
        </div>
      `;
      return;
    }

    ensurePartyDecks();

    const headerBar = `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
        <div class="controls-row" style="margin:0;">
          <button class="btn btn-sm ${partySubMode === "probable" ? "btn-gold" : "btn-outline"}" onclick="COPA.Extras.setPartySubMode('probable')">
            🔥 ¿Quién es más probable? (${probableDeck.length})
          </button>
          <button class="btn btn-sm ${partySubMode === "boveda" ? "btn-magenta" : "btn-outline"}" onclick="COPA.Extras.setPartySubMode('boveda')">
            🤫 Bóveda de Secretos (${vaultDeck.length})
          </button>
        </div>
        ${stopwatchHtml()}
        <span class="badge-festive" style="margin:0;">🔑 Cód. Cel: ${COPA.CONFIG.UNLOCK_CODES.secretos}</span>
      </div>
    `;

    if (partySubMode === "probable") {
      const q = probableDeck[probableIdx];
      el.innerHTML = `
        <div class="card-box scroll-box text-center" style="max-width:980px;margin:auto;width:100%;">
          ${headerBar}
          <div style="overflow-y:auto;flex:1;padding-right:2px;">
            <span class="pill pill-teal">PREGUNTA #${probableIdx + 1} DE ${probableDeck.length}</span>

            <div class="secret-envelope">
              <div style="font-size:0.82rem;color:var(--gold);font-weight:900;margin-bottom:6px;">🔥 EN SU CELULAR: PONGAN PREGUNTA #${probableIdx + 1}, SELLEN SU VOTO Y MUESTREN A LA CUENTA DE 3</div>
              <div class="secret-quote">${q}</div>
            </div>

            ${renderTallyBoardHtml()}

            <div class="controls-row">
              <button class="btn btn-outline" onclick="COPA.Extras.moveProbable(-1)">◀ Anterior</button>
              <button class="btn btn-outline" onclick="COPA.Extras.shuffleProbable()">🔀 Barajar</button>
              <button class="btn btn-gold" onclick="COPA.Extras.moveProbable(1)">Siguiente Pregunta ▶</button>
            </div>
          </div>
        </div>
      `;
      return;
    }

    const item = vaultDeck[vaultIdx];
    const mappedPlayer = item.playerId ? COPA.Players.getById(item.playerId) : null;

    el.innerHTML = `
      <div class="card-box scroll-box text-center" style="max-width:980px;margin:auto;width:100%;">
        ${headerBar}
        <div style="overflow-y:auto;flex:1;padding-right:2px;">
          <span class="pill pill-gold">${item.cat} • #${vaultIdx + 1} DE ${vaultDeck.length}</span>

          <div class="secret-envelope">
            <div style="font-size:0.8rem;color:var(--gold);font-weight:900;margin-bottom:6px;">¿QUIÉN DE LA FAMILIA ESCRIBIÓ ESTO?</div>
            <div class="secret-quote">“${item.text}”</div>
          </div>

          ${vaultRevealed ? `
            <div style="display:flex;align-items:center;justify-content:center;gap:12px;background:rgba(0,184,148,0.18);border:2px solid var(--teal);border-radius:14px;padding:10px;margin:8px auto;max-width:460px;">
              ${mappedPlayer ? `<img class="avatar-sm" style="width:46px;height:46px;" src="${COPA.cardImgSrc(mappedPlayer.cardId)}" onerror="COPA.handleCardImgError(this, ${mappedPlayer.cardId})" alt="${item.author}">` : `<span style="font-size:2rem;">🎭</span>`}
              <div style="text-align:left;">
                <div style="font-size:0.76rem;color:var(--teal);font-weight:800;">¡EL AUTOR FUE...!</div>
                <strong style="font-size:1.25rem;color:var(--gold);">${item.author}</strong>
              </div>
            </div>
            ${mappedPlayer ? `
              <div class="controls-row">
                <button class="btn btn-sm btn-gold" onclick="COPA.Players.addPoints('${mappedPlayer.id}', 15)">🏆 +15 pts a ${item.author} (nadie le atinó)</button>
                <button class="btn btn-sm btn-magenta" onclick="COPA.Players.addMezcal('${mappedPlayer.id}', 1)">🥃 +1 Mezcal (lo cacharon)</button>
              </div>
            ` : ""}
          ` : `
            ${renderTallyBoardHtml()}
            <div class="controls-row">
              <button class="btn btn-gold" onclick="COPA.Extras.revealVaultAuthor()">🎯 Revelar de quién es</button>
            </div>
          `}

          <div class="controls-row mt-12">
            <button class="btn btn-outline" onclick="COPA.Extras.moveVault(-1)">◀ Anterior</button>
            <button class="btn btn-outline" onclick="COPA.Extras.shuffleVault()">🔀 Barajar</button>
            <button class="btn btn-magenta" onclick="COPA.Extras.moveVault(1)">Siguiente Secreto ▶</button>
          </div>
        </div>
      </div>
    `;
  }

  // ---- CELULAR: VOTO SELLADO PERMANENTE POR PREGUNTA (SIN CAMBIOS) ----
  function getVoteStorageKey() {
    const player = COPA.App.getCurrentPlayer();
    const pid = player ? player.id : "anon";
    return `copa_locked_votes_2026_${COPA.App.getRoom()}_${pid}`;
  }

  function loadLockedVotes() {
    try {
      return JSON.parse(localStorage.getItem(getVoteStorageKey()) || "{}");
    } catch (_) {
      return {};
    }
  }

  function saveLockedVote(roundNum, targetId) {
    const votes = loadLockedVotes();
    if (votes[roundNum]) return;
    votes[roundNum] = {
      targetId,
      time: new Date().toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
    };
    try {
      localStorage.setItem(getVoteStorageKey(), JSON.stringify(votes));
    } catch (_) {}
  }

  function pickMobileVote(playerId) {
    const votes = loadLockedVotes();
    if (votes[mobileVoteRound]) return;
    const target = COPA.Players.getById(playerId);
    if (!confirm(`¿Sellar tu voto por ${target.name} para la Pregunta #${mobileVoteRound}?\n\nUna vez sellado NO podrás cambiarlo.`)) {
      return;
    }
    saveLockedVote(mobileVoteRound, playerId);
    COPA.Audio.playSfx("unlock");
    renderSecretosMobile();
  }

  function changeMobileVoteRound(delta) {
    mobileVoteRound = Math.max(1, mobileVoteRound + delta);
    COPA.Audio.playSfx("click");
    renderSecretosMobile();
  }

  function renderSecretosMobile() {
    const el = document.getElementById("mtab-secretos");
    if (!el) return;

    if (!COPA.App.isMobileGameUnlocked("secretos")) {
      el.innerHTML = `
        <div class="dice-stage">
          <div style="font-size:3rem;margin-bottom:8px;">🔒</div>
          <h3 style="color:var(--gold);margin-bottom:6px;">Paleta de Voto Bloqueada</h3>
          <p class="subtitle-sm">Espera a que Javi active <strong>¿Quién es más probable? / Secretos</strong> en la TV y dicte el código.</p>
          <button id="btn-unlock-sec" class="btn btn-gold btn-lg">🔓 Ingresar Código</button>
        </div>
      `;
      document.getElementById("btn-unlock-sec").addEventListener("click", () => COPA.App.promptMobileUnlock("secretos"));
      return;
    }

    const votes = loadLockedVotes();
    const locked = votes[mobileVoteRound];

    if (locked) {
      const picked = COPA.Players.getById(locked.targetId);
      el.innerHTML = `
        <div class="vote-paddle-big">
          <span class="badge-festive">🗳️ PREGUNTA #${mobileVoteRound} • VOTO SELLADO</span>
          <img src="${COPA.cardImgSrc(picked.cardId)}" onerror="COPA.handleCardImgError(this, ${picked.cardId})" alt="${picked.name}">
          <h2 style="color:var(--gold);font-size:1.55rem;margin-bottom:6px;">${picked.name}</h2>
          <div class="vote-lock-stamp">🔒 Bloqueado a las ${locked.time} • Sin cambios</div>
          <p class="subtitle-sm">Voltea tu pantalla hacia la mesa a la cuenta de 3.</p>
          <div class="controls-row">
            ${mobileVoteRound > 1 ? `<button class="btn btn-sm btn-outline" onclick="COPA.Extras.changeMobileVoteRound(-1)">◀ #${mobileVoteRound - 1}</button>` : ""}
            <button class="btn btn-gold" onclick="COPA.Extras.changeMobileVoteRound(1)">Siguiente Pregunta (#${mobileVoteRound + 1}) ▶</button>
          </div>
        </div>
      `;
      return;
    }

    el.innerHTML = `
      <div>
        <div class="text-center" style="margin-bottom:8px;">
          <div class="controls-row" style="margin-bottom:6px;">
            <button class="btn btn-xs btn-outline" onclick="COPA.Extras.changeMobileVoteRound(-1)" ${mobileVoteRound <= 1 ? "disabled" : ""}>◀</button>
            <span class="pill pill-gold">PREGUNTA #${mobileVoteRound}</span>
            <button class="btn btn-xs btn-outline" onclick="COPA.Extras.changeMobileVoteRound(1)">▶</button>
          </div>
          <p class="subtitle-sm" style="margin-bottom:0;">Toca al culpable para <strong>sellar tu voto</strong> (no se puede cambiar):</p>
        </div>
        <div class="player-select-grid">
          ${COPA.PLAYERS_CATALOG.map((p) => `
            <div class="player-tile" onclick="COPA.Extras.pickMobileVote('${p.id}')">
              <img src="${COPA.cardImgSrc(p.cardId)}" onerror="COPA.handleCardImgError(this, ${p.cardId})" alt="${p.name}">
              <strong>${p.name}</strong>
            </div>
          `).join("")}
        </div>
      </div>
    `;
  }

  // ---- CEREMONIA FINAL & CONFETTI ----
  function unlockCeremoniaHost() {
    COPA.Players.setGameUnlocked("ceremonia", true);
    COPA.Audio.playSfx("fanfare");
    COPA.App.refreshHostNavLocks();
    renderCeremonia();
    launchConfetti();
  }

  function launchConfetti() {
    const layer = document.getElementById("confetti-layer");
    if (!layer) return;
    layer.innerHTML = "";
    const colors = ["#ffca3a", "#e63946", "#00b894", "#e91e63", "#00cec9", "#ffffff"];
    for (let i = 0; i < 75; i++) {
      const piece = document.createElement("div");
      piece.className = "confetti-piece";
      piece.style.left = `${Math.random() * 100}%`;
      piece.style.background = colors[i % colors.length];
      piece.style.animationDuration = `${2 + Math.random() * 2.4}s`;
      piece.style.animationDelay = `${Math.random() * 0.5}s`;
      layer.appendChild(piece);
    }
    setTimeout(() => { layer.innerHTML = ""; }, 5000);
  }

  function renderCeremonia() {
    const el = document.getElementById("tab-ceremonia");
    if (!el) return;

    if (!COPA.Players.isGameUnlocked("ceremonia")) {
      el.innerHTML = `
        <div class="card-box lock-stage">
          <div class="big-lock">🔒</div>
          <h2>👑 Ceremonia Final</h2>
          <p class="subtitle">Mantén el suspenso hasta terminar todos los juegos de la noche.</p>
          <button class="btn btn-gold btn-lg" onclick="COPA.Extras.unlockCeremoniaHost()">
            🏆 Abrir Gran Ceremonia de Premiación
          </button>
        </div>
      `;
      return;
    }

    const sorted = COPA.Players.getSortedByPoints();
    const top3 = [sorted[1], sorted[0], sorted[2]].filter(Boolean);
    const mezcalKing = [...sorted].sort((a, b) => b.mezcales - a.mezcales)[0];

    el.innerHTML = `
      <div class="card-box scroll-box text-center">
        <span class="badge-festive">GRAN FINAL • AÑO NUEVO 2026</span>
        <h2>👑 Ceremonia de Premiación</h2>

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

        <div style="background:rgba(255,202,58,0.14);border:1px solid var(--border);border-radius:12px;padding:10px;max-width:420px;margin:0 auto 12px;">
          <strong>🥃 Mezcalímetro de Oro:</strong> ${mezcalKing ? `${mezcalKing.name} (${mezcalKing.mezcales} tragos)` : "Sin registros"}
        </div>

        <div>
          <button class="btn btn-gold btn-lg" style="max-width:340px;" onclick="COPA.Audio.playSfx('fanfare');COPA.Extras.launchConfetti();">
            🎉 ¡Celebrar Campeón!
          </button>
        </div>
      </div>
    `;
  }

  return {
    toggleStopwatch,
    resetStopwatch,
    setVarPlayer,
    setVarBoardSlot,
    setVarMode,
    renderVar,
    unlockImpostorHost,
    changeHostImpostorRound,
    setImpostorCount,
    setImpostorMode,
    toggleRevealImpostor,
    awardImpostorWin,
    renderImpostorHost,
    changeMobileImpRound,
    setMobileImpCount,
    setMobileImpMode,
    renderImpostorMobile,
    unlockSecretosHost,
    setPartySubMode,
    addTallyVote,
    clearTallyVotes,
    moveProbable,
    shuffleProbable,
    moveVault,
    shuffleVault,
    revealVaultAuthor,
    renderSecretosHost,
    pickMobileVote,
    changeMobileVoteRound,
    renderSecretosMobile,
    unlockCeremoniaHost,
    launchConfetti,
    renderCeremonia,
  };
})();
