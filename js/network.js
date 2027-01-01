window.COPA = window.COPA || {};

COPA.Net = (() => {
  const STORAGE_PREFIX = "copa_nochebuena_2026_";

  function getUrlParams() {
    const p = new URLSearchParams(window.location.search);
    const sala = (p.get("sala") || COPA.CONFIG.DEFAULT_ROOM).toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 10) || COPA.CONFIG.DEFAULT_ROOM;
    const rol = (p.get("rol") || "").toLowerCase();
    const unlock = (p.get("unlock") || "").toLowerCase();
    const mazo = (p.get("mazo") || "").toLowerCase();
    return { sala, rol, unlock, mazo };
  }

  function getJoinUrl(roomCode, autoUnlock = "", deckMode = "") {
    const base = `${window.location.origin}${window.location.pathname}`;
    let url = `${base}?sala=${encodeURIComponent(roomCode)}&rol=jugador`;
    if (autoUnlock) url += `&unlock=${encodeURIComponent(autoUnlock)}`;
    if (deckMode === "bonus31") url += `&mazo=31`;
    else if (deckMode === "base") url += `&mazo=base`;
    return url;
  }

  function hashString(str) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function seededShuffle(array, seedStr) {
    const arr = array.slice();
    const rng = mulberry32(hashString(seedStr));
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function loadState(roomCode) {
    try {
      const raw = localStorage.getItem(STORAGE_PREFIX + roomCode);
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  }

  function saveState(roomCode, data) {
    try {
      localStorage.setItem(STORAGE_PREFIX + roomCode, JSON.stringify(data));
    } catch (_) {}
    if (COPA.CONFIG.GAS_SYNC_URL) {
      fetch(COPA.CONFIG.GAS_SYNC_URL, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ room: roomCode, ts: Date.now(), state: data }),
      }).catch(() => {});
    }
  }

  function clearState(roomCode) {
    try {
      localStorage.removeItem(STORAGE_PREFIX + roomCode);
    } catch (_) {}
  }

  return {
    getUrlParams,
    getJoinUrl,
    hashString,
    mulberry32,
    seededShuffle,
    loadState,
    saveState,
    clearState,
  };
})();
