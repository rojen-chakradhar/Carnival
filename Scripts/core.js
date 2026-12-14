(() => {
  const KEY = "midnight-carnival-remake-state-v1";
  const TUTORIAL_SESSION = "midnight-carnival-tutorial-session";
  const defaults = {
    tutorialComplete: false,
    tutorialGames: { cups: false, cards: false, wheel: false, ducks: false },
    dial: 1,
    wins: 0,
    winsAtTen: 0,
    coins: 100,
    settings: { master: 80, music: 45, sfx: 70, reduceMotion: false }
  };

  function loadState() {
    let saved = {};
    try {
      const localValue = localStorage.getItem(KEY);
      if (localValue) saved = JSON.parse(localValue);
      else {
        const sessionValue = sessionStorage.getItem(KEY);
        if (sessionValue) saved = JSON.parse(sessionValue);
      }
    } catch (e) {
      try { saved = JSON.parse(sessionStorage.getItem(KEY) || "{}"); }
      catch (_) { saved = {}; }
    }
    const state = { ...defaults, ...saved };
    state.tutorialGames = { ...defaults.tutorialGames, ...(saved.tutorialGames || {}) };
    state.settings = { ...defaults.settings, ...(saved.settings || {}) };
    state.dial = Math.max(1, Math.min(11, Number(state.dial) || 1));
    state.coins = Math.max(0, Math.floor(Number(state.coins) || 0));
    state.wins = Math.max(0, Math.floor(Number(state.wins) || 0));
    state.winsAtTen = Math.max(0, Math.min(5, Math.floor(Number(state.winsAtTen) || 0)));
    return state;
  }

  const state = loadState();
  const save = () => {
    const value = JSON.stringify(state);
    try { localStorage.setItem(KEY, value); } catch (e) {}
    try { sessionStorage.setItem(KEY, value); } catch (e) {}
  };
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const go = file => { location.href = file; };
  const countTutorial = () => Object.values(state.tutorialGames).filter(Boolean).length;
  const setTutorialMode = () => {
    try { sessionStorage.setItem(TUTORIAL_SESSION, "1"); } catch (e) {}
  };
  const clearTutorialMode = () => {
    try { sessionStorage.removeItem(TUTORIAL_SESSION); } catch (e) {}
  };
  const isTutorial = () => {
    let forced = false;
    try { forced = sessionStorage.getItem(TUTORIAL_SESSION) === "1"; } catch (e) {}
    return !state.tutorialComplete || forced;
  };

  function updateHud() {
    $$('[data-dial]').forEach(el => el.textContent = state.dial);
    $$('[data-coins]').forEach(el => el.textContent = state.coins);
    $$('[data-wins]').forEach(el => el.textContent = state.wins);
    $$('[data-wins-at-ten]').forEach(el => el.textContent = state.winsAtTen);
  }

  function recordGame(game, won, payout = 0) {
    const practice = isTutorial();
    if (practice) {
      if (Object.prototype.hasOwnProperty.call(state.tutorialGames, game)) {
        state.tutorialGames[game] = true;
      }
      save();
      updateHud();
      return { practice: true, won: !!won, levelChanged: false, levelTenComplete: false, tutorialCount: countTutorial() };
    }

    state.coins = Math.max(0, state.coins + Math.max(0, Math.floor(Number(payout) || 0)));
    let levelChanged = false;
    let levelTenComplete = false;
    if (won) {
      state.wins += 1;
      if (state.dial < 10) {
        state.dial += 1;
        levelChanged = true;
      } else if (state.dial === 10) {
        state.winsAtTen = Math.min(5, state.winsAtTen + 1);
        if (state.winsAtTen === 5) {
          state.dial = 11;
          levelChanged = true;
          levelTenComplete = true;
        }
      }
    }
    save();
    updateHud();
    return { practice: false, won: !!won, levelChanged, levelTenComplete, tutorialCount: countTutorial(), winsAtTen: state.winsAtTen };
  }

  function finish(game, won, payout = 0, stake = 0, message = "") {
    const result = recordGame(game, won, payout);
    const params = new URLSearchParams({
      game,
      won: won ? "1" : "0",
      payout: String(Math.max(0, Number(payout) || 0)),
      stake: String(Math.max(0, Number(stake) || 0)),
      practice: result.practice ? "1" : "0",
      levelChanged: result.levelChanged ? "1" : "0",
      levelTenComplete: result.levelTenComplete ? "1" : "0",
      message: message || ""
    });
    go(`round-result.html?${params.toString()}`);
  }

  function playBlip(freq = 260, duration = 0.07) {
    const volume = (state.settings.master / 100) * (state.settings.sfx / 100);
    if (!volume) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const ctx = window.__midnightAudio || (window.__midnightAudio = new AC());
      if (ctx.state === "suspended") ctx.resume();
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();
      oscillator.type = "sine";
      oscillator.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.0001, volume * 0.025), ctx.currentTime + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
      oscillator.connect(gain).connect(ctx.destination);
      oscillator.start();
      oscillator.stop(ctx.currentTime + duration + 0.02);
    } catch (e) {}
  }

  function applyMotion() {
    document.documentElement.classList.toggle("reduce-motion", !!state.settings.reduceMotion);
  }

  function exitToTitle() {
    if (document.body?.dataset.page === "index") return;
    location.href = "index.html";
  }

  window.addEventListener("keydown", event => {
    if (event.key !== "Escape") return;
    const target = event.target;
    if (target && (target.matches("input, textarea, select") || target.isContentEditable)) return;
    event.preventDefault();
    exitToTitle();
  }, true);

  window.Carnival = {
    state, save, $, $$, go, countTutorial, isTutorial, setTutorialMode, clearTutorialMode,
    updateHud, recordGame, finish, playBlip, applyMotion, exitToTitle
  };
  updateHud();
  applyMotion();
  window.addEventListener("pageshow", updateHud);
})();