window.COPA = window.COPA || {};

COPA.App = (() => {
  let roomCode = COPA.CONFIG.DEFAULT_ROOM;
  let currentPlayer = null;
  let activeHostTab = "loteria";
  let pinExpected = COPA.CONFIG.HOST_PIN;
  let pinCallback = null;
  let roomTapCount = 0;
  let roomTapTimer = null;

  const mobileUnlocked = {
    loteria: true,
    serpientes: false,
    impostor: false,
    secretos: false,
  };

  function getRoom() { return roomCode; }
  function getCurrentPlayer() { return currentPlayer; }
  function isMobileGameUnlocked(key) { return !!mobileUnlocked[key]; }
  function getLockedPlayerKey(room) { return `copa_locked_player_2026_${room}`; }

  function showView(viewId) {
    ["view-landing", "view-host", "view-mobile"].forEach((id) => {
      document.getElementById(id).classList.toggle("hidden", id !== viewId);
    });
  }

  function askCode(title, subtitle, expectedCode, onSuccess) {
    pinExpected = String(expectedCode);
    pinCallback = onSuccess;
    document.getElementById("pin-title").textContent = title;
    document.getElementById("pin-subtitle").textContent = subtitle;
    const input = document.getElementById("pin-input");
    input.value = "";
    document.getElementById("pin-error").classList.add("hidden");
    document.getElementById("modal-pin").classList.remove("hidden");
    setTimeout(() => input.focus(), 60);
  }

  function closePinModal() {
    document.getElementById("modal-pin").classList.add("hidden");
    pinCallback = null;
  }

  function submitPin() {
    const val = document.getElementById("pin-input").value.trim();
    if (val === pinExpected || val === COPA.CONFIG.HOST_PIN) {
      const cb = pinCallback;
      closePinModal();
      COPA.Audio.playSfx("unlock");
      if (cb) cb();
    } else {
      COPA.Audio.playSfx("snake");
      document.getElementById("pin-error").classList.remove("hidden");
    }
  }

  // ---- MODO HOST (TV) ----
  function refreshHostNavLocks() {
    const map = [
      ["serpientes", "nav-serpientes", "🐍 Serpientes 6×6",      "🔒 Serpientes 6×6"],
      ["impostor",   "nav-impostor",   "🕵️ Impostor",            "🔒 Impostor"],
      ["secretos",   "nav-secretos",   "🔥 Probable / Secretos", "🔒 Probable / Secretos"],
      ["ceremonia",  "nav-ceremonia",  "👑 Ceremonia",           "🔒 Ceremonia"],
    ];
    map.forEach(([key, id, openTxt, lockTxt]) => {
      const btn = document.getElementById(id);
      if (!btn) return;
      const open = COPA.Players.isGameUnlocked(key);
      btn.textContent = open ? openTxt : lockTxt;
      btn.classList.toggle("locked-tab", !open);
    });
  }

  function enterHostMode(room) {
    roomCode = (room || COPA.CONFIG.DEFAULT_ROOM).toUpperCase().replace(/[^A-Z0-9]/g, "") || COPA.CONFIG.DEFAULT_ROOM;
    COPA.Players.init(roomCode);
    document.getElementById("host-room-code").textContent = roomCode;
    showView("view-host");
    refreshHostNavLocks();
    COPA.Loteria.renderHost();
    COPA.Serpientes.renderHost();
    COPA.Extras.renderImpostorHost();
    COPA.Extras.renderSecretosHost();
    COPA.Players.renderScoreboard();
    COPA.Players.renderMezcalimetro();
    COPA.Extras.renderVar();
    COPA.Extras.renderCeremonia();
    openHostTab("loteria");
  }

  function openHostTab(tabName) {
    activeHostTab = tabName;
    document.querySelectorAll("#host-nav .nav-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.tab === tabName);
    });
    document.querySelectorAll(".tab-panel").forEach((p) => {
      p.classList.toggle("active", p.id === `tab-${tabName}`);
    });
    if (tabName === "serpientes") COPA.Serpientes.renderHost();
    if (tabName === "var") COPA.Extras.renderVar();
    if (tabName === "secretos") COPA.Extras.renderSecretosHost();
    if (tabName === "ceremonia") COPA.Extras.renderCeremonia();
  }

  function openQrModal() {
    const autoUnlock = ["serpientes", "impostor", "secretos"].includes(activeHostTab) ? activeHostTab : "";
    const deckMode = COPA.Loteria.getDeckMode ? COPA.Loteria.getDeckMode() : "bonus31";
    const url = COPA.Net.getJoinUrl(roomCode, autoUnlock, deckMode);
    document.getElementById("qr-room-label").textContent = roomCode;
    document.getElementById("qr-hint").textContent = autoUnlock
      ? `Este QR ya desbloquea automáticamente: ${autoUnlock.toUpperCase()}`
      : `QR de entrada general (Lotería ${deckMode === "bonus31" ? "Ed. 31" : "Base 54"})`;
    document.getElementById("qr-url-text").value = url;
    document.getElementById("qr-img").src =
      `https://api.qrserver.com/v1/create-qr-code/?size=240x240&margin=10&data=${encodeURIComponent(url)}`;
    document.getElementById("modal-qr").classList.remove("hidden");
  }

  // ---- MODO CELULAR (PERSONAJE FIJO CON DOBLE CONFIRMACIÓN) ----
  function refreshMobileNavLocks() {
    const bD = document.getElementById("mnav-dado");
    const bI = document.getElementById("mnav-impostor");
    const bS = document.getElementById("mnav-secretos");
    if (bD) bD.textContent = mobileUnlocked.serpientes ? "🎲 Dado" : "🔒 Dado";
    if (bI) bI.textContent = mobileUnlocked.impostor ? "🕵️ Rol" : "🔒 Rol";
    if (bS) bS.textContent = mobileUnlocked.secretos ? "🗳️ Votar" : "🔒 Votar";
  }

  function promptMobileUnlock(gameKey) {
    const code = COPA.CONFIG.UNLOCK_CODES[gameKey] || COPA.CONFIG.HOST_PIN;
    const labels = {
      serpientes: "Serpientes 6×6 (Dado)",
      impostor: "El Impostor",
      secretos: "¿Quién es más probable? / Secretos",
    };
    askCode(`Desbloquear ${labels[gameKey] || gameKey}`, "Escribe el código que Javi dictó en la TV", code, () => {
      mobileUnlocked[gameKey] = true;
      refreshMobileNavLocks();
      if (gameKey === "serpientes") COPA.Serpientes.renderMobile();
      if (gameKey === "impostor") COPA.Extras.renderImpostorMobile();
      if (gameKey === "secretos") COPA.Extras.renderSecretosMobile();
    });
  }

  function activateLockedPlayer(player, persistLock = true) {
    currentPlayer = player;
    if (persistLock) {
      try { localStorage.setItem(getLockedPlayerKey(roomCode), player.id); } catch (_) {}
    }
    if (player.locked) {
      mobileUnlocked.serpientes = true;
      mobileUnlocked.impostor = true;
      mobileUnlocked.secretos = true;
    }
    document.getElementById("mobile-player-badge").textContent = `🎮 ${player.name}`;
    document.getElementById("btn-change-player").classList.add("hidden");
    document.getElementById("mobile-select-screen").classList.add("hidden");
    document.getElementById("mobile-controller-screen").classList.remove("hidden");
    refreshMobileNavLocks();
    COPA.Loteria.renderMobile();
    COPA.Serpientes.renderMobile();
    COPA.Extras.renderImpostorMobile();
    COPA.Extras.renderSecretosMobile();
    openMobileTab("m-loteria");
  }

  function enterMobileMode(room, autoUnlock = "", mazo = "") {
    roomCode = (room || COPA.CONFIG.DEFAULT_ROOM).toUpperCase().replace(/[^A-Z0-9]/g, "") || COPA.CONFIG.DEFAULT_ROOM;
    if (["serpientes", "impostor", "secretos"].includes(autoUnlock)) {
      mobileUnlocked[autoUnlock] = true;
    }
    if (mazo === "base" && COPA.Loteria.setMobileDeckMode) {
      COPA.Loteria.setMobileDeckMode("base", true);
    } else if ((mazo === "31" || mazo === "bonus31") && COPA.Loteria.setMobileDeckMode) {
      COPA.Loteria.setMobileDeckMode("bonus31", true);
    }
    document.getElementById("mobile-room-badge").textContent = `Sala: ${roomCode}`;
    showView("view-mobile");
    renderMobilePlayerGrid();

    // Si este celular ya quedó asignado a un jugador en esta sala, entra directo sin poder cambiar
    let savedId = null;
    try { savedId = localStorage.getItem(getLockedPlayerKey(roomCode)); } catch (_) {}
    if (savedId && COPA.PLAYERS_CATALOG.some((p) => p.id === savedId)) {
      activateLockedPlayer(COPA.Players.getById(savedId), false);
    } else {
      showMobileSelect();
    }
  }

  function renderMobilePlayerGrid() {
    const grid = document.getElementById("mobile-player-grid");
    grid.innerHTML = COPA.PLAYERS_CATALOG.map((p) => `
      <div class="player-tile" onclick="COPA.App.selectMobilePlayer('${p.id}')">
        ${p.locked ? `<span class="lock-badge">🔒 PIN</span>` : ""}
        <img src="${COPA.cardImgSrc(p.cardId)}" onerror="COPA.handleCardImgError(this, ${p.cardId})" alt="${p.name}">
        <strong>${p.name}</strong>
        <small>${p.locked ? "Protegido (Javi)" : "Tocar para elegir"}</small>
      </div>
    `).join("");
  }

  function confirmTwiceAndActivate(player) {
    if (!confirm(`Confirmación 1 de 2:\n¿Estás seguro que eres ${player.name}?`)) return;
    if (!confirm(`Confirmación 2 de 2:\n¿De verdad estás seguro que eres ${player.name}?\n\nTu celular quedará fijo con este personaje toda la noche y no podrás cambiarlo.`)) return;
    COPA.Audio.playSfx("unlock");
    activateLockedPlayer(player, true);
  }

  function selectMobilePlayer(playerId) {
    const player = COPA.Players.getById(playerId);
    if (player.locked) {
      askCode("Personaje Protegido 🔒", "Ingresa el PIN de Javi", COPA.CONFIG.HOST_PIN, () => {
        confirmTwiceAndActivate(player);
      });
    } else {
      COPA.Audio.playSfx("click");
      confirmTwiceAndActivate(player);
    }
  }

  function showMobileSelect() {
    document.getElementById("mobile-select-screen").classList.remove("hidden");
    document.getElementById("mobile-controller-screen").classList.add("hidden");
    document.getElementById("btn-change-player").classList.add("hidden");
    document.getElementById("mobile-player-badge").textContent = "Elige tu personaje";
  }

  function openMobileTab(mtab) {
    document.querySelectorAll("#mobile-nav .mnav-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.mtab === mtab);
    });
    document.querySelectorAll(".mtab-panel").forEach((p) => {
      p.classList.toggle("active", p.id === `mtab-${mtab.replace("m-", "")}`);
    });
    if (mtab === "m-dado") COPA.Serpientes.renderMobile();
    if (mtab === "m-impostor") COPA.Extras.renderImpostorMobile();
    if (mtab === "m-secretos") COPA.Extras.renderSecretosMobile();
  }

  function openEventModal({ eventKey, badge, title, desc, actions = [] }) {
    const ev = eventKey ? COPA.EVENTS[eventKey] : null;
    document.getElementById("event-badge").textContent = badge || (ev ? ev.badge : "EVENTO");
    document.getElementById("event-title").textContent = title || (ev ? ev.title : "");
    document.getElementById("event-desc").innerHTML = desc || "";

    const imgEl = document.getElementById("event-img");
    if (ev && ev.img) {
      imgEl.src = COPA.eventImgSrc(eventKey);
      imgEl.classList.remove("hidden");
      imgEl.onerror = () => imgEl.classList.add("hidden");
      if (COPA.Audio.playEvent) COPA.Audio.playEvent(eventKey);
    } else {
      imgEl.classList.add("hidden");
    }

    const actWrap = document.getElementById("event-actions");
    actWrap.innerHTML = "";
    actions.forEach((a) => {
      const btn = document.createElement("button");
      btn.className = `btn ${a.cls || "btn-gold"}`;
      btn.textContent = a.label;
      btn.onclick = a.onClick;
      actWrap.appendChild(btn);
    });

    document.getElementById("modal-event").classList.remove("hidden");
  }

  function closeEventModal() {
    document.getElementById("modal-event").classList.add("hidden");
    if (COPA.Audio.stopEvent) COPA.Audio.stopEvent();
  }

  function updateMuteButtons() {
    const m = COPA.Audio.isMuted();
    document.getElementById("btn-mute-host").textContent = m ? "🔇 Silencio" : "🔊 Audio";
    document.getElementById("btn-mute-mobile").textContent = m ? "🔇" : "🔊";
  }

  function bindEvents() {
    document.getElementById("btn-enter-host").onclick = () => {
      const room = document.getElementById("landing-room-input").value;
      askCode("Modo Anfitrión (TV)", "Ingresa el PIN oficial de Javi", COPA.CONFIG.HOST_PIN, () => enterHostMode(room));
    };
    document.getElementById("btn-enter-mobile").onclick = () => {
      const room = document.getElementById("landing-room-input").value;
      enterMobileMode(room);
    };

    document.getElementById("pin-confirm").onclick = submitPin;
    document.getElementById("pin-cancel").onclick = closePinModal;
    document.getElementById("pin-input").addEventListener("keydown", (e) => {
      if (e.key === "Enter") submitPin();
    });

    document.querySelectorAll("#host-nav .nav-btn").forEach((b) => {
      b.onclick = () => { COPA.Audio.playSfx("click"); openHostTab(b.dataset.tab); };
    });
    document.querySelectorAll("#mobile-nav .mnav-btn").forEach((b) => {
      b.onclick = () => { COPA.Audio.playSfx("click"); openMobileTab(b.dataset.mtab); };
    });

    document.getElementById("btn-fullscreen").onclick = () => {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen?.().catch(() => {});
      } else {
        document.exitFullscreen?.().catch(() => {});
      }
    };

    document.getElementById("btn-tv-focus").onclick = () => {
      document.body.classList.toggle("tv-focus");
      const on = document.body.classList.contains("tv-focus");
      document.getElementById("btn-tv-focus").textContent = on ? "☰ Menú" : "🖥️ Foco";
    };

    document.getElementById("btn-show-qr").onclick = openQrModal;
    document.getElementById("qr-close").onclick = () => document.getElementById("modal-qr").classList.add("hidden");
    document.getElementById("qr-copy-btn").onclick = () => {
      const inp = document.getElementById("qr-url-text");
      inp.select();
      navigator.clipboard?.writeText(inp.value);
      COPA.Audio.playSfx("click");
      document.getElementById("qr-copy-btn").textContent = "✅ ¡Copiada!";
      setTimeout(() => { document.getElementById("qr-copy-btn").textContent = "📋 Copiar liga"; }, 1800);
    };

    document.getElementById("btn-edit-room").onclick = () => {
      const next = prompt("Nuevo código de sala (letras/números):", roomCode);
      if (next && next.trim()) enterHostMode(next.trim());
    };
    document.getElementById("btn-exit-host").onclick = () => {
      document.body.classList.remove("tv-focus");
      if (COPA.Loteria.stopAuto) COPA.Loteria.stopAuto();
      COPA.Audio.stopCard();
      if (COPA.Audio.stopEvent) COPA.Audio.stopEvent();
      showView("view-landing");
    };

    // Gesto secreto de emergencia para Javi: 5 toques en "Sala: NAVI26" desbloquea cambio de personaje con PIN
    document.getElementById("mobile-room-badge").onclick = () => {
      roomTapCount += 1;
      clearTimeout(roomTapTimer);
      roomTapTimer = setTimeout(() => { roomTapCount = 0; }, 1800);
      if (roomTapCount >= 5) {
        roomTapCount = 0;
        askCode("Desbloqueo de Emergencia (Javi)", "PIN para liberar el personaje de este celular", COPA.CONFIG.HOST_PIN, () => {
          try { localStorage.removeItem(getLockedPlayerKey(roomCode)); } catch (_) {}
          currentPlayer = null;
          showMobileSelect();
        });
      }
    };

    document.getElementById("btn-mute-host").onclick = () => { COPA.Audio.toggleMute(); updateMuteButtons(); };
    document.getElementById("btn-mute-mobile").onclick = () => { COPA.Audio.toggleMute(); updateMuteButtons(); };
    document.getElementById("event-close").onclick = closeEventModal;
  }

  function init() {
    bindEvents();
    const { sala, rol, unlock, mazo } = COPA.Net.getUrlParams();
    document.getElementById("landing-room-input").value = sala;
    if (rol === "jugador") {
      enterMobileMode(sala, unlock, mazo);
    } else {
      showView("view-landing");
    }
  }

  document.addEventListener("DOMContentLoaded", init);

  return {
    getRoom,
    getCurrentPlayer,
    isMobileGameUnlocked,
    promptMobileUnlock,
    refreshHostNavLocks,
    openHostTab,
    selectMobilePlayer,
    openEventModal,
    closeEventModal,
  };
})();
