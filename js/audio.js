window.COPA = window.COPA || {};

COPA.Audio = (() => {
  let muted = false;
  let currentCardAudio = null;
  let currentEventAudio = null;
  let eventDelayTimer = null;
  let audioCtx = null;
  const sfxCache = {};

  function getCtx() {
    if (!audioCtx && (window.AudioContext || window.webkitAudioContext)) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    return audioCtx;
  }

  function beepFallback(type) {
    try {
      const ctx = getCtx();
      if (!ctx) return;
      if (ctx.state === "suspended") ctx.resume();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const map = {
        click: [520, 0.06],
        bean: [320, 0.08],
        dice: [240, 0.14],
        ladder: [660, 0.25],
        snake: [190, 0.28],
        fanfare: [784, 0.35],
        mezcal: [880, 0.18],
        unlock: [600, 0.14],
      };
      const [freq, dur] = map[type] || [440, 0.1];
      osc.type = type === "snake" ? "sawtooth" : "triangle";
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + dur);
    } catch (_) {}
  }

  function playSfx(name) {
    if (muted) return;
    const src = `${COPA.CONFIG.AUDIO_SFX_PATH}${name}.mp3`;
    try {
      if (!sfxCache[name]) {
        sfxCache[name] = new Audio(src);
      }
      const a = sfxCache[name].cloneNode();
      a.volume = 0.85;
      a.play().catch(() => beepFallback(name));
    } catch (_) {
      beepFallback(name);
    }
  }

  function speakFallback(text, rate = 1.02) {
    if (muted || !("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "es-MX";
      u.rate = rate;
      window.speechSynthesis.speak(u);
    } catch (_) {}
  }

  function stopCard() {
    if (currentCardAudio) {
      currentCardAudio.pause();
      currentCardAudio.currentTime = 0;
      currentCardAudio = null;
    }
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }

  function stopEvent() {
    if (eventDelayTimer) {
      clearTimeout(eventDelayTimer);
      eventDelayTimer = null;
    }
    if (currentEventAudio) {
      currentEventAudio.pause();
      currentEventAudio.currentTime = 0;
      currentEventAudio = null;
    }
  }

  function playCard(cardId, opts = {}) {
    if (muted) return;
    stopCard();
    const card = COPA.getCardById(cardId);
    const v = COPA.assetVerQuery ? COPA.assetVerQuery() : "";
    const turbo = !!opts.turbo;
    const rate = Number(opts.rate) || 1.0;

    let src = "";
    if (card.bonusKey) {
      src = `${COPA.CONFIG.AUDIO_BONUS_PATH}${card.bonusKey}.mp3${v}`;
    } else if (turbo && COPA.CONFIG.AUDIO_CARDS_TURBO_PATH) {
      src = `${COPA.CONFIG.AUDIO_CARDS_TURBO_PATH}${COPA.pad2(card.id)}.mp3${v}`;
    } else {
      src = `${COPA.CONFIG.AUDIO_CARDS_PATH}${COPA.pad2(card.id)}.mp3${v}`;
    }

    const fallbackText = turbo ? card.name : card.phrase;
    const audio = new Audio(src);
    currentCardAudio = audio;
    audio.volume = 1.0;
    audio.playbackRate = rate;
    audio.onerror = () => speakFallback(fallbackText, rate);
    audio.play().catch(() => speakFallback(fallbackText, rate));
  }

  function playEvent(eventKey) {
    if (muted) return;
    const ev = COPA.EVENTS && COPA.EVENTS[eventKey];
    if (!ev || !ev.img || !COPA.CONFIG.AUDIO_EVENTS_PATH) return;
    stopEvent();
    const v = COPA.assetVerQuery ? COPA.assetVerQuery() : "";
    const src = `${COPA.CONFIG.AUDIO_EVENTS_PATH}${ev.img}.mp3${v}`;
    eventDelayTimer = setTimeout(() => {
      if (muted) return;
      const audio = new Audio(src);
      currentEventAudio = audio;
      audio.volume = 1.0;
      audio.play().catch(() => {});
    }, 180);
  }

  function toggleMute() {
    muted = !muted;
    if (muted) {
      stopCard();
      stopEvent();
    }
    return muted;
  }

  return {
    playSfx,
    playCard,
    playEvent,
    stopCard,
    stopEvent,
    toggleMute,
    isMuted: () => muted,
  };
})();
