// Hero Instrument: High-Craft Silicon Die Photo + Playable Animated RTL-to-GDSII Flow Reel

const REEL_STAGES = [
  { id: '01_synthesis', label: '01 · Yosys Sky130 HD Mapping', level: 1, sub: 'RTL -> 28 cells (test_counter) / 20 cells (soc_ctrl)' },
  { id: '04_floorplan', label: '04 · 120×60 µm Die & 66 Well Ties', level: 2, sub: '14 std-cell rows · 23 µm tap grid · make_tracks.tcl' },
  { id: '05_placement', label: '05 · RePlAce + OpenDP Legalization', level: 3, sub: 'Zero overlap · cells snapped contiguous to tap cells' },
  { id: '06_cts', label: '06 · TritonCTS Spine (Pre-PDN)', level: 4, sub: 'Clock tree built before PDN to avoid __UNCONNECTED__ nets' },
  { id: '07_pdn', label: '07 · met4 / met5 PDN Grid', level: 5, sub: 'PDN-0185 via stack · VDD/VSS verified connected' },
  { id: '10_detailed_route', label: '10 · TritonRoute Signal Wires', level: 6, sub: 'Manhattan interconnect + 0 DRC violations (295 cats)' },
  { id: '12_sta', label: '12 · Multi-Corner OpenSTA Sweep', level: 7, sub: 'test_counter SS +2.67 ns PASS · soc_ctrl SS −2.34 ns FAIL' },
];

