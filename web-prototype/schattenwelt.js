/**
 * WiFilo · Akt I – „Das Gewebe“ (Level 1–7)
 * Externe Spiellogik, Limbo-Landschaften (prozedural) & Store-and-Forward Zonen-Geschenk
 */

const ZONE_GIFT_KEY = 'wifilo_zone_gift_act1';
const COLOR_PINK = '#ff6f91';
const COLOR_CYAN = '#6fd0ff';
const COLOR_YELLOW = '#ffd166';

const canvas = document.getElementById('weaveCanvas');
const ctx = canvas.getContext('2d');

const hudLevelNum = document.getElementById('hudLevelNum');
const whisperToast = document.getElementById('whisperToast');
const visitorBanner = document.getElementById('visitorBanner');
const maestroPopover = document.getElementById('maestroPopover');
const maestroLevelName = document.getElementById('maestroLevelName');
const maestroHintBody = document.getElementById('maestroHintBody');
const pauseModal = document.getElementById('pauseModal');
const pauseLevelList = document.getElementById('pauseLevelList');
const solvedCounterLabel = document.getElementById('solvedCounterLabel');
const soundToggleBtn = document.getElementById('soundToggleBtn');
const menuGiftStatus = document.getElementById('menuGiftStatus');
const menuTryGiftBtn = document.getElementById('menuTryGiftBtn');
const levelCompleteModal = document.getElementById('levelCompleteModal');
const finaleModal = document.getElementById('finaleModal');
const finaleActionState = document.getElementById('finaleActionState');
const finaleSavedState = document.getElementById('finaleSavedState');

const LEVELS = {
  1: {
    id: 1, size: 3, title: 'Erwachen',
    subtitle: 'Tutorial · 3×3 · 1 Faden',
    hint: 'Ziehe den pinken Faden waagerecht und senkrecht vom Startpunkt oben links (0,0) zum Ziel unten rechts (2,2).',
    completeText: 'Der erste Lichtfaden ist erwacht und pulsiert ruhig im Nebel.',
    pairs: [{ id: 'pink', color: COLOR_PINK, start: { x: 0, y: 0 }, end: { x: 2, y: 2 } }],
    blocks: []
  },
  2: {
    id: 2, size: 3, title: 'Um die Ecke',
    subtitle: '1 Blockade · 3×3 · 1 Faden',
    hint: 'Eine Schattenblockade versperrt die Mitte (1,1). Denke um die Ecke und führe den Faden von (0,0) nach (2,2).',
    completeText: 'Du hast die zentrale Blockade geschickt umgangen.',
    pairs: [{ id: 'pink', color: COLOR_PINK, start: { x: 0, y: 0 }, end: { x: 2, y: 2 } }],
    blocks: [{ x: 1, y: 1 }]
  },
  3: {
    id: 3, size: 4, title: 'Enge Bahnen',
    subtitle: 'Platzmangel · 4×4 · 2 Fäden',
    hint: 'Führe Pink von (0,0) nach (0,3) und Cyan von (3,0) nach (3,3) auf engem Raum, ohne dass sich die Fäden kreuzen.',
    completeText: 'Beide Fäden füllen den engen Raum, ohne sich zu kreuzen.',
    pairs: [
      { id: 'pink', color: COLOR_PINK, start: { x: 0, y: 0 }, end: { x: 0, y: 3 } },
      { id: 'cyan', color: COLOR_CYAN, start: { x: 3, y: 0 }, end: { x: 3, y: 3 } }
    ],
    blocks: []
  },
  4: {
    id: 4, size: 4, title: 'Blinder Nebel',
    subtitle: 'Dunkelheit · 4×4 · 2 Fäden',
    hint: 'Fast das gesamte Feld liegt im Dunkeln. Nur Startpunkte und die unmittelbare Nähe deiner Fadenspitze leuchten auf. Vertraue deinem Plan!',
    completeText: 'Blindes Vertrauen: Beide Fäden haben ihr Ziel in der Dunkelheit gefunden.',
    fogMode: true,
    pairs: [
      { id: 'pink', color: COLOR_PINK, start: { x: 0, y: 0 }, end: { x: 3, y: 3 } },
      { id: 'cyan', color: COLOR_CYAN, start: { x: 3, y: 0 }, end: { x: 0, y: 3 } }
    ],
    blocks: []
  },
  5: {
    id: 5, size: 4, title: 'Das Sternennetz',
    subtitle: '3 Fäden · 4×4 · Sternblockade',
    hint: 'Eine sternförmige Schattenblockade liegt in der Mitte. Webe Pink, Cyan und Gelb gleichzeitig, ohne dass sich Wege kreuzen.',
    completeText: 'Drei Fäden – Pink, Cyan und Gelb – schwingen harmonisch um den Schattenstern.',
    starCenter: true,
    pairs: [
      { id: 'pink', color: COLOR_PINK, start: { x: 0, y: 0 }, end: { x: 3, y: 1 } },
      { id: 'yellow', color: COLOR_YELLOW, start: { x: 0, y: 1 }, end: { x: 3, y: 2 } },
      { id: 'cyan', color: COLOR_CYAN, start: { x: 0, y: 3 }, end: { x: 3, y: 3 } }
    ],
    blocks: [{ x: 1, y: 1 }, { x: 2, y: 2 }]
  },
  6: {
    id: 6, size: 5, title: 'Das Schattenkreuz',
    subtitle: 'Schattenkreuz · 5×5 · 2 Fäden',
    hint: 'Ein großes Schattenkreuz blockiert die Mitte. Plane lange, gewundene Wege um das Schattenkreuz herum.',
    completeText: 'Das große Schattenkreuz wurde in langen Bahnen umwoben.',
    pairs: [
      { id: 'pink', color: COLOR_PINK, start: { x: 0, y: 0 }, end: { x: 4, y: 4 } },
      { id: 'cyan', color: COLOR_CYAN, start: { x: 4, y: 0 }, end: { x: 0, y: 4 } }
    ],
    blocks: [
      { x: 2, y: 1 }, { x: 1, y: 2 }, { x: 2, y: 2 }, { x: 3, y: 2 }, { x: 2, y: 3 }
    ]
  },
  7: {
    id: 7, size: 5, title: 'Das Herz der Zone',
    subtitle: 'Web-Knoten · 5×5 · Finale',
    hint: 'Das Herz in der Mitte (2,2) ist blockiert. Führe beide Fäden durch den gepunkteten Web-Knoten (1,1), damit sie sich kreuzen, ohne sich zu berühren.',
    completeText: 'Das Herz der Zone pulsiert in Pink und Cyan!',
    heartCenter: { x: 2, y: 2 },
    pairs: [
      { id: 'pink', color: COLOR_PINK, start: { x: 0, y: 1 }, end: { x: 4, y: 4 } },
      { id: 'cyan', color: COLOR_CYAN, start: { x: 1, y: 0 }, end: { x: 0, y: 4 } }
    ],
    blocks: [
      { x: 2, y: 2 }, { x: 0, y: 0 }, { x: 2, y: 0 }, { x: 0, y: 2 },
      { x: 4, y: 2 }, { x: 2, y: 3 }, { x: 2, y: 4 }
    ],
    bridges: [{ x: 1, y: 1 }]
  }
};

