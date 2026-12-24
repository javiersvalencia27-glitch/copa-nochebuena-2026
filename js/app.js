window.COPA = window.COPA || {};

COPA.App = (() => {
  let roomCode = COPA.CONFIG.DEFAULT_ROOM;
  let currentPlayer = null;
  let pinCallback = null;

  function getRoom() { return roomCode; }
  function getCurrentPlayer() { return currentPlayer; }

  function showView(viewId) {
    ["view-landing", "view-host", "view-mobile"].forEach((id) => {
      document.getElementById(id).classList.toggle("hidden", id !== viewId);
    });
  }

  // ---- MODAL PIN (2412) ----
  function askPin(title, subtitle, onSuccess) {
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
    if (val === COPA.CONFIG.HOST_PIN) {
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
  function enterHostMode(room) {
    roomCode = (room || COPA.CONFIG.DEFAULT_ROOM).toUpperCase().replace(/[^A-Z0-9]/g, "") || COPA.CONFIG.DEFAULT_ROOM;
    COPA.Players.init(roomCode);
    document.getElementById("host-room-code").textContent = roomCode;
    showView("view-host");
    COPA.Loteria.renderHost();
    COPA.Serpientes.renderHost();
    COPA.Extras.renderImpostorHost();
    COPA.Players.renderScoreboard();
    COPA.Players.renderMezcalimetro();
    COPA.Extras.renderVar();
    COPA.Extras.renderCeremonia();
    openHostTab("loteria");
  }

  function openHostTab(tabName) {
    document.querySelectorAll("#host-nav .nav-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.tab === tabName);
    });
    document.querySelectorAll(".tab-panel").forEach((p) => {
      p.classList.toggle("active", p.id === `tab-${tabName}`);
    });
    if (tabName === "var") COPA.Extras.renderVar();
    if (tabName === "ceremonia") COPA.Extras.renderCeremonia();
  }

  function openQrModal() {
    const url = COPA.Net.getJoinUrl(roomCode);
    document.getElementById("qr-room-label").textContent = roomCode;
    document.getElementById("qr-url-text").value = url;
    document.getElementById("qr-img").src =
      `https://api.qrserver.com/v1/create-qr-code/?size=240x240&margin=10&data=${encodeURIComponent(url)}`;
    document.getElementById("modal-qr").classList.remove("hidden");
  }

  // ---- MODO JUGADOR (CELULAR PURO) ----
  function enterMobileMode(room) {
    roomCode = (room || COPA.CONFIG.DEFAULT_ROOM).toUpperCase().replace(/[^A-Z0-9]/g, "") || COPA.CONFIG.DEFAULT_ROOM;
    document.getElementById("mobile-room-badge").textContent = `Sala: ${roomCode}`;
    showView("view-mobile");
    renderMobilePlayerGrid();
    showMobileSelect();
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

  function selectMobilePlayer(playerId) {
    const player = COPA.Players.getById(playerId);
    const activate = () => {
      currentPlayer = player;
      document.getElementById("mobile-player-badge").textContent = `🎮 ${player.name}`;
      document.getElementById("btn-change-player").classList.remove("hidden");
      document.getElementById("mobile-select-screen").classList.add("hidden");
      document.getElementById("mobile-controller-screen").classList.remove("hidden");
      COPA.Loteria.renderMobile();
      COPA.Serpientes.renderMobile();
      COPA.Extras.renderImpostorMobile();
      openMobileTab("m-loteria");
    };

    if (player.locked) {
      askPin("Personaje Protegido 🔒", "Ingresa el PIN para jugar como Javier", activate);
    } else {
      COPA.Audio.playSfx("click");
      activate();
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
  }

  // ---- MODAL DE EVENTOS ----
  function openEventModal({ eventKey, badge, title, desc, actions = [] }) {
    const ev = eventKey ? COPA.EVENTS[eventKey] : null;
    document.getElementById("event-badge").textContent = badge || (ev ? ev.badge : "EVENTO");
    document.getElementById("event-title").textContent = title || (ev ? ev.title : "");
    document.getElementById("event-desc").innerHTML = desc || "";

    const imgEl = document.getElementById("event-img");
    if (ev && ev.img) {
      imgEl.src = `${COPA.CONFIG.EVENTS_PATH}${ev.img}`;
      imgEl.classList.remove("hidden");
      imgEl.onerror = () => imgEl.classList.add("hidden");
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
  }

  // ---- ARRANQUE ----
  function updateMuteButtons() {
    const m = COPA.Audio.isMuted();
    document.getElementById("btn-mute-host").textContent = m ? "🔇 Silencio" : "🔊 Audio ON";
    document.getElementById("btn-mute-mobile").textContent = m ? "🔇" : "🔊";
  }

  function bindEvents() {
    document.getElementById("btn-enter-host").onclick = () => {
      const room = document.getElementById("landing-room-input").value;
      askPin("Modo Anfitrión (TV)", "Solo Javi puede abrir el panel oficial", () => enterHostMode(room));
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
      COPA.Audio.stopCard();
      showView("view-landing");
    };

    document.getElementById("btn-mute-host").onclick = () => { COPA.Audio.toggleMute(); updateMuteButtons(); };
    document.getElementById("btn-mute-mobile").onclick = () => { COPA.Audio.toggleMute(); updateMuteButtons(); };
    document.getElementById("btn-change-player").onclick = showMobileSelect;
    document.getElementById("event-close").onclick = closeEventModal;
  }

  function init() {
    bindEvents();
    const { sala, rol } = COPA.Net.getUrlParams();
    document.getElementById("landing-room-input").value = sala;
    if (rol === "jugador") {
      enterMobileMode(sala);
    } else {
      showView("view-landing");
    }
  }

  document.addEventListener("DOMContentLoaded", init);

  return {
    getRoom,
    getCurrentPlayer,
    openHostTab,
    selectMobilePlayer,
    openEventModal,
    closeEventModal,
  };
})();