export function mountDieViewer(container) {
  const state = {
    mode: 'photo', // 'photo' | 'reel'
    design: 'test_counter',
    stageIdx: 6,
    playing: false,
    tick: 0,
    layers: {
      wellTaps: true,
      cells: true,
      cts: true,
      pdn: true,
      routes: true,
      criticalPath: true,
    },
  };

  container.innerHTML = `
    <div class="panel die-instrument">
      <div class="die-toolbar">
        <div class="seg-group" role="tablist" aria-label="Visual mode selector">
          <button class="seg-btn is-active" data-view-mode="photo">3D Die Render</button>
          <button class="seg-btn" data-view-mode="reel">Animated Flow Reel</button>
        </div>
        <div class="seg-group" role="tablist" aria-label="Silicon design selector">
          <button class="seg-btn is-active" data-design="test_counter">test_counter</button>
          <button class="seg-btn" data-design="soc_ctrl">soc_ctrl</button>
        </div>
        <span class="status-tag status-pass" id="die-verdict-badge">16/16 PASS</span>
      </div>

      <div class="die-viewport">
        <div class="die-stage-frame">
          <canvas class="die-canvas" id="die-canvas" width="960" height="540" aria-label="Animated RTL to GDSII Flow Reel"></canvas>

          <div class="hero-photo-layer" id="hero-photo-layer">
            <img class="hero-photo-img" src="./assets/img/hero-sky130-die.jpg" alt="Sky130 HD CMOS silicon microchip die with copper power rails and emerald clock traces" />
            <div class="hero-photo-scrim"></div>
            <div class="reel-overlay-caption">
              <span class="reel-pill">
                <span class="live-dot"></span>
                <span id="photo-caption-text">Sky130 HD Standard-Cell Die · 120 × 60 µm · M4/M5 Copper PDN</span>
              </span>
              <button type="button" class="play-btn" id="hero-launch-reel" style="pointer-events:auto;">
                ▶ Play Flow Reel
              </button>
            </div>
          </div>
        </div>

        <div class="reel-controls">
          <button type="button" class="play-btn" id="reel-play-btn">▶ Play</button>
          <input id="die-stage-range" type="range" min="0" max="${REEL_STAGES.length - 1}" value="${state.stageIdx}" aria-label="Scrub RTL-to-GDSII build stage" />
          <span class="mono" id="die-stage-name" style="font-size:0.72rem;color:var(--accent);">${REEL_STAGES[state.stageIdx].label}</span>
        </div>

        <div class="die-hud" id="die-hud"></div>

        <div class="layer-toggles" id="die-layer-toggles"></div>
      </div>
    </div>
  `;

  const canvas = container.querySelector('#die-canvas');
  const ctx = canvas.getContext('2d');
  const photoLayer = container.querySelector('#hero-photo-layer');
  const photoCaption = container.querySelector('#photo-caption-text');
  const hud = container.querySelector('#die-hud');
  const verdictBadge = container.querySelector('#die-verdict-badge');
  const stageRange = container.querySelector('#die-stage-range');
  const stageNameEl = container.querySelector('#die-stage-name');
  const togglesEl = container.querySelector('#die-layer-toggles');
  const playBtn = container.querySelector('#reel-play-btn');

  const LAYER_DEFS = [
    { key: 'wellTaps', label: '66 Well Taps', color: '#64748b' },
    { key: 'cells', label: 'Std Cells', color: '#3b82f6' },
    { key: 'cts', label: 'CTS Spine', color: '#2bb673' },
    { key: 'pdn', label: 'M4/M5 PDN', color: '#d89a52' },
    { key: 'routes', label: 'Routing', color: '#94a3b8' },
    { key: 'criticalPath', label: 'STA Path', color: '#e04f5f' },
  ];

  let animFrameId = null;
  let lastStageAdvance = 0;

  function renderLayerButtons() {
    togglesEl.innerHTML = LAYER_DEFS.map(
      (l) => `
      <button type="button" class="layer-chip ${state.layers[l.key] ? 'is-on' : ''}" data-layer="${l.key}">
        <span class="layer-swatch" style="background:${l.color}"></span>
        <span>${l.label}</span>
      </button>`
    ).join('');
  }

  function syncUi() {
    const isTc = state.design === 'test_counter';
    photoLayer.classList.toggle('is-hidden', state.mode !== 'photo');

    container.querySelectorAll('[data-view-mode]').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.viewMode === state.mode);
    });

    verdictBadge.className = `status-tag ${isTc ? 'status-pass' : 'status-fail'}`;
    verdictBadge.textContent = isTc ? '16/16 PASS' : 'SS STA FAIL';
    stageNameEl.textContent = REEL_STAGES[state.stageIdx].label;
    stageRange.value = String(state.stageIdx);
    playBtn.textContent = state.playing ? '❚❚ Pause' : '▶ Play';

    photoCaption.textContent = isTc
      ? 'test_counter · 120 × 60 µm · 28 Cells · 95/95 Checks PASS'
      : 'soc_ctrl · 20 maj3 Cells · 8/8 LEC PASS · SS WNS −2.34 ns FAIL';

    hud.innerHTML = isTc
      ? `
        <span class="die-hud-chip">DIE: 120 × 60 µm</span>
        <span class="die-hud-chip">ROWS: 14 · TAPS: 66</span>
        <span class="die-hud-chip">TT +5.46 ns · SS +2.67 ns</span>
        <span class="die-hud-chip">DRC: 0 / 295</span>
      `
      : `
        <span class="die-hud-chip">TOP: soc_ctrl · 10 ns SDC</span>
        <span class="die-hud-chip">8 DFFs · 4 Carry Stages</span>
        <span class="die-hud-chip">EQY LEC: 8/8 PASS</span>
        <span class="die-hud-chip" style="border-color:var(--status-fail-border);background:var(--status-fail-bg);color:var(--status-fail)">SS WNS: −2.3378 ns / −0.8524 ns</span>
      `;
  }

  function drawFrame(now = 0) {
    state.tick = now * 0.0022;
    const w = canvas.width;
    const h = canvas.height;
    const stageLevel = REEL_STAGES[state.stageIdx].level;
    const isTc = state.design === 'test_counter';

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#07090c';
    ctx.fillRect(0, 0, w, h);

    // Subtle micron grid
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.035)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 24) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += 24) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    const dieW = 760;
    const dieH = 380;
    const dieX = (w - dieW) / 2;
    const dieY = (h - dieH) / 2 + 10;
    const corePadX = (10 / 120) * dieW;
    const corePadY = (10 / 60) * dieH;
    const coreX = dieX + corePadX;
    const coreY = dieY + corePadY;
    const coreW = dieW - corePadX * 2;
    const coreH = dieH - corePadY * 2;

    // Stage 1 (Synthesis): Gate Cloud Preview before Die Init
    if (stageLevel === 1) {
      ctx.strokeStyle = 'rgba(216, 154, 82, 0.35)';
      ctx.setLineDash([4, 4]);
      ctx.strokeRect(dieX, dieY, dieW, dieH);
      ctx.setLineDash([]);

      const count = isTc ? 28 : 20;
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2 + state.tick * 0.3;
        const rx = w / 2 + Math.cos(angle) * (120 + (i % 3) * 55);
        const ry = h / 2 + Math.sin(angle) * (75 + (i % 4) * 28);
        ctx.fillStyle = i < 4 ? 'rgba(43, 182, 115, 0.35)' : 'rgba(94, 161, 242, 0.3)';
        ctx.strokeStyle = i < 4 ? '#2bb673' : '#5ea1f2';
        ctx.fillRect(rx - 18, ry - 9, 36, 18);
        ctx.strokeRect(rx - 18, ry - 9, 36, 18);
      }
    }

    if (stageLevel >= 2) {
      ctx.strokeStyle = 'rgba(216, 154, 82, 0.65)';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(dieX, dieY, dieW, dieH);

      ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
      ctx.setLineDash([5, 4]);
      ctx.strokeRect(coreX, coreY, coreW, coreH);
      ctx.setLineDash([]);

      const rows = 14;
      const rowH = coreH / rows;
      for (let r = 0; r <= rows; r++) {
        const ry = coreY + r * rowH;
        ctx.strokeStyle = r % 2 === 0 ? 'rgba(94, 161, 242, 0.14)' : 'rgba(224, 79, 95, 0.12)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(coreX, ry);
        ctx.lineTo(coreX + coreW, ry);
        ctx.stroke();
      }

      if (state.layers.wellTaps) {
        ctx.fillStyle = 'rgba(148, 163, 184, 0.45)';
        const tapCols = [0, 0.25, 0.5, 0.75, 0.985];
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < tapCols.length; c++) {
            if (r > 0 && c === 4 && r % 3 === 0) continue;
            ctx.fillRect(coreX + tapCols[c] * (coreW - 6), coreY + r * rowH + 2, 5, rowH - 4);
          }
        }
      }

      const ioPins = isTc
        ? ['clk', 'rst_n', 'enable', 'thr[3:0]', 'count[3:0]', 'at_max', 'over_thr']
        : ['clk', 'cin', 'a[3:0]', 'b[3:0]', 'sum[4:0]', 'carry_out[2:0]'];
      ctx.font = '11px "IBM Plex Mono", monospace';
      ioPins.forEach((pin, i) => {
        const px = dieX + 46 + (i * (dieW - 92)) / Math.max(1, ioPins.length - 1);
        const py = i % 2 === 0 ? dieY - 5 : dieY + dieH + 5;
        ctx.fillStyle = pin === 'clk' ? '#2bb673' : '#d89a52';
        ctx.fillRect(px - 4, i % 2 === 0 ? dieY - 4 : dieY + dieH, 8, 4);
        ctx.fillStyle = '#94a3b8';
        ctx.textAlign = 'center';
        ctx.fillText(pin, px, i % 2 === 0 ? py - 6 : py + 12);
      });

      const cells = isTc ? buildTestCounterCells(coreX, coreY, coreW, coreH, rowH) : buildSocCtrlCells(coreX, coreY, coreW, coreH, rowH);

      if (stageLevel >= 3 && state.layers.cells) {
        cells.forEach((cell) => {
          ctx.fillStyle = cell.isDff ? 'rgba(43, 182, 115, 0.24)' : 'rgba(94, 161, 242, 0.22)';
          ctx.strokeStyle = cell.isDff ? 'rgba(43, 182, 115, 0.8)' : 'rgba(94, 161, 242, 0.72)';
          ctx.lineWidth = 1.1;
          ctx.fillRect(cell.x, cell.y, cell.w, cell.h);
          ctx.strokeRect(cell.x, cell.y, cell.w, cell.h);
          ctx.fillStyle = '#cbd5e1';
          ctx.font = '9px "IBM Plex Mono", monospace';
          ctx.textAlign = 'left';
          ctx.fillText(cell.label, cell.x + 4, cell.y + cell.h / 2 + 3);
        });
      }

      if (stageLevel >= 4 && state.layers.cts) {
        const clkOriginX = dieX + 46;
        const spineY = coreY + coreH * 0.5;
        ctx.strokeStyle = '#2bb673';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(clkOriginX, dieY);
        ctx.lineTo(clkOriginX, spineY);
        ctx.lineTo(coreX + coreW * 0.85, spineY);
        ctx.stroke();

        // Animated clock pulse traveling along spine
        const pulseX = clkOriginX + ((state.tick * 110) % (coreW * 0.85));
        ctx.fillStyle = '#6ee7b7';
        ctx.beginPath();
        ctx.arc(pulseX, spineY, 3.5, 0, Math.PI * 2);
        ctx.fill();

        cells.filter((c) => c.isDff).forEach((dff) => {
          const cx = dff.x + dff.w * 0.5;
          const cy = dff.y + dff.h * 0.5;
          ctx.strokeStyle = 'rgba(43, 182, 115, 0.65)';
          ctx.lineWidth = 1.25;
          ctx.beginPath();
          ctx.moveTo(cx, spineY);
          ctx.lineTo(cx, cy);
          ctx.stroke();
          ctx.fillStyle = '#2bb673';
          ctx.fillRect(cx - 3, (spineY + cy) * 0.5 - 3, 6, 6);
        });
      }

      if (stageLevel >= 5 && state.layers.pdn) {
        [coreX + coreW * 0.18, coreX + coreW * 0.48, coreX + coreW * 0.78].forEach((sx) => {
          ctx.fillStyle = 'rgba(216, 154, 82, 0.3)';
          ctx.fillRect(sx - 4, coreY - 8, 8, coreH + 16);
          ctx.fillStyle = 'rgba(216, 154, 82, 0.52)';
          ctx.fillRect(sx + 10, coreY - 8, 6, coreH + 16);
        });
        [coreY + coreH * 0.25, coreY + coreH * 0.75].forEach((sy) => {
          ctx.fillStyle = 'rgba(216, 154, 82, 0.24)';
          ctx.fillRect(coreX - 8, sy - 4, coreW + 16, 8);
        });
      }

      if (stageLevel >= 6 && state.layers.routes) {
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
        ctx.lineWidth = 1;
        for (let i = 0; i < cells.length - 1; i++) {
          const a = cells[i];
          const b = cells[i + 1];
          const ax = a.x + a.w;
          const ay = a.y + a.h * 0.5;
          const bx = b.x;
          const by = b.y + b.h * 0.5;
          const midX = (ax + bx) * 0.5;
          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.lineTo(midX, ay);
          ctx.lineTo(midX, by);
          ctx.lineTo(bx, by);
          ctx.stroke();
        }
      }

      if (stageLevel >= 7 && state.layers.criticalPath) {
        const pathCells = isTc ? cells.slice(0, 5) : cells.filter((c) => c.crit);
        ctx.strokeStyle = isTc ? '#2bb673' : '#e04f5f';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([8, 6]);
        ctx.lineDashOffset = -state.tick * 18;
        for (let i = 0; i < pathCells.length - 1; i++) {
          const a = pathCells[i];
          const b = pathCells[i + 1];
          ctx.beginPath();
          ctx.moveTo(a.x + a.w * 0.8, a.y + a.h * 0.5);
          ctx.lineTo(b.x + b.w * 0.2, a.y + a.h * 0.5);
          ctx.lineTo(b.x + b.w * 0.2, b.y + b.h * 0.5);
          ctx.stroke();
        }
        ctx.setLineDash([]);
      }
    }

    // Top HUD status pill in substrate margin (never touches cells)
    const boxW = isTc ? 310 : 350;
    const boxX = dieX + dieW - boxW;
    const boxY = 12;
    ctx.fillStyle = 'rgba(9, 11, 13, 0.92)';
    ctx.strokeStyle = stageLevel < 7 ? '#d89a52' : isTc ? '#2bb673' : '#e04f5f';
    ctx.lineWidth = 1.2;
    ctx.fillRect(boxX, boxY, boxW, 28);
    ctx.strokeRect(boxX, boxY, boxW, 28);
    ctx.fillStyle = stageLevel < 7 ? '#eab36f' : isTc ? '#6ee7b7' : '#fda4af';
    ctx.font = '600 11px "IBM Plex Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(
      stageLevel < 7
        ? REEL_STAGES[state.stageIdx].label
        : isTc
        ? 'SS WNS: +2.6745 ns · TT +5.46 ns (PASS)'
        : 'SS WNS: −2.3378 ns · 3 violators (FAIL)',
      boxX + 10,
      boxY + 18
    );

    // Stage sub-caption top-left
    ctx.fillStyle = '#94a3b8';
    ctx.font = '10px "IBM Plex Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(REEL_STAGES[state.stageIdx].sub, dieX, 28);

    if (state.playing && state.mode === 'reel') {
      if (now - lastStageAdvance > 1400) {
        lastStageAdvance = now;
        state.stageIdx = (state.stageIdx + 1) % REEL_STAGES.length;
        syncUi();
      }
    }

    if (state.mode === 'reel') {
      animFrameId = requestAnimationFrame(drawFrame);
    } else {
      animFrameId = null;
    }
  }

  function startReel(autoplay = true) {
    state.mode = 'reel';
    state.playing = autoplay;
    if (autoplay) {
      state.stageIdx = 0;
      lastStageAdvance = performance.now();
    }
    syncUi();
    if (!animFrameId) animFrameId = requestAnimationFrame(drawFrame);
  }

  function buildTestCounterCells(cx, cy, cw, ch, rh) {
    const out = [];
    for (let i = 0; i < 4; i++) {
      out.push({ x: cx + 45 + i * 115, y: cy + rh * (2 + (i % 2) * 2) + 2, w: 64, h: rh * 1.4, isDff: true, label: `dff_q${i}` });
    }
    ['xor_0', 'and_1', 'cmp_eq', 'cmp_gt', 'buf_clk', 'inv_rst', 'mux_en', 'maj_c'].forEach((lbl, i) => {
      out.push({ x: cx + 65 + (i % 4) * 125, y: cy + rh * (7 + Math.floor(i / 4) * 3) + 2, w: 54, h: rh * 1.35, isDff: false, label: lbl });
    });
    return out;
  }

  function buildSocCtrlCells(cx, cy, cw, ch, rh) {
    const out = [];
    for (let i = 0; i < 4; i++) {
      out.push({ x: cx + 38 + i * 125, y: cy + rh * 2 + 2, w: 58, h: rh * 1.35, isDff: true, crit: i === 0, label: `qa[${i}]` });
      out.push({ x: cx + 38 + i * 125, y: cy + rh * 4 + 2, w: 58, h: rh * 1.35, isDff: true, crit: false, label: `qb[${i}]` });
    }
    for (let s = 0; s < 4; s++) {
      out.push({ x: cx + 70 + s * 135, y: cy + rh * 8 + 2, w: 76, h: rh * 1.5, isDff: false, crit: true, label: `maj3_${s}` });
      out.push({ x: cx + 70 + s * 135, y: cy + rh * 11 + 2, w: 68, h: rh * 1.35, isDff: false, crit: s === 3, label: `xor3_${s}` });
    }
    return out;
  }

  container.querySelectorAll('[data-view-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.viewMode === 'reel') startReel(true);
      else {
        state.mode = 'photo';
        state.playing = false;
        syncUi();
      }
    });
  });

  container.querySelector('#hero-launch-reel').addEventListener('click', () => startReel(true));

  playBtn.addEventListener('click', () => {
    if (state.mode !== 'reel') {
      startReel(true);
      return;
    }
    state.playing = !state.playing;
    if (state.playing) lastStageAdvance = performance.now();
    syncUi();
  });

  container.querySelectorAll('[data-design]').forEach((btn) => {
    btn.addEventListener('click', () => {
      container.querySelectorAll('[data-design]').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      state.design = btn.dataset.design;
      syncUi();
      drawFrame(performance.now());
    });
  });

  stageRange.addEventListener('input', (e) => {
    state.mode = 'reel';
    state.playing = false;
    state.stageIdx = Number(e.target.value);
    syncUi();
    if (!animFrameId) animFrameId = requestAnimationFrame(drawFrame);
  });

  togglesEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-layer]');
    if (!btn) return;
    state.mode = 'reel';
    state.layers[btn.dataset.layer] = !state.layers[btn.dataset.layer];
    renderLayerButtons();
    syncUi();
    if (!animFrameId) animFrameId = requestAnimationFrame(drawFrame);
  });

  renderLayerButtons();
  syncUi();
  drawFrame(0);
}