let currentLevelNum = 1;
let solvedLevels = new Set();
let soundEnabled = true;

let completedPaths = {};
let activeStroke = null;
let isDragging = false;
let pointerPos = null;

let rejectShake = { active: false, startTime: 0, x: 0, y: 0 };
let finaleBoardPulseStart = 0;

let storedZoneGift = null;
let isVisitorReplayMode = false;

let boardGeom = { sizePx: 360, padding: 46, step: 90 };

const fogParticles = Array.from({ length: 14 }, (_, i) => ({
  nx: Math.random(), ny: Math.random(),
  r: 1.4 + (i % 3) * 0.9,
  vx: (Math.random() - 0.5) * 0.015,
  vy: -0.005 - Math.random() * 0.011,
  alpha: 0.14 + (i % 4) * 0.055,
  color: i % 2 === 0 ? COLOR_PINK : COLOR_CYAN,
  phase: Math.random() * Math.PI * 2
}));

// Audio
let audioCtx = null;
function playLimboTone(type) {
  if (!soundEnabled) return;
  try {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      audioCtx = new AC();
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain); gain.connect(audioCtx.destination);
    if (type === 'step') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(440, now + 0.07);
      gain.gain.setValueAtTime(0.03, now);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.08);
      osc.start(now); osc.stop(now + 0.085);
    } else if (type === 'reject') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(150, now);
      osc.frequency.exponentialRampToValueAtTime(110, now + 0.12);
      gain.gain.setValueAtTime(0.045, now);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.13);
      osc.start(now); osc.stop(now + 0.14);
    } else if (type === 'connect') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.exponentialRampToValueAtTime(659.25, now + 0.28);
      gain.gain.setValueAtTime(0.07, now);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.42);
      osc.start(now); osc.stop(now + 0.44);
    } else if (type === 'finale') {
      [523.25, 659.25, 783.99].forEach((freq, idx) => {
        const o = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(freq, now + idx * 0.09);
        g.gain.setValueAtTime(0.06, now + idx * 0.09);
        g.gain.exponentialRampToValueAtTime(0.0008, now + idx * 0.09 + 0.65);
        o.connect(g); g.connect(audioCtx.destination);
        o.start(now + idx * 0.09); o.stop(now + idx * 0.09 + 0.68);
      });
    }
  } catch (e) {}
}

let whisperTimer = null;
function showWhisper(text) {
  whisperToast.textContent = text;
  whisperToast.classList.remove('hidden', 'whisper-anim');
  void whisperToast.offsetWidth;
  whisperToast.classList.add('whisper-anim');
  clearTimeout(whisperTimer);
  whisperTimer = setTimeout(() => whisperToast.classList.add('hidden'), 2400);
}

