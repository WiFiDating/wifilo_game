(() => {
  'use strict';

  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const levelLabel = document.getElementById('levelLabel');
  const winEl = document.getElementById('win');
  const winTitle = document.getElementById('winTitle');
  const winText = document.getElementById('winText');
  const btnWinNext = document.getElementById('btnWinNext');

  const COLORS = {
    pink: '#ff6f91',
    cyan: '#6fd0ff'
  };

  const LEVELS = [
    {
      size: 3, title: 'Erwachen',
      endpoints: [
        { x: 0, y: 0, c: 'pink' },
        { x: 2, y: 2, c: 'pink' }
      ],
      blocks: []
    },
    {
      size: 3, title: 'Der schmale Pfad',
      endpoints: [
        { x: 0, y: 0, c: 'pink' },
        { x: 2, y: 2, c: 'pink' }
      ],
      blocks: [[1, 0], [1, 1]]
    },
    {
      size: 4, title: 'Zwei Lichter',
      endpoints: [
        { x: 0, y: 0, c: 'pink' },
        { x: 0, y: 3, c: 'pink' },
        { x: 3, y: 0, c: 'cyan' },
        { x: 3, y: 3, c: 'cyan' }
      ],
      blocks: []
    },
    {
      size: 4, title: 'Der Nebelzug',
      endpoints: [
        { x: 0, y: 0, c: 'pink' },
        { x: 3, y: 3, c: 'pink' }
      ],
      blocks: [[1, 1], [2, 2]],
      fog: true
    },
    {
      size: 5, title: 'Das Sternennetz',
      endpoints: [
        { x: 0, y: 0, c: 'pink' },
        { x: 4, y: 4, c: 'pink' },
        { x: 1, y: 1, c: 'cyan' },
        { x: 3, y: 3, c: 'cyan' }
      ],
      blocks: [[2, 2]]
    },
    {
      size: 5, title: 'Die Schattenwurzel',
      endpoints: [
        { x: 0, y: 0, c: 'pink' },
        { x: 4, y: 4, c: 'pink' }
      ],
      blocks: [[2, 1], [1, 2], [2, 2], [3, 2], [2, 3]]
    },
    {
      size: 5, title: 'Das Herz der Zone',
      endpoints: [
        { x: 0, y: 0, c: 'pink' },
        { x: 4, y: 4, c: 'pink' },
        { x: 1, y: 3, c: 'cyan' },
        { x: 3, y: 1, c: 'cyan' }
      ],
      blocks: [[2, 2]],
      weave: [[2, 1]]
    }
  ];

  let W = 360, H = 360, PAD = 40;
  let levelIndex = 0;
  let level = LEVELS[0];
  let paths = [];
  let current = null;
  let pointer = { x: 0, y: 0, active: false };
  let lastTime = 0;
  let particles = [];

  const key = (x, y) => `${x},${y}`;

  function initParticles() {
    particles = [];
    for (let i = 0; i < 26; i++) {
      particles.push({
        x: Math.random(),
        y: Math.random(),
        r: 1 + Math.random() * 2.2,
        a: 0.08 + Math.random() * 0.18,
        vx: (Math.random() - 0.5) * 0.00003,
        vy: -0.00002 - Math.random() * 0.00004
      });
    }
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    W = rect.width;
    H = rect.height;
    PAD = Math.min(W, H) * 0.13;
    render();
  }

  function gridPoint(x, y) {
    const spanX = W - PAD * 2;
    const spanY = H - PAD * 2;
    return {
      x: PAD + (spanX * x) / (level.size - 1),
      y: PAD + (spanY * y) / (level.size - 1)
    };
  }

  function blockSet() {
    return new Set((level.blocks || []).map(([x, y]) => key(x, y)));
  }

  function weaveSet() {
    return new Set((level.weave || []).map(([x, y]) => key(x, y)));
  }

  function endpointAt(x, y) {
    return level.endpoints.find(e => e.x === x && e.y === y) || null;
  }

  function pathOccupied(x, y) {
    const k = key(x, y);
    return paths.some(p => p.points.some(pt => key(pt.x, pt.y) === k));
  }

  function currentContains(x, y) {
    return current && current.points.some(pt => pt.x === x && pt.y === y);
  }

  function startLevel(index) {
    levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
    level = LEVELS[levelIndex];
    paths = [];
    current = null;
    winEl.style.display = 'none';
    levelLabel.textContent = `I · ${levelIndex + 1}/${LEVELS.length}`;
    render();
  }

  function nearestGridPoint(px, py) {
    let best = null;
    let bestD = 1e9;
    for (let x = 0; x < level.size; x++) {
      for (let y = 0; y < level.size; y++) {
        const p = gridPoint(x, y);
        const d = Math.hypot(p.x - px, p.y - py);
        if (d < bestD) {
          bestD = d;
          best = { x, y, px: p.x, py: p.y, d };
        }
      }
    }
    return bestD < Math.min(W, H) * 0.095 ? best : null;
  }

  function pointerPosition(ev) {
    const rect = canvas.getBoundingClientRect();
    const t = ev.touches ? ev.touches[0] : ev;
    return {
      x: (t.clientX - rect.left) * (W / rect.width),
      y: (t.clientY - rect.top) * (H / rect.height)
    };
  }

  function colorDone(color) {
    return paths.some(p => p.color === color);
  }

  function canStartAt(endpoint) {
    if (colorDone(endpoint.c)) return false;
    if (pathOccupied(endpoint.x, endpoint.y)) return false;
    return true;
  }

  function onPointerDown(ev) {
    ev.preventDefault();
    const pos = pointerPosition(ev);
    pointer.x = pos.x;
    pointer.y = pos.y;
    pointer.active = true;

    const near = nearestGridPoint(pos.x, pos.y);
    if (!near) return;

    const ep = endpointAt(near.x, near.y);
    if (!ep) return;
    if (!canStartAt(ep)) return;

    current = { color: ep.c, points: [{ x: ep.x, y: ep.y }] };
    render();
  }

  function onPointerMove(ev) {
    if (!current) {
      const pos = pointerPosition(ev);
      pointer.x = pos.x;
      pointer.y = pos.y;
      return;
    }
    ev.preventDefault();
    const pos = pointerPosition(ev);
    pointer.x = pos.x;
    pointer.y = pos.y;

    const near = nearestGridPoint(pos.x, pos.y);
    if (!near) return;

    const last = current.points[current.points.length - 1];
    if (near.x === last.x && near.y === last.y) return;

    // Backtracking: zurück zum vorherigen Punkt
    if (current.points.length >= 2) {
      const prev = current.points[current.points.length - 2];
      if (near.x === prev.x && near.y === prev.y) {
        current.points.pop();
        render();
        return;
      }
    }

    if (currentContains(near.x, near.y)) return;

    const dist = Math.abs(near.x - last.x) + Math.abs(near.y - last.y);
    if (dist !== 1) return;

    if (blockSet().has(key(near.x, near.y))) return;
    if (pathOccupied(near.x, near.y)) return;

    const ep = endpointAt(near.x, near.y);
    if (ep && ep.c !== current.color) return;

    current.points.push({ x: near.x, y: near.y });

    if (ep && ep.c === current.color) {
      paths.push(current);
      current = null;
      checkWin();
    }
    render();
  }

  function onPointerUp(ev) {
    if (ev) ev.preventDefault();
    pointer.active = false;
    if (current) {
      current = null;
      render();
    }
  }

  function checkWin() {
    const colors = [...new Set(level.endpoints.map(e => e.c))];
    const allColorsDone = colors.every(c => paths.some(p => p.color === c));
    const weave = weaveSet();
    const allWeaveUsed = [...weave].every(k =>
      paths.some(p => p.points.some(pt => key(pt.x, pt.y) === k))
    );

    if (allColorsDone && allWeaveUsed) {
      setTimeout(() => {
        if (levelIndex === LEVELS.length - 1) {
          winTitle.textContent = 'Akt I abgeschlossen';
          winText.textContent = 'Du hast das Herz der Zone gewebt. Das Muster kann als Zonen-Geschenk gespeichert werden.';
          btnWinNext.textContent = 'Von vorn';
        } else {
          winTitle.textContent = 'Faden gesponnen!';
          winText.textContent = 'Level abgeschlossen. Bereit für den nächsten Nebelzug?';
          btnWinNext.textContent = 'Weiter';
        }
        winEl.style.display = 'flex';
      }, 250);
    }
  }

  function render() {
    if (!W || !H) return;
    ctx.clearRect(0, 0, W, H);

    // Hintergrund
    const bg = ctx.createRadialGradient(W / 2, H / 2, 10, W / 2, H / 2, Math.max(W, H));
    bg.addColorStop(0, '#11143a');
    bg.addColorStop(1, '#040612');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Ferne Schattenberge
    drawHills();

    // Nebelpartikel
    ctx.save();
    particles.forEach(p => {
      const x = ((p.x % 1) + 1) % 1 * W;
      const y = ((p.y % 1) + 1) % 1 * H;
      ctx.globalAlpha = p.a;
      ctx.fillStyle = '#9fb4ff';
      ctx.beginPath();
      ctx.arc(x, y, p.r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();

    // Raster dezent
    drawGrid();

    // Blöcke
    drawBlocks();

    // Web-Knoten
    drawWeave();

    // Fertige Pfade
    paths.forEach(drawPath);

    // Aktueller Pfad
    if (current) drawPath(current, true);

    // Endpunkte (normal)
    drawEndpoints();

    // Nebel-Ebene (Level 4), Endpunkte bleiben sichtbar
    if (level.fog) {
      drawFog();
      drawEndpoints(true);
      drawWeave();
    }

    // Vignette
    drawVignette();
  }

  function drawHills() {
    ctx.save();
    ctx.fillStyle = 'rgba(8,10,26,0.9)';
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 6) {
      const y = H * 0.84 + Math.sin(x * 0.017 + 1.2) * 16 + Math.sin(x * 0.045) * 6;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(4,6,16,0.95)';
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 6) {
      const y = H * 0.9 + Math.sin(x * 0.025 + 3.1) * 10;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawGrid() {
    ctx.save();
    ctx.strokeStyle = level.fog ? 'rgba(160,175,255,0.07)' : 'rgba(160,175,255,0.12)';
    ctx.lineWidth = 1;
    for (let i = 0; i < level.size; i++) {
      const a = gridPoint(i, 0);
      const b = gridPoint(i, level.size - 1);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();

      const c = gridPoint(0, i);
      const d = gridPoint(level.size - 1, i);
      ctx.beginPath();
      ctx.moveTo(c.x, c.y);
      ctx.lineTo(d.x, d.y);
      ctx.stroke();
    }

    // Kleine Punkte an allen Rasterkreuzungen
    ctx.fillStyle = 'rgba(180,190,255,0.18)';
    for (let x = 0; x < level.size; x++) {
      for (let y = 0; y < level.size; y++) {
        const p = gridPoint(x, y);
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawBlocks() {
    const set = blockSet();
    set.forEach(k => {
      const [x, y] = k.split(',').map(Number);
      const p = gridPoint(x, y);
      ctx.save();
      ctx.fillStyle = '#161a33';
      ctx.strokeStyle = '#2a2f52';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(p.x, p.y, Math.min(W, H) * 0.032, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = '#0a0d1c';
      ctx.lineWidth = 3;
      const r = Math.min(W, H) * 0.014;
      ctx.beginPath();
      ctx.moveTo(p.x - r, p.y - r);
      ctx.lineTo(p.x + r, p.y + r);
      ctx.moveTo(p.x + r, p.y - r);
      ctx.lineTo(p.x - r, p.y + r);
      ctx.stroke();
      ctx.restore();
    });
  }

  function drawWeave() {
    const set = weaveSet();
    set.forEach(k => {
      const [x, y] = k.split(',').map(Number);
      const p = gridPoint(x, y);
      const used = paths.some(path => path.points.some(pt => key(pt.x, pt.y) === k));
      ctx.save();
      ctx.strokeStyle = used ? 'rgba(111,208,255,0.85)' : 'rgba(200,210,255,0.35)';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.arc(p.x, p.y, Math.min(W, H) * 0.04, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = used ? '#6fd0ff' : 'rgba(200,210,255,0.5)';
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }

  function drawPath(path, isCurrent = false) {
    if (!path.points || path.points.length < 2) return;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = COLORS[path.color] || '#fff';
    ctx.shadowColor = ctx.strokeStyle;
    ctx.shadowBlur = isCurrent ? 12 : 16;
    ctx.lineWidth = Math.max(5, Math.min(W, H) * 0.018);
    if (path.color === 'cyan') ctx.setLineDash([9, 7]);
    else ctx.setLineDash([]);

    ctx.beginPath();
    const first = gridPoint(path.points[0].x, path.points[0].y);
    ctx.moveTo(first.x, first.y);
    for (let i = 1; i < path.points.length; i++) {
      const p = gridPoint(path.points[i].x, path.points[i].y);
      ctx.lineTo(p.x, p.y);
    }
    ctx.stroke();
    ctx.restore();
  }

  function drawEndpoints(beaconOnly = false) {
    level.endpoints.forEach(ep => {
      const p = gridPoint(ep.x, ep.y);
      const color = COLORS[ep.c];
      const done = colorDone(ep.c);
      const r = Math.min(W, H) * 0.045;

      ctx.save();
      ctx.shadowColor = color;
      ctx.shadowBlur = beaconOnly ? 24 : 14;
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      if (ep.c === 'cyan') ctx.setLineDash([4, 4]);
      else ctx.setLineDash([]);

      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = done ? color : 'rgba(10,12,30,0.9)';
      ctx.beginPath();
      ctx.arc(p.x, p.y, r * 0.42, 0, Math.PI * 2);
      ctx.fill();

      if (ep.c === 'cyan') {
        ctx.fillStyle = '#0a0d1c';
        const s = r * 0.28;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y - s);
        ctx.lineTo(p.x + s, p.y);
        ctx.lineTo(p.x, p.y + s);
        ctx.lineTo(p.x - s, p.y);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(p.x, p.y, r * 0.18, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });
  }

  function drawFog() {
    const lightX = pointer.active ? pointer.x : W / 2;
    const lightY = pointer.active ? pointer.y : H / 2;
    const maxR = Math.max(W, H) * 0.9;
    const g = ctx.createRadialGradient(lightX, lightY, 30, lightX, lightY, maxR);
    g.addColorStop(0, 'rgba(5,7,20,0)');
    g.addColorStop(0.45, 'rgba(5,7,20,0.45)');
    g.addColorStop(1, 'rgba(5,7,20,0.9)');
    ctx.save();
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  function drawVignette() {
    const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.2, W / 2, H / 2, Math.max(W, H) * 0.75);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(0,0,0,0.55)');
    ctx.save();
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  function loop(time) {
    if (!lastTime) lastTime = time;
    const dt = Math.min(40, time - lastTime);
    lastTime = time;

    particles.forEach(p => {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.y < -0.05) { p.y = 1.05; p.x = Math.random(); }
    });

    render();
    requestAnimationFrame(loop);
  }

  // Events
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointercancel', onPointerUp);
  canvas.addEventListener('pointerleave', onPointerUp);

  document.getElementById('btnReset').addEventListener('click', () => {
    paths = [];
    current = null;
    winEl.style.display = 'none';
    render();
  });

  document.getElementById('btnPrev').addEventListener('click', () => startLevel(levelIndex - 1));
  document.getElementById('btnNext').addEventListener('click', () => startLevel(levelIndex + 1));
  btnWinNext.addEventListener('click', () => {
    if (levelIndex === LEVELS.length - 1) startLevel(0);
    else startLevel(levelIndex + 1);
  });

  window.addEventListener('resize', resize);
  window.addEventListener('orientationchange', () => setTimeout(resize, 200));

  initParticles();
  resize();
  startLevel(0);
  requestAnimationFrame(loop);
})();
