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
              <option value="llena" ${varMode === "llena" ? "selected" : ""}>Tabla Llena (16)</option>
              <option value="linea" ${varMode === "linea" ? "selected" : ""}>Línea</option>
              <option value="esquinas" ${varMode === "esquinas" ? "selected" : ""}>4 Esquinas</option>
            </select>
          </div>
        </div>

        <div style="display:flex;align-items:center;justify-content:center;gap:12px;flex-wrap:wrap;margin-bottom:8px;">
          <div style="padding:8px 14px;border-radius:10px;font-weight:800;background:${valid ? "rgba(0,184,148,0.22)" : "rgba(230,57,70,0.24)"};border:1px solid ${valid ? "var(--teal)" : "var(--crimson)"};">
            ${valid ? `✅ ¡LOTERÍA VÁLIDA para ${player.name} (Tabla #${varBoardSlot})! (${hitsCount}/16)` : `🚨 FALSO GRITO — Aún incompleta (${hitsCount}/16)`}
          </div>
          ${valid
            ? `<button class="btn btn-sm btn-gold" onclick="COPA.Audio.playSfx('fanfare');COPA.Extras.launchConfetti();COPA.Players.addPoints('${player.id}', 30);">🏆 Validar (+30 pts)</button>`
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