function loadStoredZoneGift() {
  try {
    const raw = localStorage.getItem(ZONE_GIFT_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (parsed && Array.isArray(parsed.paths) && parsed.paths.length > 0) {
      storedZoneGift = parsed;
    }
  } catch (e) {}
  updateZoneGiftMenuUI();
}

function updateZoneGiftMenuUI() {
  if (storedZoneGift) {
    menuGiftStatus.textContent = 'Anonymes 5×5 Zonen-Muster bereit.';
    menuTryGiftBtn.classList.remove('hidden');
  } else {
    menuGiftStatus.textContent = 'Noch kein Muster in der Zone gespeichert.';
    menuTryGiftBtn.classList.add('hidden');
  }
}

function updateCanvasDimensions() {
  if (!canvas || !ctx) return;
  const vw = Math.max(280, window.innerWidth || 360);
  const vh = Math.max(360, window.innerHeight || 640);
  const maxSide = Math.min(vw - 32, vh - 130, 440);
  const sizePx = Math.max(260, Math.floor(maxSide));
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  canvas.style.width = `${sizePx}px`;
  canvas.style.height = `${sizePx}px`;
  canvas.width = Math.max(1, Math.round(sizePx * dpr));
  canvas.height = Math.max(1, Math.round(sizePx * dpr));
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const def = LEVELS[currentLevelNum] || LEVELS[1];
  const pad = Math.round(sizePx * 0.15);
  const step = def.size > 1 ? (sizePx - 2 * pad) / (def.size - 1) : 0;
  boardGeom = { sizePx, padding: pad, step };
}

function gridToPx(gx, gy) {
  return { x: boardGeom.padding + gx * boardGeom.step, y: boardGeom.padding + gy * boardGeom.step };
}

function initLevel(lvlNum) {
  currentLevelNum = Math.max(1, Math.min(7, lvlNum));
  const def = LEVELS[currentLevelNum];
  completedPaths = {};
  activeStroke = null;
  isDragging = false;
  pointerPos = null;
  finaleBoardPulseStart = 0;
  hudLevelNum.textContent = String(currentLevelNum);
  maestroLevelName.textContent = `Level ${currentLevelNum} · ${def.title}`;
  maestroHintBody.textContent = isVisitorReplayMode && currentLevelNum === 7
    ? 'Besucher-Modus: Webe das hinterlassene Zonen-Geschenk entlang der gepunkteten Spur nach.'
    : def.hint;
  visitorBanner.classList.toggle('hidden', !(isVisitorReplayMode && currentLevelNum === 7));
  levelCompleteModal.classList.add('hidden');
  levelCompleteModal.classList.remove('flex');
  finaleModal.classList.add('hidden');
  finaleModal.classList.remove('flex');
  updateCanvasDimensions();
  renderPauseLevelList();
}

function isBlocked(gx, gy) {
  return (LEVELS[currentLevelNum].blocks || []).some(b => b.x === gx && b.y === gy);
}
function isBridgeCell(gx, gy) {
  return (LEVELS[currentLevelNum].bridges || []).some(br => br.x === gx && br.y === gy);
}
function getEndpointInfo(gx, gy) {
  const pairs = LEVELS[currentLevelNum].pairs || [];
  for (const p of pairs) {
    if (p.start.x === gx && p.start.y === gy) return { pair: p, role: 'start' };
    if (p.end.x === gx && p.end.y === gy) return { pair: p, role: 'end' };
  }
  return null;
}

function isCellOccupiedByCompleted(gx, gy, currentPairId, prevCell = null) {
  for (const [id, path] of Object.entries(completedPaths)) {
    if (id === currentPairId) continue;
    const idx = path.cells.findIndex(c => c.x === gx && c.y === gy);
    if (idx === -1) continue;
    if (!isBridgeCell(gx, gy)) return true;
    if (idx > 0 && idx < path.cells.length - 1 && prevCell) {
      const oP = path.cells[idx - 1], oN = path.cells[idx + 1];
      const oH = oP.y === gy && oN.y === gy;
      const oV = oP.x === gx && oN.x === gx;
      const iH = prevCell.y === gy;
      const iV = prevCell.x === gx;
      if ((oH && iV) || (oV && iH)) return false;
    }
    return true;
  }
  return false;
}

function isValidBridgeExit(prevCell, nextCell, currentPairId) {
  if (!isBridgeCell(prevCell.x, prevCell.y)) return true;
  for (const [id, path] of Object.entries(completedPaths)) {
    if (id === currentPairId) continue;
    const idx = path.cells.findIndex(c => c.x === prevCell.x && c.y === prevCell.y);
    if (idx === -1) continue;
    const before = activeStroke.cells[activeStroke.cells.length - 2];
    if (!before) return false;
    const sH = before.y === prevCell.y && nextCell.y === prevCell.y;
    const sV = before.x === prevCell.x && nextCell.x === prevCell.x;
    return sH || sV;
  }
  return true;
}

function getPointerCanvasPos(e) {
  const rect = canvas.getBoundingClientRect();
  const t = e.touches && e.touches.length ? e.touches[0] : (e.changedTouches && e.changedTouches.length ? e.changedTouches[0] : e);
  return { x: t.clientX - rect.left, y: t.clientY - rect.top };
}

function findGridCellNear(px, py) {
  const def = LEVELS[currentLevelNum];
  const hitR = Math.max(20, boardGeom.step * 0.43);
  let best = null, bestD = Infinity;
  for (let gy = 0; gy < def.size; gy++) {
    for (let gx = 0; gx < def.size; gx++) {
      const c = gridToPx(gx, gy);
      const d = Math.hypot(c.x - px, c.y - py);
      if (d <= hitR && d < bestD) { bestD = d; best = { x: gx, y: gy }; }
    }
  }
  return best;
}

function triggerRejectFeedback(gx, gy, msg) {
  const pos = gridToPx(gx, gy);
  rejectShake = { active: true, startTime: performance.now(), x: pos.x, y: pos.y };
  playLimboTone('reject');
  if (msg) showWhisper(msg);
}

function handlePointerDown(e) {
  if (!pauseModal.classList.contains('hidden') ||
      !levelCompleteModal.classList.contains('hidden') ||
      !finaleModal.classList.contains('hidden')) return;
  e.preventDefault();
  if (!maestroPopover.classList.contains('hidden')) toggleMaestroTip(false);
  const pos = getPointerCanvasPos(e);
  pointerPos = pos;
  const cell = findGridCellNear(pos.x, pos.y);
  if (!cell) return;
  if (isBlocked(cell.x, cell.y)) {
    triggerRejectFeedback(cell.x, cell.y, 'Schattenwurzel blockiert dieses Feld');
    return;
  }
  const ep = getEndpointInfo(cell.x, cell.y);
  if (ep) {
    delete completedPaths[ep.pair.id];
    isDragging = true;
    activeStroke = {
      id: ep.pair.id, color: ep.pair.color, originRole: ep.role,
      cells: [{ x: cell.x, y: cell.y }]
    };
    playLimboTone('step');
  }
}

function handlePointerMove(e) {
  if (!isDragging || !activeStroke) return;
  e.preventDefault();
  const pos = getPointerCanvasPos(e);
  pointerPos = pos;
  const cell = findGridCellNear(pos.x, pos.y);
  if (!cell) return;
  const last = activeStroke.cells[activeStroke.cells.length - 1];
  if (last.x === cell.x && last.y === cell.y) return;
  if (activeStroke.cells.some(c => c.x === cell.x && c.y === cell.y)) {
    const now = performance.now();
    if (!rejectShake.active || now - rejectShake.startTime > 380) {
      triggerRejectFeedback(cell.x, cell.y, 'Kein Rückwärtsziehen · Tippe Startknoten zum Neuansetzen');
    }
    return;
  }
  const dx = Math.abs(last.x - cell.x), dy = Math.abs(last.y - cell.y);
  if (dx + dy !== 1) {
    if (dx === 1 && dy === 1) {
      const now = performance.now();
      if (!rejectShake.active || now - rejectShake.startTime > 420) {
        triggerRejectFeedback(cell.x, cell.y, 'Nur waagerecht oder senkrecht ziehen');
      }
    }
    return;
  }
  if (isBlocked(cell.x, cell.y)) {
    triggerRejectFeedback(cell.x, cell.y, 'Schattenwurzel versperrt den Weg');
    return;
  }
  if (!isValidBridgeExit(last, cell, activeStroke.id)) {
    triggerRejectFeedback(cell.x, cell.y, 'Im Web-Knoten geradeaus kreuzen');
    return;
  }
  if (isCellOccupiedByCompleted(cell.x, cell.y, activeStroke.id, last)) {
    triggerRejectFeedback(cell.x, cell.y, 'Fäden dürfen sich nicht berühren');
    return;
  }
  const ep = getEndpointInfo(cell.x, cell.y);
  if (ep) {
    if (ep.pair.id !== activeStroke.id) {
      triggerRejectFeedback(cell.x, cell.y, 'Fremder Lichtknoten');
      return;
    }
    if (ep.role !== activeStroke.originRole) {
      activeStroke.cells.push({ x: cell.x, y: cell.y });
      completedPaths[activeStroke.id] = {
        id: activeStroke.id, color: activeStroke.color,
        cells: [...activeStroke.cells], pulseStart: performance.now()
      };
      activeStroke = null; isDragging = false; pointerPos = null;
      playLimboTone('connect');
      checkLevelVictory();
      return;
    }
  }
  activeStroke.cells.push({ x: cell.x, y: cell.y });
  playLimboTone('step');
}

function handlePointerUp(e) {
  if (!isDragging) return;
  if (e) e.preventDefault();
  activeStroke = null; isDragging = false; pointerPos = null;
}

function checkLevelVictory() {
  const def = LEVELS[currentLevelNum];
  const all = def.pairs.every(p => Boolean(completedPaths[p.id]));
  if (!all) return;
  solvedLevels.add(currentLevelNum);
  renderPauseLevelList();
  if (currentLevelNum === 7) {
    finaleBoardPulseStart = performance.now();
    playLimboTone('finale');
    setTimeout(() => {
      if (isVisitorReplayMode) {
        showWhisper('Zonen-Geschenk erfolgreich nachgewebt!');
        setTimeout(() => {
          isVisitorReplayMode = false;
          visitorBanner.classList.add('hidden');
          finaleActionState.classList.add('hidden');
          finaleSavedState.classList.remove('hidden');
          finaleModal.classList.remove('hidden');
          finaleModal.classList.add('flex');
        }, 900);
      } else {
        finaleActionState.classList.remove('hidden');
        finaleSavedState.classList.add('hidden');
        finaleModal.classList.remove('hidden');
        finaleModal.classList.add('flex');
      }
    }, 750);
  } else {
    setTimeout(() => {
      document.getElementById('completeSubTitle').textContent = `Level ${currentLevelNum} · ${def.title}`;
      document.getElementById('completeDescription').textContent = def.completeText;
      levelCompleteModal.classList.remove('hidden');
      levelCompleteModal.classList.add('flex');
    }, 520);
  }
}

function confirmSaveZoneGift() {
  const pattern = Object.values(completedPaths).map(p => ({
    id: p.id, color: p.color, cells: p.cells.map(c => ({ x: c.x, y: c.y }))
  }));
  const gift = { size: 5, paths: pattern };
  try {
    localStorage.setItem(ZONE_GIFT_KEY, JSON.stringify(gift));
    storedZoneGift = gift;
    updateZoneGiftMenuUI();
  } catch (e) { storedZoneGift = gift; }
  finaleActionState.classList.add('hidden');
  finaleSavedState.classList.remove('hidden');
  playLimboTone('connect');
}

function skipSaveZoneGift() {
  finaleModal.classList.add('hidden');
  finaleModal.classList.remove('flex');
  initLevel(1);
}

function simulateNextVisitorEntry() {
  if (!storedZoneGift) return;
  isVisitorReplayMode = true;
  finaleModal.classList.add('hidden');
  finaleModal.classList.remove('flex');
  initLevel(7);
  showWhisper('Neuer Besucher betritt die Zone · Vorlage sichtbar');
}

function startVisitorReplayFromMenu() {
  closePauseMenu();
  simulateNextVisitorEntry();
}

function exitVisitorReplay() {
  isVisitorReplayMode = false;
  visitorBanner.classList.add('hidden');
  initLevel(7);
}

function closeFinaleAndReset() {
  isVisitorReplayMode = false;
  finaleModal.classList.add('hidden');
  finaleModal.classList.remove('flex');
  initLevel(1);
}

function openPauseMenu() {
  toggleMaestroTip(false);
  renderPauseLevelList();
  pauseModal.classList.remove('hidden');
  pauseModal.classList.add('flex');
}
function closePauseMenu() {
  pauseModal.classList.add('hidden');
  pauseModal.classList.remove('flex');
}
function restartCurrentLevel() { closePauseMenu(); initLevel(currentLevelNum); }
function replayAfterComplete() {
  levelCompleteModal.classList.add('hidden');
  levelCompleteModal.classList.remove('flex');
  initLevel(currentLevelNum);
}
function advanceToNextLevel() {
  levelCompleteModal.classList.add('hidden');
  levelCompleteModal.classList.remove('flex');
  initLevel(currentLevelNum < 7 ? currentLevelNum + 1 : 1);
}
function toggleSound() {
  soundEnabled = !soundEnabled;
  soundToggleBtn.textContent = soundEnabled ? 'Klang: An' : 'Klang: Aus';
  if (soundEnabled) playLimboTone('step');
}
function toggleMaestroTip(forceState) {
  const open = typeof forceState === 'boolean' ? forceState : maestroPopover.classList.contains('hidden');
  maestroPopover.classList.toggle('hidden', !open);
}

function renderPauseLevelList() {
  solvedCounterLabel.textContent = `${solvedLevels.size} / 7 gewebt`;
  pauseLevelList.innerHTML = '';
  for (let i = 1; i <= 7; i++) {
    const def = LEVELS[i];
    const isCurrent = i === currentLevelNum;
    const isDone = solvedLevels.has(i);
    const row = document.createElement('button');
    row.type = 'button';
    row.className = `w-full px-3 py-2 rounded-xl flex items-center justify-between text-left border transition ${
      isCurrent ? 'bg-[#171c4d] border-[#6fd0ff]/60 text-white'
                : 'bg-[#090c24] hover:bg-[#11153b] border-white/8 text-[#c4cbe8]'
    }`;
    row.innerHTML = `
      <div class="flex items-center gap-2.5 min-w-0">
        <span class="w-5 h-5 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0 ${
          isDone ? 'bg-[#6fd0ff]/20 text-[#6fd0ff] border border-[#6fd0ff]/50' : 'bg-white/8 text-white/70'
        }">${isDone ? '✓' : i}</span>
        <div class="truncate">
          <div class="text-xs font-semibold truncate">${def.title}</div>
          <div class="text-[10px] text-[#8b94bd]">${def.subtitle}</div>
        </div>
      </div>
      <span class="text-[10px] uppercase tracking-wider ${isCurrent ? 'text-[#ff6f91] font-semibold' : 'text-white/35'}">
        ${isCurrent ? 'Aktiv' : 'Spielen'}
      </span>
    `;
    row.addEventListener('click', () => {
      isVisitorReplayMode = false;
      closePauseMenu();
      initLevel(i);
    });
    pauseLevelList.appendChild(row);
  }
}

/* ============================================================
   LIMBO-LANDSCHAFTEN (prozedural, pro Level)
   ============================================================ */
function limboRand(seed) {
  let s = seed >>> 0;
  return function () {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function drawLimboSky(size) {
  const g = ctx.createRadialGradient(size * 0.5, size * 0.42, 10, size * 0.5, size * 0.5, size * 0.78);
  g.addColorStop(0, '#11143a');
  g.addColorStop(0.55, '#0a0c22');
  g.addColorStop(1, '#03040a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
}

function drawLimboStars(size, count, seed, now) {
  const rand = limboRand(seed);
  for (let i = 0; i < count; i++) {
    const x = rand() * size;
    const y = rand() * size * 0.55;
    const r = 0.5 + rand() * 1.4;
    const baseA = 0.12 + rand() * 0.35;
    const twinkle = 0.7 + 0.3 * Math.sin(now * 0.0015 + i * 1.7);
    ctx.fillStyle = `rgba(200,215,255,${baseA * twinkle})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawLimboHills(size, seed, baseYRatio, layers) {
  const rand = limboRand(seed);
  for (let layer = 0; layer < layers; layer++) {
    const baseY = size * (baseYRatio + layer * 0.06);
    const amp = size * (0.05 - layer * 0.015);
    const alpha = 0.55 + layer * 0.2;
    const shade = 6 + layer * 3;
    const phase = rand() * Math.PI * 2;
    ctx.fillStyle = `rgba(${shade},${shade + 2},${shade + 14},${alpha})`;
    ctx.beginPath();
    ctx.moveTo(0, size);
    for (let x = 0; x <= size; x += 4) {
      const t = x / size;
      const y = baseY
        + Math.sin(t * Math.PI * (1.4 + layer * 0.5) + phase) * amp
        + Math.sin(t * Math.PI * 4.2 + phase * 2) * amp * 0.28;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(size, size);
    ctx.closePath();
    ctx.fill();
  }
}

function drawLimboGrass(size, density, seed, now) {
  const rand = limboRand(seed);
  ctx.save();
  ctx.strokeStyle = 'rgba(2,3,10,0.96)';
  ctx.lineCap = 'round';
  for (let i = 0; i < density; i++) {
    const x = rand() * size;
    const h = size * (0.05 + rand() * 0.1);
    const lean = (rand() - 0.5) * size * 0.05;
    const sway = Math.sin(now * 0.001 + i * 0.7) * size * 0.004;
    ctx.lineWidth = 1.4 + rand() * 1.6;
    ctx.beginPath();
    ctx.moveTo(x, size);
    ctx.quadraticCurveTo(x + lean * 0.4 + sway * 0.3, size - h * 0.55, x + lean + sway, size - h);
    ctx.stroke();
  }
  ctx.restore();
}

function drawLimboTree(x, baseY, height, width, seed) {
  const rand = limboRand(seed);
  ctx.save();
  ctx.fillStyle = 'rgba(3,4,12,0.95)';
  ctx.beginPath();
  ctx.moveTo(x - width * 0.55, baseY);
  ctx.lineTo(x - width * 0.32, baseY - height * 0.5);
  ctx.lineTo(x - width * 0.55, baseY - height * 0.82);
  ctx.lineTo(x - width * 0.35, baseY - height);
  ctx.lineTo(x + width * 0.35, baseY - height);
  ctx.lineTo(x + width * 0.55, baseY - height * 0.82);
  ctx.lineTo(x + width * 0.32, baseY - height * 0.5);
  ctx.lineTo(x + width * 0.55, baseY);
  ctx.closePath();
  ctx.fill();
  for (let b = 0; b < 4; b++) {
    const by = baseY - height * (0.55 + rand() * 0.32);
    const side = rand() > 0.5 ? 1 : -1;
    const blen = height * (0.18 + rand() * 0.22);
    ctx.beginPath();
    ctx.moveTo(x, by);
    ctx.lineTo(x + side * blen, by - blen * 0.55);
    ctx.lineTo(x + side * blen * 1.05, by - blen * 0.38);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawLimboRuins(size, seed) {
  const rand = limboRand(seed);
  ctx.save();
  ctx.fillStyle = 'rgba(6,8,22,0.93)';
  const baseY = size * 0.92;
  for (let i = 0; i < 4; i++) {
    const x = size * (0.14 + i * 0.24 + (rand() - 0.5) * 0.04);
    const w = size * (0.045 + rand() * 0.02);
    const h = size * (0.22 + rand() * 0.2);
    ctx.fillRect(x - w / 2, baseY - h, w, h);
    ctx.fillRect(x - w * 0.85, baseY - h - size * 0.022, w * 1.7, size * 0.022);
    ctx.fillRect(x - w * 0.75, baseY - h, w * 1.5, size * 0.015);
    ctx.beginPath();
    ctx.moveTo(x - w * 0.85, baseY - h - size * 0.022);
    ctx.lineTo(x - w * 0.4, baseY - h - size * 0.042);
    ctx.lineTo(x, baseY - h - size * 0.026);
    ctx.lineTo(x + w * 0.5, baseY - h - size * 0.038);
    ctx.lineTo(x + w * 0.85, baseY - h - size * 0.022);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawLimboStalactites(size, seed) {
  const rand = limboRand(seed);
  ctx.save();
  ctx.fillStyle = 'rgba(2,3,10,0.97)';
  ctx.fillRect(0, 0, size, size * 0.055);
  const count = 11;
  for (let i = 0; i <= count; i++) {
    const x = (i / count) * size + (rand() - 0.5) * size * 0.04;
    const w = size * (0.025 + rand() * 0.03);
    const h = size * (0.04 + rand() * 0.16);
    ctx.beginPath();
    ctx.moveTo(x - w / 2, 0);
    ctx.lineTo(x - w * 0.3, h * 0.4);
    ctx.lineTo(x, h);
    ctx.lineTo(x + w * 0.3, h * 0.4);
    ctx.lineTo(x + w / 2, 0);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawLimboWebs(size) {
  ctx.save();
  ctx.strokeStyle = 'rgba(160,175,220,0.15)';
  ctx.lineWidth = 0.8;
  const webs = [
    { x: size * 0.22, y: size * 0.4, r: size * 0.13 },
    { x: size * 0.78, y: size * 0.33, r: size * 0.11 }
  ];
  webs.forEach(c => {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(c.x, c.y);
      ctx.lineTo(c.x + Math.cos(a) * c.r, c.y + Math.sin(a) * c.r);
      ctx.stroke();
    }
    for (let ring = 1; ring <= 3; ring++) {
      const rr = c.r * (ring / 3.3);
      ctx.beginPath();
      for (let i = 0; i <= 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const x = c.x + Math.cos(a) * rr;
        const y = c.y + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.stroke();
    }
  });
  ctx.restore();
}

function drawLimboTower(size) {
  ctx.save();
  ctx.fillStyle = 'rgba(4,6,18,0.92)';
  const cx = size * 0.5;
  const baseY = size * 0.92;
  const tH = size * 0.52;
  const tW = size * 0.16;
  ctx.beginPath();
  ctx.moveTo(cx - tW / 2, baseY);
  ctx.lineTo(cx - tW / 2, baseY - tH * 0.72);
  ctx.lineTo(cx - tW * 0.66, baseY - tH * 0.72);
  ctx.lineTo(cx - tW * 0.4, baseY - tH * 0.9);
  ctx.lineTo(cx - tW * 0.28, baseY - tH * 0.94);
  ctx.lineTo(cx, baseY - tH * 1.04);
  ctx.lineTo(cx + tW * 0.28, baseY - tH * 0.94);
  ctx.lineTo(cx + tW * 0.4, baseY - tH * 0.9);
  ctx.lineTo(cx + tW * 0.66, baseY - tH * 0.72);
  ctx.lineTo(cx + tW / 2, baseY - tH * 0.72);
  ctx.lineTo(cx + tW / 2, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(cx - tW * 1.7, baseY - tH * 0.42, tW * 0.75, tH * 0.42);
  ctx.fillRect(cx + tW * 0.95, baseY - tH * 0.42, tW * 0.75, tH * 0.42);
  ctx.fillStyle = 'rgba(111,208,255,0.22)';
  ctx.fillRect(cx - tW * 0.12, baseY - tH * 0.62, tW * 0.24, tH * 0.08);
  ctx.restore();
}

function drawLevelBackground(size, levelNum, now) {
  drawLimboSky(size);
  switch (levelNum) {
    case 1:
      drawLimboStars(size, 32, 101, now);
      drawLimboHills(size, 101, 0.70, 2);
      drawLimboGrass(size, 22, 111, now);
      break;
    case 2:
      drawLimboStars(size, 20, 202, now);
      drawLimboHills(size, 202, 0.66, 2);
      drawLimboTree(size * 0.07, size * 1.02, size * 0.78, size * 0.15, 221);
      drawLimboTree(size * 0.93, size * 1.02, size * 0.84, size * 0.16, 222);
      drawLimboGrass(size, 18, 222, now);
      break;
    case 3:
      drawLimboStars(size, 26, 303, now);
      drawLimboHills(size, 303, 0.78, 2);
      drawLimboRuins(size, 331);
      drawLimboGrass(size, 14, 333, now);
      break;
    case 4:
      drawLimboStars(size, 14, 404, now);
      drawLimboHills(size, 404, 0.72, 2);
      drawLimboTree(size * 0.14, size * 1.0, size * 0.60, size * 0.10, 441);
      drawLimboTree(size * 0.86, size * 1.0, size * 0.66, size * 0.11, 442);
      drawLimboGrass(size, 10, 444, now);
      break;
    case 5:
      drawLimboStars(size, 55, 505, now);
      drawLimboHills(size, 505, 0.70, 2);
      drawLimboWebs(size);
      drawLimboTree(size * 0.09, size * 1.02, size * 0.78, size * 0.12, 552);
      drawLimboTree(size * 0.91, size * 1.02, size * 0.82, size * 0.13, 553);
      break;
    case 6:
      drawLimboStalactites(size, 661);
      drawLimboHills(size, 606, 0.82, 2);
      break;
    case 7:
      drawLimboStars(size, 60, 707, now);
      drawLimboHills(size, 707, 0.78, 2);
      drawLimboTower(size);
      drawLimboGrass(size, 20, 777, now);
      break;
  }
}

/* ============================================================
   Rendering Pipeline
   ============================================================ */
function drawPathCells(cells, color, options = {}) {
  if (!cells || cells.length === 0) return;
  const { lineWidth = 6.5, glow = 16, alpha = 1, dashed = false, freeTail = null } = options;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (dashed) ctx.setLineDash([5, 8]);
  if (glow > 0) { ctx.shadowColor = color; ctx.shadowBlur = glow; }
  ctx.beginPath();
  const p0 = gridToPx(cells[0].x, cells[0].y);
  ctx.moveTo(p0.x, p0.y);
  for (let i = 1; i < cells.length; i++) {
    const pi = gridToPx(cells[i].x, cells[i].y);
    ctx.lineTo(pi.x, pi.y);
  }
  if (freeTail) ctx.lineTo(freeTail.x, freeTail.y);
  ctx.stroke();
  ctx.restore();
}

function renderFrame(now) {
  if (!ctx || canvas.width <= 0 || canvas.height <= 0) return;
  const def = LEVELS[currentLevelNum] || LEVELS[1];
  const size = boardGeom.sizePx || 320;
  ctx.save();
  ctx.clearRect(0, 0, size, size);

  // 1. Limbo-Landschaft pro Level
  drawLevelBackground(size, currentLevelNum, now);

  // Finale-Puls (Level 7)
  if (finaleBoardPulseStart > 0) {
    const elapsed = (now - finaleBoardPulseStart) / 1000;
    const wave = 0.5 + 0.5 * Math.sin(elapsed * 4.5);
    const pulseColor = wave > 0.5 ? 'rgba(255, 111, 145, 0.14)' : 'rgba(111, 208, 255, 0.14)';
    const fGrad = ctx.createRadialGradient(size * 0.5, size * 0.5, 10, size * 0.5, size * 0.5, size * 0.65);
    fGrad.addColorStop(0, pulseColor);
    fGrad.addColorStop(1, 'rgba(5, 7, 20, 0)');
    ctx.fillStyle = fGrad;
    ctx.fillRect(0, 0, size, size);
  }

  // 2. Grid
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.045)';
  ctx.lineWidth = 1;
  for (let i = 0; i < def.size; i++) {
    const pS = gridToPx(0, i), pE = gridToPx(def.size - 1, i);
    ctx.beginPath(); ctx.moveTo(pS.x, pS.y); ctx.lineTo(pE.x, pE.y); ctx.stroke();
    const vS = gridToPx(i, 0), vE = gridToPx(i, def.size - 1);
    ctx.beginPath(); ctx.moveTo(vS.x, vS.y); ctx.lineTo(vE.x, vE.y); ctx.stroke();
  }
  for (let gy = 0; gy < def.size; gy++) {
    for (let gx = 0; gx < def.size; gx++) {
      const pt = gridToPx(gx, gy);
      ctx.fillStyle = 'rgba(220, 228, 255, 0.14)';
      ctx.beginPath(); ctx.arc(pt.x, pt.y, 2, 0, Math.PI * 2); ctx.fill();
    }
  }

  // 3. Web-Knoten
  (def.bridges || []).forEach(br => {
    const pt = gridToPx(br.x, br.y);
    const r = Math.max(15, Math.min(20, boardGeom.step * 0.29));
    const spin = now * 0.0008;
    ctx.save();
    ctx.translate(pt.x, pt.y);
    ctx.rotate(spin);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.shadowColor = COLOR_CYAN;
    ctx.shadowBlur = 10;
    ctx.setLineDash([4, 5]);
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = 'rgba(255, 111, 145, 0.45)';
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(-r * 0.45, 0); ctx.lineTo(r * 0.45, 0); ctx.stroke();
    ctx.strokeStyle = 'rgba(111, 208, 255, 0.45)';
    ctx.beginPath(); ctx.moveTo(0, -r * 0.45); ctx.lineTo(0, r * 0.45); ctx.stroke();
    ctx.restore();
  });

  // 4. Blocks
  if (def.starCenter) {
    const cPt = gridToPx(1.5, 1.5);
    const outerR = boardGeom.step * 0.72;
    const innerR = boardGeom.step * 0.26;
    ctx.save();
    ctx.fillStyle = 'rgba(9, 11, 29, 0.88)';
    ctx.strokeStyle = 'rgba(255, 209, 102, 0.24)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const ang = (i * Math.PI) / 4;
      const rad = i % 2 === 0 ? outerR : innerR;
      const sx = cPt.x + Math.cos(ang) * rad;
      const sy = cPt.y + Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
    }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  (def.blocks || []).forEach((b, idx) => {
    const pt = gridToPx(b.x, b.y);
    const r = Math.max(13, Math.min(19, boardGeom.step * 0.27));
    const pulse = 0.88 + 0.12 * Math.sin(now * 0.0025 + idx);
    const isHeart = def.heartCenter && def.heartCenter.x === b.x && def.heartCenter.y === b.y;
    ctx.save();
    ctx.fillStyle = isHeart ? '#160b24' : '#090b1d';
    ctx.strokeStyle = isHeart
      ? `rgba(255, 111, 145, ${0.42 + 0.18 * Math.sin(now * 0.004)})`
      : `rgba(140, 150, 195, ${0.22 * pulse})`;
    ctx.lineWidth = isHeart ? 2 : 1.6;
    ctx.beginPath(); ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    if (isHeart) {
      const hs = r * 0.48;
      ctx.fillStyle = 'rgba(255, 111, 145, 0.45)';
      ctx.beginPath();
      ctx.moveTo(pt.x, pt.y + hs * 0.85);
      ctx.bezierCurveTo(pt.x - hs * 1.3, pt.y - hs * 0.1, pt.x - hs * 0.65, pt.y - hs * 1.05, pt.x, pt.y - hs * 0.35);
      ctx.bezierCurveTo(pt.x + hs * 0.65, pt.y - hs * 1.05, pt.x + hs * 1.3, pt.y - hs * 0.1, pt.x, pt.y + hs * 0.85);
      ctx.fill();
    } else {
      ctx.strokeStyle = 'rgba(130, 140, 185, 0.42)';
      ctx.lineWidth = 2; ctx.lineCap = 'round';
      const d = r * 0.36;
      ctx.beginPath();
      ctx.moveTo(pt.x - d, pt.y - d); ctx.lineTo(pt.x + d, pt.y + d);
      ctx.moveTo(pt.x + d, pt.y - d); ctx.lineTo(pt.x - d, pt.y + d);
      ctx.stroke();
    }
    ctx.restore();
  });

  // 5. Completed paths
  Object.values(completedPaths).forEach(path => {
    const age = (now - (path.pulseStart || 0)) / 1000;
    const boost = age < 0.85 ? Math.sin((age / 0.85) * Math.PI) : 0;
    const idle = 0.5 + 0.5 * Math.sin(now * 0.003);
    drawPathCells(path.cells, path.color, {
      lineWidth: 6.5 + boost * 3.5,
      glow: 14 + boost * 18 + idle * 4,
      alpha: 1
    });
  });

  // 6. Active stroke
  if (isDragging && activeStroke) {
    drawPathCells(activeStroke.cells, activeStroke.color, {
      lineWidth: 6.5, glow: 18, alpha: 0.96, freeTail: pointerPos
    });
  }

  // 7. Endpoints
  def.pairs.forEach(pair => {
    const isSolved = Boolean(completedPaths[pair.id]);
    [pair.start, pair.end].forEach(node => {
      const pt = gridToPx(node.x, node.y);
      const r = Math.max(13, Math.min(18, boardGeom.step * 0.26));
      ctx.save();
      ctx.shadowColor = pair.color;
      ctx.shadowBlur = isSolved ? 22 : 12;
      ctx.fillStyle = isSolved ? pair.color : '#11143a';
      ctx.strokeStyle = pair.color;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.fillStyle = isSolved ? '#050714' : '#ffffff';
      ctx.beginPath(); ctx.arc(pt.x, pt.y, Math.max(4, r * 0.3), 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    });
  });

  // 8. Reject ring
  if (rejectShake.active) {
    const age = (now - rejectShake.startTime) / 1000;
    if (age < 0.35) {
      const t = age / 0.35;
      ctx.save();
      ctx.strokeStyle = `rgba(255, 111, 145, ${1 - t})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(rejectShake.x, rejectShake.y, 12 + t * 16, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else { rejectShake.active = false; }
  }

  // 9. Fog Mode (Level 4)
  if (def.fogMode) {
    ctx.save();
    const mist = document.createElement('canvas');
    mist.width = canvas.width; mist.height = canvas.height;
    const mctx = mist.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    mctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    mctx.fillStyle = 'rgba(4, 6, 17, 0.965)';
    mctx.fillRect(0, 0, size, size);
    mctx.globalCompositeOperation = 'destination-out';
    const clearLantern = (cx, cy, radius, strength = 0.96) => {
      const g = mctx.createRadialGradient(cx, cy, radius * 0.12, cx, cy, radius);
      g.addColorStop(0, `rgba(0, 0, 0, ${strength})`);
      g.addColorStop(0.65, `rgba(0, 0, 0, ${strength * 0.55})`);
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      mctx.fillStyle = g;
      mctx.beginPath(); mctx.arc(cx, cy, radius, 0, Math.PI * 2); mctx.fill();
    };
    def.pairs.forEach(pair => {
      const s = gridToPx(pair.start.x, pair.start.y);
      clearLantern(s.x, s.y, boardGeom.step * 0.58, 0.94);
      if (completedPaths[pair.id]) {
        completedPaths[pair.id].cells.forEach(cell => {
          const cp = gridToPx(cell.x, cell.y);
          clearLantern(cp.x, cp.y, boardGeom.step * 0.48, 0.85);
        });
      }
    });
    if (activeStroke && activeStroke.cells.length > 0) {
      activeStroke.cells.forEach((cell, idx) => {
        const cp = gridToPx(cell.x, cell.y);
        const isHead = idx === activeStroke.cells.length - 1;
        clearLantern(cp.x, cp.y, isHead ? boardGeom.step * 0.95 : boardGeom.step * 0.42, isHead ? 0.98 : 0.72);
      });
    }
    if (pointerPos) clearLantern(pointerPos.x, pointerPos.y, boardGeom.step * 0.95, 0.98);
    ctx.drawImage(mist, 0, 0, size, size);
    ctx.restore();
  }

  // 10. Fog particles
  fogParticles.forEach(p => {
    ctx.save();
    ctx.globalAlpha = p.alpha;
    ctx.fillStyle = p.color;
    ctx.shadowColor = p.color;
    ctx.shadowBlur = 7;
    ctx.beginPath();
    ctx.arc(p.nx * size, p.ny * size, p.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  // 11. Board Edge Vignette
  const edgeVig = ctx.createRadialGradient(size * 0.5, size * 0.5, size * 0.34, size * 0.5, size * 0.5, size * 0.72);
  edgeVig.addColorStop(0, 'rgba(2, 3, 10, 0)');
  edgeVig.addColorStop(1, 'rgba(2, 3, 10, 0.76)');
  ctx.fillStyle = edgeVig;
  ctx.fillRect(0, 0, size, size);
  ctx.restore();
}

/* ============================================================
   Animation Loop & Boot
   ============================================================ */
let lastTime = performance.now();
let loopStarted = false;
function loop(now) {
  try {
    const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
    lastTime = now;
    fogParticles.forEach(p => {
      p.phase += dt * 0.9;
      p.nx += (p.vx + Math.cos(p.phase) * 0.003) * dt;
      p.ny += p.vy * dt;
      if (p.ny < -0.03) p.ny = 1.03;
      if (p.nx < -0.03) p.nx = 1.03;
      if (p.nx > 1.03) p.nx = -0.03;
    });
    renderFrame(now);
  } catch (err) {}
  requestAnimationFrame(loop);
}

canvas.addEventListener('mousedown', handlePointerDown);
canvas.addEventListener('mousemove', handlePointerMove);
window.addEventListener('mouseup', handlePointerUp);
canvas.addEventListener('touchstart', handlePointerDown, { passive: false });
canvas.addEventListener('touchmove', handlePointerMove, { passive: false });
window.addEventListener('touchend', handlePointerUp, { passive: false });
window.addEventListener('touchcancel', handlePointerUp, { passive: false });
window.addEventListener('resize', updateCanvasDimensions);

function bootGame() {
  if (loopStarted) return;
  loopStarted = true;
  loadStoredZoneGift();
  initLevel(1);
  lastTime = performance.now();
  requestAnimationFrame(loop);
}
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootGame, { once: true });
} else {
  bootGame();
}
window.addEventListener('load', bootGame, { once: true });