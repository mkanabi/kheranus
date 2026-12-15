"use strict";

// Kheranus: Kurdish typing practice on Kurdish poetry.
// Poems are loaded on demand from data/ (built by tools/build-data.mjs).

(() => {
  const ZWNJ = "\u200C";

  // Round modes: seconds on the clock, or 0 for a free round that lasts
  // until the whole poem is typed.
  const MODES = { 15: "١٥ چرکە", 30: "٣٠ چرکە", 60: "١ خولەک", 120: "٢ خولەک", 0: "ئازاد: تا کۆتایی شیعر" };
  const DEFAULT_MODE = 60;
  const MODE_KEY = "kheranus.mode";

  // ---------------------------------------------------------------------
  // Keyboard layout (Central Kurdish). Each key: [code, lower, upper, opts]
  // code is KeyboardEvent.code, so presses are matched by physical key and
  // not by the label text. opts.label overrides what is shown on the key,
  // opts.flex is its width (1 = a letter key; each row adds up to 15).
  // ---------------------------------------------------------------------
  const LAYOUT = [
    [
      ["Backquote", "`", "~"], ["Digit1", "١", "!"], ["Digit2", "٢", "@"],
      ["Digit3", "٣", "#"], ["Digit4", "٤", "$"], ["Digit5", "٥", "٪"],
      ["Digit6", "٦", "^"], ["Digit7", "٧", "&"], ["Digit8", "٨", "*"],
      ["Digit9", "٩", ")"], ["Digit0", "٠", "("], ["Minus", "-", "_"], ["Equal", "=", "+"],
      ["Backspace", "", "", { label: "⌫", cls: "mod", flex: 2 }],
    ],
    [
      ["Tab", "", "", { label: "⇥", cls: "mod", flex: 1.5 }],
      ["KeyQ", "ق", ""], ["KeyW", "و", "", { upperLabel: "وو" }], ["KeyE", "ە", ""],
      ["KeyR", "ر", "ڕ"], ["KeyT", "ت", ""], ["KeyY", "ی", "ێ"], ["KeyU", "ئ", ""],
      ["KeyI", "ح", "ع"], ["KeyO", "ۆ", ""], ["KeyP", "پ", ""], ["BracketLeft", "]", "["],
      ["Backslash", "", "", { label: "", cls: "mod", flex: 2.5 }],
    ],
    [
      ["CapsLock", "", "", { label: "⇪", cls: "mod", flex: 1.75 }],
      ["KeyA", "ا", ""], ["KeyS", "س", "ش"], ["KeyD", "د", ""], ["KeyF", "ف", ""],
      ["KeyG", "گ", "غ"], ["KeyH", "ه", ZWNJ, { label: "هـ" }], ["KeyJ", "ژ", ""],
      ["KeyK", "ک", ""], ["KeyL", "ل", "ڵ"], ["Semicolon", "؛", ":"], ["Quote", "'", "\""],
      ["Enter", "", "", { label: "⏎", cls: "mod", flex: 2.25 }],
    ],
    [
      ["ShiftLeft", "", "", { label: "گۆڕە", cls: "mod shift", flex: 2.25 }],
      ["KeyZ", "ز", ""], ["KeyX", "خ", ""], ["KeyC", "ج", "چ"], ["KeyV", "ڤ", ""],
      ["KeyB", "ب", ""], ["KeyN", "ن", ""], ["KeyM", "م", ""], ["Comma", "،", ">"],
      ["Period", ".", "<"], ["Slash", "/", "؟"],
      ["ShiftRight", "", "", { label: "گۆڕە", cls: "mod shift", flex: 2.75 }],
    ],
    [
      ["ControlLeft", "", "", { label: "جڵەو", cls: "mod", flex: 1.5 }],
      ["AltLeft", "", "", { label: "فەرمان", cls: "mod", flex: 1.5 }],
      ["Space", " ", "", { label: "بۆشایی", cls: "spacebar", flex: 9 }],
      ["AltRight", "", "", { label: "ئەویدی", cls: "mod", flex: 1.5 }],
      ["ControlRight", "", "", { label: "دێڕگێڕ", cls: "mod", flex: 1.5 }],
    ],
  ];

  // Characters other keyboard layouts produce for the same letter.
  const FOLD = {
    "ھ": "ه", "ك": "ک", "ي": "ی", "ى": "ی",
    ",": "،", ";": "؛", "?": "؟", "%": "٪",
  };
  for (let d = 0; d <= 9; d++) {
    FOLD[String(d)] = String.fromCharCode(0x0660 + d);
    FOLD[String.fromCharCode(0x06F0 + d)] = String.fromCharCode(0x0660 + d);
  }
  const fold = (ch) => FOLD[ch] || ch;
  const WORD_END = /^[\s.،؟؛!:]?$/;

  function matches(expected, typed, next) {
    if (fold(typed) === fold(expected)) return true;
    // Old spelling writes a word-final ه where modern spelling has ە.
    return expected === "ه" && typed === "ە" && WORD_END.test(next || "");
  }

  // ---------------------------------------------------------------------
  // DOM
  // ---------------------------------------------------------------------
  const $ = (sel) => document.querySelector(sel);
  const typingBox = $(".typing-text");
  const typingText = $(".typing-text p");
  const inpField = $("#typingInput");
  const titleEl = $("#poemTitle");
  const authorEl = $("#authorElement");
  const timeTag = $("#statTime");
  const mistakeTag = $("#statMistakes");
  const wpmTag = $("#statWpm");
  const cpmTag = $("#statCpm");
  const accuracyTag = $("#statAccuracy");
  const timeBar = $("#timeBar");
  const timeStat = $(".stat-time");
  const mistakeStat = $(".stat-mistakes");

  // Numbers are shown in Kurdish digits, like the keyboard's number row.
  // (Done by hand: not every browser ships Intl data for "ckb".)
  const fmt = (n) => String(n).replace(/[0-9]/g, (d) => String.fromCharCode(0x0660 + Number(d)));

  // Phones and tablets without a mouse: the player types on the device's own
  // keyboard, which opens only when the field is tapped.
  const touch = matchMedia("(pointer: coarse)");
  const poemCard = $(".poem-card");
  const scrollHint = $("#scrollHint");
  const poemMeta = $("#poemMeta");
  const metaFull = $("#metaFull");
  const modeSelect = $("#modeChoice");
  const timeLabel = $("#statTimeLabel");
  const timeUnit = $("#statTimeUnit");
  const poetSelect = $("#poetChoice");
  const bookSelect = $("#bookChoice");
  const poemSelect = $("#poemChoice");

  // ---------------------------------------------------------------------
  // Keyboard
  // ---------------------------------------------------------------------
  const keysByCode = new Map();
  const keyForChar = new Map(); // char -> { key, shift }
  const typable = new Set([ZWNJ]);
  const shiftKeys = [];

  function buildKeyboard() {
    const board = $(".keyboard");
    board.textContent = "";
    for (const row of LAYOUT) {
      const rowEl = document.createElement("div");
      rowEl.className = "keyboard-row" + (row === LAYOUT[LAYOUT.length - 1] ? " bottom-row" : "");
      for (const [code, lower, upper, opts = {}] of row) {
        const el = document.createElement("div");
        el.className = "key" + (opts.cls ? " " + opts.cls : "");
        el.dataset.code = code;
        if (opts.flex) el.style.flexGrow = opts.flex;
        const wrap = document.createElement("span");
        const top = document.createElement("span");
        top.className = "top-letters";
        top.textContent = opts.upperLabel || (upper === ZWNJ ? "" : upper);
        const main = document.createElement("span");
        main.className = "main-letter";
        main.textContent = opts.label || lower;
        wrap.append(top, document.createElement("br"), main);
        el.append(wrap);
        rowEl.append(el);

        const key = { el, top, main, lower, upper, opts };
        keysByCode.set(code, key);
        if (code.startsWith("Shift")) shiftKeys.push(key);
        if (lower && !keyForChar.has(lower)) keyForChar.set(lower, { key, shift: false });
        if (upper && upper.length === 1 && !keyForChar.has(upper)) keyForChar.set(upper, { key, shift: true });
        if (lower) typable.add(lower);
        if (upper && upper.length === 1) typable.add(upper);
      }
      board.append(rowEl);
    }
  }

  function showShiftLabels(on) {
    for (const key of keysByCode.values()) {
      if (key.opts.label || !key.lower) continue;
      key.main.textContent = on && key.upper && key.upper !== ZWNJ ? key.upper : key.lower;
    }
  }

  function pressKey(code, down) {
    const key = keysByCode.get(code);
    if (key) key.el.classList.toggle("active", down);
    if (code === "ShiftLeft" || code === "ShiftRight") showShiftLabels(down);
  }

  function releaseAllKeys() {
    for (const key of keysByCode.values()) key.el.classList.remove("active");
    showShiftLabels(false);
  }

  let hinted = null;
  function updateHint() {
    if (hinted) {
      hinted.key.el.classList.remove("next", "highlightupper");
      hinted.key.top.classList.remove("highlight");
    }
    shiftKeys.forEach((k) => k.el.classList.remove("shift-hint"));
    const next = state.finished ? undefined : state.chars[state.index];
    hinted = next === undefined ? null : keyForChar.get(fold(next)) || null;
    for (const key of keysByCode.values()) key.el.classList.toggle("notnext", !!hinted && key !== hinted.key);
    if (hinted) hinted.key.el.classList.add("next");
    if (hinted && hinted.shift) {
      hinted.key.el.classList.add("highlightupper");
      hinted.key.top.classList.add("highlight");
      shiftKeys.forEach((k) => k.el.classList.remove("notnext"));
      shiftKeys.forEach((k) => k.el.classList.add("shift-hint"));
    }
  }

  // ---------------------------------------------------------------------
  // Game state
  // ---------------------------------------------------------------------
  const PENDING = 0, RIGHT = 1, WRONG = 2, SKIPPED = 3;
  const state = {
    poem: null, chars: [], spans: [], status: [],
    index: 0,
    correct: 0,    // characters currently typed right (drives WPM)
    keystrokes: 0, // every character typed
    mistakes: 0,   // every wrong character typed; backspace does not undo it
    started: false, finished: false, running: false,
    elapsedMs: 0, resumedAt: 0, timer: 0,
    duration: DEFAULT_MODE, // seconds; 0 = free round
  };

  const skippable = (ch) => ch === ZWNJ || !typable.has(fold(ch));
  const elapsedMs = () => state.elapsedMs + (state.running ? performance.now() - state.resumedAt : 0);

  function startPoem(poem) {
    clearInterval(state.timer);
    Object.assign(state, {
      poem, chars: Array.from(poem.text), status: [],
      index: 0, correct: 0, keystrokes: 0, mistakes: 0,
      started: false, finished: false, running: false, elapsedMs: 0,
      duration: readMode(),
    });
    state.status = state.chars.map(() => PENDING);
    timeLabel.textContent = state.duration ? "کاتی ماوە" : "کات";
    timeUnit.hidden = !state.duration;

    const frag = document.createDocumentFragment();
    state.spans = state.chars.map((ch) => {
      const span = document.createElement("span");
      span.textContent = ch;
      frag.append(span);
      return span;
    });
    typingText.textContent = "";
    typingText.append(frag);
    // Fade the new poem in (restart the animation if one is running).
    typingText.classList.remove("fresh");
    void typingText.offsetWidth;
    typingText.classList.add("fresh");
    typingBox.scrollTop = 0;
    updateScrollHints();
    titleEl.textContent = poem.title;
    authorEl.textContent = `${poem.poet} · ${poem.book}`;
    metaFull.querySelector("b").textContent = poem.title;
    metaFull.querySelector("span").textContent = authorEl.textContent;
    showFullMeta(false);
    updateClipped();

    clearField();
    skipForward();
    moveCursor();
    updateStats();
    updateHint();
    focusField();
  }

  // On phones, focusing the field only opens the keyboard inside a tap.
  // Without one, leave it to the "tap to type" button instead of focusing
  // a field whose keyboard is not showing.
  function focusField() {
    if (document.body.classList.contains("panel-open")) return;
    const ua = navigator.userActivation;
    if (touch.matches && ua && !ua.isActive) return;
    inpField.focus();
  }

  function skipForward() {
    while (state.index < state.chars.length && skippable(state.chars[state.index])) {
      state.status[state.index] = SKIPPED;
      state.spans[state.index].classList.add("correct");
      state.index++;
    }
  }

  function moveCursor() {
    state.spans.forEach((s) => s.classList.remove("active"));
    const span = state.spans[state.index];
    if (!span) return;
    span.classList.add("active");
    const box = typingBox.getBoundingClientRect();
    const r = span.getBoundingClientRect();
    if (r.bottom > box.bottom - 4 || r.top < box.top) {
      typingBox.scrollTop += r.top - box.top - box.height / 3;
    }
  }

  // Fades at the top and bottom edges, and a "more" button, show that the
  // poem goes on past what the box shows.
  function updateScrollHints() {
    const { scrollTop, clientHeight, scrollHeight } = typingBox;
    const below = scrollTop + clientHeight < scrollHeight - 4;
    typingBox.classList.toggle("more-below", below);
    typingBox.classList.toggle("more-above", scrollTop > 4);
    scrollHint.hidden = !below;
  }

  // Returns true when the character took a place in the poem.
  function typeChar(ch) {
    if (state.finished || state.index >= state.chars.length) return false;
    if (ch === ZWNJ) return false; // the game skips ZWNJ by itself
    if (!state.started) {
      state.started = true;
      resume();
    }
    const i = state.index;
    const ok = matches(state.chars[i], ch, state.chars[i + 1]);
    state.status[i] = ok ? RIGHT : WRONG;
    state.spans[i].classList.add(ok ? "correct" : "incorrect");
    state.keystrokes++;
    if (ok) state.correct++; else state.mistakes++;
    state.index++;
    skipForward();
    if (state.index >= state.chars.length) finish();
    return true;
  }

  function backspace() {
    if (state.finished || state.index === 0) return;
    // Step back over auto-skipped characters to the last one typed.
    let i = state.index - 1;
    while (i > 0 && state.status[i] === SKIPPED) i--;
    if (state.status[i] === SKIPPED) return; // only skipped characters before the cursor
    for (let j = i; j < state.index; j++) state.spans[j].classList.remove("correct", "incorrect");
    if (state.status[i] === RIGHT) state.correct--;
    state.status.fill(PENDING, i, state.index);
    state.index = i;
  }

  // While playing, rates are taken over at least 5 seconds so the first
  // burst of keys does not show 900 characters a minute.
  function stats(final = false) {
    const ms = Math.max(elapsedMs(), final ? 1000 : 5000);
    const cpm = state.started ? Math.round(state.correct / (ms / 60000)) : 0;
    const k = state.keystrokes;
    return {
      cpm,
      wpm: Math.round(cpm / 5),
      mistakes: state.mistakes,
      accuracy: k ? Math.round(((k - state.mistakes) / k) * 100) : 100,
      timeLeft: Math.max(0, state.duration - Math.floor(elapsedMs() / 1000)),
      time: clock(Math.round(elapsedMs() / 1000)),
      chars: state.correct,
      mode: MODES[state.duration],
    };
  }

  // m:ss, e.g. 1:05
  const clock = (sec) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;

  function updateStats() {
    const s = stats();
    const timed = state.duration > 0;
    timeTag.textContent = fmt(timed ? s.timeLeft : clock(Math.floor(elapsedMs() / 1000)));
    mistakeTag.textContent = fmt(s.mistakes);
    wpmTag.textContent = fmt(s.wpm);
    cpmTag.textContent = fmt(s.cpm);
    accuracyTag.textContent = fmt(s.accuracy);
    // Timed: the bar is the time left. Free: how much of the poem is done.
    const bar = timed
      ? Math.max(0, 1 - elapsedMs() / (state.duration * 1000))
      : state.chars.length ? state.index / state.chars.length : 0;
    timeBar.style.transform = `scaleX(${bar})`;
    timeBar.classList.toggle("progress", !timed);
    const low = timed && state.started && s.timeLeft <= 10;
    timeBar.classList.toggle("low", low);
    timeStat.classList.toggle("low", low);
    mistakeStat.classList.toggle("has", s.mistakes > 0);
  }

  function tick() {
    updateStats();
    if (state.duration && elapsedMs() >= state.duration * 1000) finish();
  }

  function pause() {
    if (!state.running) return;
    state.elapsedMs = elapsedMs();
    state.running = false;
    clearInterval(state.timer);
  }

  function resume() {
    if (!state.started || state.finished || state.running) return;
    state.running = true;
    state.resumedAt = performance.now();
    state.timer = setInterval(tick, 250);
  }

  function finish() {
    if (state.finished) return;
    pause();
    if (state.duration && state.elapsedMs > state.duration * 1000) state.elapsedMs = state.duration * 1000;
    state.finished = true;
    clearField();
    updateStats();
    moveCursor();
    updateHint();
    const s = stats(true);
    const best = readBest();
    // A round counts towards the record only with some real typing in it,
    // and not at speeds no person types at (scripts, auto-typers).
    const record = state.correct >= 20 && s.wpm > best && s.wpm <= HUMAN_MAX_WPM;
    if (record) writeBest(s.wpm);
    s.best = record ? s.wpm : best;
    for (const el of document.querySelectorAll("[data-result]")) el.textContent = fmt(s[el.dataset.result]);
    document.querySelector("#results .record").hidden = !record;
    openPanel("results");
  }

  // Each mode keeps its own record; the one-minute mode keeps the key
  // records were saved under before there were modes.
  const bestKey = () => "kheranus.bestWpm" + (state.duration === 60 ? "" : "." + (state.duration || "free"));
  const HUMAN_MAX_WPM = 250;
  function readBest() {
    try { return Number(localStorage.getItem(bestKey())) || 0; } catch { return 0; }
  }
  function writeBest(wpm) {
    try { localStorage.setItem(bestKey(), String(wpm)); } catch { /* private mode */ }
  }

  function readMode() {
    let v = NaN;
    try { v = Number(localStorage.getItem(MODE_KEY) ?? DEFAULT_MODE); } catch { /* private mode */ }
    return v in MODES ? v : DEFAULT_MODE;
  }

  function onModeChange() {
    const v = Number(modeSelect.value);
    try { localStorage.setItem(MODE_KEY, String(v)); } catch { /* private mode */ }
    if (state.poem) startPoem(state.poem); // start the round again in the new mode
  }

  // ---------------------------------------------------------------------
  // Input
  // ---------------------------------------------------------------------
  // The hidden field holds the word being typed, so phone keyboards can
  // compose, autocorrect and predict inside it. Every change is applied to
  // the game as a diff against what the field held before. typedLog[i] says
  // whether field character i took a place in the poem.
  let fieldText = "";
  let typedLog = [];
  let composing = false;

  function clearField() {
    inpField.value = "";
    fieldText = "";
    typedLog = [];
  }

  function syncField() {
    const prev = Array.from(fieldText);
    const cur = Array.from(inpField.value);
    // Unchanged start of the word; from there on, undo what was typed and
    // type the new text. Usually that is one letter added or removed at the
    // end; autocorrect may swap a whole word.
    let same = 0;
    while (same < prev.length && same < cur.length && prev[same] === cur[same]) same++;
    for (let j = prev.length; j > same; j--) {
      if (typedLog.pop()) backspace();
    }
    for (const ch of cur.slice(same)) typedLog.push(typeChar(ch));
    fieldText = inpField.value;
    if (!composing) {
      // Start a fresh word after a space (never mid-composition, which
      // would confuse a phone keyboard).
      if (state.finished || fieldText.endsWith(" ") || cur.length > 40) clearField();
      caretToEnd();
    } else if (state.finished) {
      clearField();
    }
    refresh();
  }

  // New letters must land at the end of the word: keep the field's caret
  // there (the field is invisible, so the player cannot move it on purpose).
  function caretToEnd() {
    const end = inpField.value.length;
    if (inpField.selectionStart !== end || inpField.selectionEnd !== end) {
      inpField.setSelectionRange(end, end);
    }
  }

  function onBeforeInput(e) {
    if (e.inputType === "insertFromPaste" || e.inputType === "insertFromDrop") {
      e.preventDefault();
      return;
    }
    if (!composing && e.inputType === "insertText") caretToEnd();
    // Backspace with an empty field: step back in the poem itself.
    if (e.inputType === "deleteContentBackward" && inpField.value === "") {
      e.preventDefault();
      backspace();
      refresh();
    }
  }

  const ASCII = /^[\x20-\x7E]$/;

  // Players without a Kurdish keyboard layout get Latin characters from the
  // OS. Turn those into the Kurdish character of the same physical key.
  function kurdishFor(e) {
    if (e.ctrlKey || e.metaKey || e.altKey || !ASCII.test(e.key)) return null;
    const key = keysByCode.get(e.code);
    if (!key || !key.lower) return null;
    const ch = (e.shiftKey && key.upper) || key.lower;
    return ASCII.test(ch) ? null : ch; // same character on both layouts
  }

  function refresh() {
    moveCursor();
    updateStats();
    updateHint();
  }

  function onFieldKeydown(e) {
    if (e.key === "Backspace") {
      // With text in the field, the field's own delete runs and syncField
      // applies it; with an empty field, step back in the poem.
      if (inpField.value === "") {
        e.preventDefault();
        backspace();
        refresh();
      }
      return;
    }
    if (composing) return;
    const ch = kurdishFor(e);
    if (ch) {
      e.preventDefault();
      typeChar(ch);
      refresh();
    }
  }

  function blockPaste(e) {
    e.preventDefault();
  }

  function onDocumentKeydown(e) {
    pressKey(e.code, true);
    if (e.key === "Escape" && openPanelId) {
      closePanel();
      return;
    }
    // Send typing to the hidden field unless a panel or form control is in
    // use. Enter, Space and Tab stay with a focused button or link.
    const t = e.target;
    // The mode picker keeps only its own keys (arrows, Enter...); a letter
    // goes to the poem instead of jumping to a matching option.
    const inControl = t.closest("select:not(#modeChoice), textarea, input:not(.input-field)")
      || (t === modeSelect && (e.key.length !== 1 || e.key === " "));
    const onButton = ["Enter", " ", "Tab"].includes(e.key) && t.closest("button, a");
    if (!openPanelId && !e.ctrlKey && !e.metaKey && !e.altKey && !inControl && !onButton) {
      inpField.focus();
      // The field's own keydown handler missed this key: translate a Latin
      // letter here, as it would have.
      const ch = t !== inpField && kurdishFor(e);
      if (ch) {
        e.preventDefault();
        typeChar(ch);
        refresh();
      }
    }
  }

  // ---------------------------------------------------------------------
  // Panels (about, contact, poem menu, results)
  // ---------------------------------------------------------------------
  let openPanelId = null;

  function openPanel(id) {
    if (openPanelId) closePanel({ silent: true });
    const panel = document.getElementById(id);
    if (!panel) return;
    openPanelId = id;
    pause();
    releaseAllKeys();
    panel.classList.add("open");
    document.body.classList.add("panel-open");
    // Focus the first control worth using; otherwise the panel itself, so
    // Escape and Tab work without drawing a ring around the close button.
    const target = panel.querySelector("select:not([disabled]), .results-actions button") || panel;
    if (target === panel) panel.tabIndex = -1;
    target.focus();
  }

  function closePanel({ silent = false } = {}) {
    if (!openPanelId) return;
    const closing = openPanelId;
    document.getElementById(openPanelId).classList.remove("open");
    openPanelId = null;
    document.body.classList.remove("panel-open");
    if (closing === "install") onInstallClosed();
    else if (installPending) setTimeout(maybePromptInstall, 600);
    if (!silent) {
      resume();
      focusField();
    }
  }

  function onDocumentPointerDown(e) {
    if (!openPanelId) return;
    const panel = document.getElementById(openPanelId);
    if (!panel.contains(e.target) && !e.target.closest("[data-open]")) closePanel();
  }

  function onVisibilityChange() {
    if (document.hidden) pause();
    else if (!openPanelId) resume();
  }

  // While something loads the page stays as it is: the card only gets a
  // thin shimmer on its top bar, and only if the wait is long enough to see.
  let busyCount = 0;
  let busyTimer = 0;
  async function whileBusy(promise) {
    if (busyCount++ === 0) busyTimer = setTimeout(() => poemCard.classList.add("busy"), 150);
    try {
      return await promise;
    } finally {
      if (--busyCount === 0) {
        clearTimeout(busyTimer);
        poemCard.classList.remove("busy");
      }
    }
  }

  // ---------------------------------------------------------------------
  // Data
  // ---------------------------------------------------------------------
  let poetIndex = [];
  const poetCache = new Map(); // file -> Promise of the poet's data

  async function fetchJson(url) {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`${url}: ${res.status}`);
    return res.json();
  }

  function loadPoet(entry) {
    if (!poetCache.has(entry.file)) {
      const p = fetchJson("data/poets/" + entry.file);
      poetCache.set(entry.file, p);
      p.catch(() => poetCache.delete(entry.file)); // try again next time
    }
    return poetCache.get(entry.file);
  }

  const randomInt = (n) => Math.floor(Math.random() * n);
  const toPoem = (poet, book, poem) => ({ poet: poet.name, book: book.name, title: poem.title, text: poem.text });

  // Every poem in the collection is equally likely.
  async function randomPoem() {
    let n = randomInt(poetIndex.reduce((sum, p) => sum + p.count, 0));
    const entry = poetIndex.find((p) => (n -= p.count) < 0) || poetIndex[0];
    try {
      return randomPoemOfPoet(await loadPoet(entry));
    } catch (err) {
      // Offline: fall back to a poet that was read before.
      const poem = await offlinePoem();
      if (poem) return poem;
      throw err;
    }
  }

  async function offlinePoem() {
    const loaded = [];
    for (const p of poetCache.values()) {
      try { loaded.push(await p); } catch { /* not available */ }
    }
    if (!loaded.length && "caches" in window) {
      try {
        for (const name of await caches.keys()) {
          const cache = await caches.open(name);
          const reqs = (await cache.keys()).filter((r) => /\/data\/poets\/p\d+\.json$/.test(r.url));
          if (reqs.length) {
            loaded.push(await (await cache.match(reqs[randomInt(reqs.length)])).json());
            break;
          }
        }
      } catch { /* no cache */ }
    }
    return loaded.length ? randomPoemOfPoet(loaded[randomInt(loaded.length)]) : null;
  }

  function randomPoemOfPoet(poet) {
    let n = randomInt(poet.books.reduce((sum, b) => sum + b.poems.length, 0));
    for (const book of poet.books) {
      if (n < book.poems.length) return toPoem(poet, book, book.poems[n]);
      n -= book.poems.length;
    }
  }

  // The next random poem is fetched quietly while this one is played, so
  // "another poem" changes the poem at once.
  let nextPoem = null;
  let switching = false;

  function prefetchNext() {
    nextPoem = randomPoem().catch(() => null);
  }

  async function playRandomPoem() {
    if (switching) return; // a poem is already on its way
    switching = true;
    try {
      const ready = nextPoem;
      nextPoem = null;
      const poem = (ready && (await whileBusy(ready))) || (await whileBusy(randomPoem()));
      startPoem(poem);
      prefetchNext();
    } catch (err) {
      showLoadError(err);
    } finally {
      switching = false;
    }
  }

  function showLoadError(err) {
    console.error(err);
    if (state.poem) return; // keep playing the poem on screen
    typingText.textContent = "ببورە، نەتوانرا شیعرەکان باربکرێن. تکایە پەڕەکە نوێ بکەرەوە.";
    titleEl.textContent = "";
    authorEl.textContent = "";
  }

  // ---------------------------------------------------------------------
  // Poem menu
  // ---------------------------------------------------------------------
  let menuPoet = null;
  let menuToken = 0;

  function resetSelect(select, items, label) {
    select.textContent = "";
    select.append(new Option("هەڵبژێرە", ""));
    items.forEach((item, i) => select.append(new Option(label(item), String(i))));
    select.disabled = items.length === 0;
  }

  function fillPoets() {
    resetSelect(poetSelect, poetIndex, (p) => p.name);
  }

  async function onPoetChange() {
    const token = ++menuToken;
    menuPoet = null;
    resetSelect(bookSelect, [], null);
    resetSelect(poemSelect, [], null);
    const entry = poetIndex[poetSelect.value];
    if (!entry) return;
    // Say so in the book list while the poet's poems load.
    bookSelect.options[0].text = "بارکردن…";
    try {
      const poet = await loadPoet(entry);
      if (token !== menuToken) return; // a different poet was chosen meanwhile
      menuPoet = poet;
      resetSelect(bookSelect, poet.books, (b) => b.name);
    } catch (err) {
      console.error(err);
      if (token === menuToken) bookSelect.options[0].text = "نەتوانرا باربکرێت";
    }
  }

  function onBookChange() {
    const book = menuPoet && menuPoet.books[bookSelect.value];
    resetSelect(poemSelect, book ? book.poems : [], (p) => p.title);
  }

  function onLoadChoice() {
    const poet = menuPoet;
    const book = poet && poet.books[bookSelect.value];
    const poem = book && book.poems[poemSelect.value];
    if (!poet) {
      closePanel();
      return;
    }
    let choice;
    if (poem) choice = toPoem(poet, book, poem);
    else if (book) choice = toPoem(poet, book, book.poems[randomInt(book.poems.length)]);
    else choice = randomPoemOfPoet(poet);
    closePanel({ silent: true });
    startPoem(choice);
  }

  // ---------------------------------------------------------------------
  // Background: poet names drifting behind the game
  // ---------------------------------------------------------------------
  function startWords() {
    const container = $("#word-container");
    const names = poetIndex.map((p) => p.name);
    if (!names.length || matchMedia("(prefers-reduced-motion: reduce), (max-width: 768px)").matches) return;
    setInterval(() => {
      if (document.hidden) return;
      const el = document.createElement("span");
      el.className = "animated-word";
      el.textContent = names[randomInt(names.length)];
      el.style.left = randomInt(Math.max(1, container.clientWidth - 150)) + "px";
      el.style.top = randomInt(Math.max(1, container.clientHeight - 30)) + "px";
      el.addEventListener("animationend", () => el.remove());
      container.append(el);
    }, 600);
  }

  // ---------------------------------------------------------------------
  // Theme: follows the system unless the player picks light or dark.
  // The saved choice is applied by a small script in <head> before paint.
  // ---------------------------------------------------------------------
  const THEME_KEY = "kheranus.theme";
  const THEME_ORDER = ["system", "light", "dark"];
  const THEME_INFO = {
    system: { icon: "#i-auto", label: "ڕووکار: وەک سیستەم" },
    light: { icon: "#i-sun", label: "ڕووکار: ڕووناک" },
    dark: { icon: "#i-moon", label: "ڕووکار: تاریک" },
  };
  const root = document.documentElement;
  const currentTheme = () => root.dataset.theme || "system";

  function applyTheme(theme) {
    if (theme === "system") delete root.dataset.theme;
    else root.dataset.theme = theme;
    try {
      if (theme === "system") localStorage.removeItem(THEME_KEY);
      else localStorage.setItem(THEME_KEY, theme);
    } catch { /* private mode: the choice lasts for this visit */ }
    updateThemeUI();
  }

  function updateThemeUI() {
    const info = THEME_INFO[currentTheme()];
    const btn = $("#themeToggle");
    btn.querySelector("use").setAttribute("href", info.icon);
    btn.setAttribute("aria-label", info.label);
    btn.title = info.label;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = getComputedStyle(root).getPropertyValue("--bg").trim();
  }

  function initTheme() {
    $("#themeToggle").addEventListener("click", () => {
      const next = THEME_ORDER[(THEME_ORDER.indexOf(currentTheme()) + 1) % THEME_ORDER.length];
      applyTheme(next);
    });
    matchMedia("(prefers-color-scheme: dark)").addEventListener("change", updateThemeUI);
    updateThemeUI();
  }

  // ---------------------------------------------------------------------
  // Long titles and author lines end in "…"; hovering (or tapping, or
  // focusing with the keyboard) shows them in full.
  // ---------------------------------------------------------------------
  function updateClipped() {
    const cut = (el) => el.scrollWidth > el.clientWidth + 1;
    const clipped = cut(titleEl) || cut(authorEl);
    poemMeta.classList.toggle("clipped", clipped);
    poemMeta.tabIndex = clipped ? 0 : -1;
    if (clipped) poemMeta.setAttribute("aria-describedby", "metaFull");
    else poemMeta.removeAttribute("aria-describedby");
  }

  function showFullMeta(on) {
    poemMeta.classList.toggle("open", on && poemMeta.classList.contains("clipped"));
  }

  function initMeta() {
    poemMeta.addEventListener("click", () => showFullMeta(!poemMeta.classList.contains("open")));
    document.addEventListener("pointerdown", (e) => {
      if (!poemMeta.contains(e.target)) showFullMeta(false);
    });
    poemMeta.addEventListener("keydown", (e) => {
      if (e.key === "Escape") showFullMeta(false);
    });
    new ResizeObserver(updateClipped).observe(poemMeta);
  }

  // ---------------------------------------------------------------------
  // Install as an app. Phones are reminded once, and again two weeks after
  // "later"; the button in the top bar is there on every device that can.
  // ---------------------------------------------------------------------
  const INSTALL_KEY = "kheranus.install";
  const INSTALL_REMIND_MS = 14 * 864e5;
  const installBtn = $("#installBtn");
  const installPanel = $("#install");
  let deferredInstall = null;
  let installPending = false;

  const isStandalone = () =>
    matchMedia("(display-mode: standalone), (display-mode: fullscreen)").matches || navigator.standalone === true;
  const isIOS = () =>
    /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const canInstall = () => !isStandalone() && (!!deferredInstall || isIOS());

  function installState() {
    try { return JSON.parse(localStorage.getItem(INSTALL_KEY)) || {}; } catch { return {}; }
  }
  function saveInstallState(s) {
    try { localStorage.setItem(INSTALL_KEY, JSON.stringify(s)); } catch { /* private mode */ }
  }

  function updateInstallButton() {
    installBtn.hidden = !canInstall() || !!installState().installed;
  }

  function showInstall() {
    installPending = false;
    installPanel.dataset.mode = deferredInstall ? "native" : "ios";
    openPanel("install");
  }

  // The automatic reminder: phones only, never in the middle of a round
  // or over another panel (then it waits until that is over).
  function maybePromptInstall() {
    const s = installState();
    if (!touch.matches || !canInstall() || s.installed) return;
    if (s.dismissedAt && Date.now() - s.dismissedAt < INSTALL_REMIND_MS) return;
    if (openPanelId || (state.started && !state.finished)) {
      installPending = true;
      return;
    }
    showInstall();
  }

  let installAccepted = false;
  function onInstallClosed() {
    if (!installAccepted) saveInstallState({ dismissedAt: Date.now() });
    installAccepted = false;
  }

  async function acceptInstall() {
    const prompt = deferredInstall;
    installAccepted = true;
    closePanel();
    if (!prompt) return;
    deferredInstall = null;
    prompt.prompt();
    try {
      const { outcome } = await prompt.userChoice;
      saveInstallState(outcome === "accepted" ? { installed: true } : { dismissedAt: Date.now() });
    } catch { /* the browser closed the prompt */ }
    updateInstallButton();
  }

  function initInstall() {
    window.addEventListener("beforeinstallprompt", (e) => {
      e.preventDefault(); // shown from our own button and reminder instead
      deferredInstall = e;
      updateInstallButton();
      setTimeout(maybePromptInstall, 2500);
    });
    window.addEventListener("appinstalled", () => {
      deferredInstall = null;
      saveInstallState({ installed: true });
      updateInstallButton();
    });
    installBtn.addEventListener("click", showInstall);
    $("#installAccept").addEventListener("click", acceptInstall);
    updateInstallButton();
    if (isIOS()) setTimeout(maybePromptInstall, 2500);

    // Offline support. Service workers need https (or localhost).
    if ("serviceWorker" in navigator && location.protocol === "https:") {
      navigator.serviceWorker.register("sw.js").catch((err) => console.warn(err));
    }
  }

  // ---------------------------------------------------------------------
  // Start-up
  // ---------------------------------------------------------------------
  async function init() {
    buildKeyboard();
    modeSelect.value = String(readMode());
    modeSelect.addEventListener("change", onModeChange);
    initInstall();
    initMeta();

    inpField.addEventListener("input", syncField);
    inpField.addEventListener("beforeinput", onBeforeInput);
    inpField.addEventListener("compositionstart", () => { composing = true; });
    inpField.addEventListener("compositionend", () => { composing = false; syncField(); });
    inpField.addEventListener("keydown", onFieldKeydown);
    inpField.addEventListener("focus", () => {
      caretToEnd();
      document.body.classList.add("typing");
      if (!openPanelId) resume();
    });
    inpField.addEventListener("blur", () => {
      document.body.classList.remove("typing");
      // Phone keyboard closed: stop the clock until the player is back.
      if (touch.matches) pause();
    });
    $("#tapStart").addEventListener("click", () => inpField.focus());
    inpField.addEventListener("paste", blockPaste);
    inpField.addEventListener("drop", blockPaste);
    document.addEventListener("pointerdown", onDocumentPointerDown);
    document.addEventListener("visibilitychange", onVisibilityChange);
    typingBox.addEventListener("click", () => inpField.focus());
    typingBox.addEventListener("scroll", updateScrollHints, { passive: true });
    new ResizeObserver(updateScrollHints).observe(typingBox);
    // Keep the typing field focused (and a phone keyboard open) on press.
    scrollHint.addEventListener("pointerdown", (e) => e.preventDefault());
    scrollHint.addEventListener("click", () =>
      typingBox.scrollBy({ top: typingBox.clientHeight * 0.7, behavior: "smooth" }));
    document.addEventListener("keydown", onDocumentKeydown);
    document.addEventListener("keyup", (e) => pressKey(e.code, false));
    window.addEventListener("blur", releaseAllKeys);

    document.querySelectorAll("[data-open]").forEach((btn) =>
      btn.addEventListener("click", () => openPanel(btn.dataset.open)));
    document.querySelectorAll("[data-close]").forEach((btn) =>
      btn.addEventListener("click", () => closePanel()));

    $("#newPoem").addEventListener("click", playRandomPoem);
    $("#nextPoem").addEventListener("click", () => {
      closePanel({ silent: true });
      playRandomPoem();
    });
    $("#retryPoem").addEventListener("click", () => {
      closePanel({ silent: true });
      if (state.poem) startPoem(state.poem);
    });
    poetSelect.addEventListener("change", onPoetChange);
    bookSelect.addEventListener("change", onBookChange);
    $("#loadChoice").addEventListener("click", onLoadChoice);

    try {
      poetIndex = await fetchJson("data/index.json");
    } catch (err) {
      showLoadError(err);
      return;
    }
    fillPoets();
    startWords();
    await playRandomPoem();
  }

  // Keep the layout the height of what is visible above a phone keyboard.
  function trackViewport() {
    const vv = window.visualViewport;
    if (!vv) return;
    const set = () => root.style.setProperty("--app-h", vv.height + "px");
    vv.addEventListener("resize", set);
    set();
  }

  initTheme();
  trackViewport();
  init();
})();
