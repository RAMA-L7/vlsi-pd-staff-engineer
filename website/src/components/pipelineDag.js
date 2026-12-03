import { PIPELINE_STAGES } from '../data/repoData.js';

// Coordinates inside 960x360 SVG Block Diagram
const NODE_POS = {
  '00_preflight':          { x: 20,  y: 26,  short: '00 Preflight' },
  '01_synthesis':          { x: 160, y: 26,  short: '01 Synthesis' },
  '02_lec_generic':        { x: 310, y: 10,  short: '02 Generic LEC' },
  '03_lec_mapped':         { x: 310, y: 66,  short: '03 EQY Mapped' },
  '04_floorplan':          { x: 160, y: 145, short: '04 Floorplan' },
  '05_placement':          { x: 310, y: 145, short: '05 Placement' },
  '06_cts':                { x: 465, y: 145, short: '06 CTS Pre-PDN' },
  '07_pdn':                { x: 625, y: 145, short: '07 PDN Straps' },
  '08_power_connectivity': { x: 785, y: 145, short: '08 PG Check' },
  '09_global_route':       { x: 160, y: 265, short: '09 Global Route' },
  '10_detailed_route':     { x: 300, y: 265, short: '10 Detail Route' },
  '11_extract':            { x: 440, y: 265, short: '11 Extract SPEF' },
  '12_sta':                { x: 575, y: 265, short: '12 STA 3-Corner' },
  '13_gds':                { x: 705, y: 265, short: '13 GDSII' },
  '14_drc':                { x: 825, y: 225, short: '14 DRC' },
  '15_lvs':                { x: 825, y: 295, short: '15 LVS' },
};

const NODE_W = 118;
const NODE_H = 42;

export function mountPipelineDag(container) {
  let selectedId = '06_cts';
  let activeDesign = 'test_counter';

  container.innerHTML = `
    <div class="section-header">
      <div>
        <div class="section-kicker">02 · Interactive Block Diagram</div>
        <h2 class="section-title">16-Stage RTL-to-GDSII Flow &amp; Mandatory 3-Gate Loop</h2>
      </div>
      <div class="seg-group" id="dag-design-switch" role="tablist" aria-label="Pipeline design filter">
        <button class="seg-btn is-active" data-dag-design="test_counter">test_counter (16/16)</button>
        <button class="seg-btn" data-dag-design="soc_ctrl">soc_ctrl (14/16)</button>
      </div>
    </div>

    <div class="panel">
      <div class="panel-header">
        <span class="panel-title">Dependency Block Diagram · Click any stage block to inspect</span>
        <span class="mono" style="font-size:0.71rem;color:var(--accent);">Animated dashes = active execution dependency paths</span>
      </div>

      <div class="svg-diagram-shell">
        <svg class="dag-svg" id="dag-svg" viewBox="0 0 960 360" role="img" aria-label="16-stage RTL-to-GDSII dependency block diagram"></svg>
      </div>

      <div class="stage-strip" id="stage-inspector" aria-live="polite"></div>
    </div>
  `;

  const svgEl = container.querySelector('#dag-svg');
  const inspectorEl = container.querySelector('#stage-inspector');

  function toneColor(status) {
    if (status.startsWith('PASS')) return '#2bb673';
    if (status.startsWith('FAIL')) return '#e04f5f';
    return '#d99b38';
  }

  function renderSvg() {
    const selectedStage = PIPELINE_STAGES.find((s) => s.id === selectedId) || PIPELINE_STAGES[0];
    const edges = [];

    PIPELINE_STAGES.forEach((st) => {
      const dst = NODE_POS[st.id];
      st.deps.forEach((depId) => {
        const src = NODE_POS[depId];
        if (!src || !dst) return;
        const isHighlighted = st.id === selectedId || depId === selectedId;
        const x1 = src.x + NODE_W;
        const y1 = src.y + NODE_H / 2;
        const x2 = dst.x;
        const y2 = dst.y + NODE_H / 2;
        const mx = (x1 + x2) / 2;
        const pathD =
          Math.abs(src.y - dst.y) > 70 && x2 <= x1
            ? `M ${src.x + NODE_W / 2} ${src.y + NODE_H} L ${src.x + NODE_W / 2} ${dst.y - 12} L ${dst.x + NODE_W / 2} ${dst.y - 12} L ${dst.x + NODE_W / 2} ${dst.y}`
            : `M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`;

        edges.push(
          `<path d="${pathD}" fill="none" stroke="${isHighlighted ? '#d89a52' : 'rgba(148,163,184,0.28)'}" stroke-width="${isHighlighted ? 2 : 1.2}" class="${isHighlighted ? 'anim-flow' : ''}" />`
        );
      });
    });

    // Gate verification box inside top-right corner of SVG
    const gateBox = `
      <g transform="translate(500, 12)">
        <rect x="0" y="0" width="440" height="86" rx="4" fill="var(--bg-elevated)" stroke="var(--border-accent)" stroke-dasharray="4 3" />
        <text x="14" y="21" fill="var(--accent)" font-family="IBM Plex Mono, monospace" font-size="10" font-weight="600">MANDATORY 3-CHECK STAGE GATE (EVERY HANDOFF)</text>
        <rect x="14" y="34" width="122" height="36" rx="3" fill="var(--bg-surface)" stroke="var(--status-info-border)" />
        <text x="75" y="56" text-anchor="middle" fill="var(--ink-primary)" font-family="IBM Plex Mono, monospace" font-size="10">1. QoR Audit</text>
        <path d="M136 52 L156 52" stroke="var(--accent)" stroke-width="1.5" class="anim-flow" />
        <rect x="156" y="34" width="122" height="36" rx="3" fill="var(--bg-surface)" stroke="var(--status-pass-border)" />
        <text x="217" y="56" text-anchor="middle" fill="var(--ink-primary)" font-family="IBM Plex Mono, monospace" font-size="10">2. Formal LEC</text>
        <path d="M278 52 L298 52" stroke="var(--accent)" stroke-width="1.5" class="anim-flow" />
        <rect x="298" y="34" width="128" height="36" rx="3" fill="var(--bg-surface)" stroke="var(--status-warn-border)" />
        <text x="362" y="56" text-anchor="middle" fill="var(--ink-primary)" font-family="IBM Plex Mono, monospace" font-size="10">3. Low Power</text>
      </g>
    `;

    const nodes = PIPELINE_STAGES.map((st) => {
      const p = NODE_POS[st.id];
      const status = activeDesign === 'test_counter' ? st.tcStatus : st.socStatus;
      const dotColor = toneColor(status);
      const isSelected = st.id === selectedId;
      const isDep = selectedStage.deps.includes(st.id);

      return `
        <g class="svg-node-g" data-stage-id="${st.id}" transform="translate(${p.x}, ${p.y})">
          <rect class="svg-node-rect" x="0" y="0" width="${NODE_W}" height="${NODE_H}" rx="3"
            fill="${isSelected ? 'var(--bg-elevated)' : 'var(--bg-surface)'}"
            stroke="${isSelected ? 'var(--accent)' : isDep ? 'var(--status-info)' : 'var(--border-strong)'}"
            stroke-width="${isSelected ? 2 : 1.1}" />
          <circle cx="12" cy="14" r="3.5" fill="${dotColor}" />
          <text x="22" y="17" fill="var(--ink-primary)" font-family="IBM Plex Mono, monospace" font-size="10.2" font-weight="600">${p.short}</text>
          <text x="10" y="33" fill="var(--ink-muted)" font-family="IBM Plex Mono, monospace" font-size="8.6">${st.agent}</text>
        </g>
      `;
    }).join('');

    svgEl.innerHTML = `${gateBox}${edges.join('')}${nodes}`;
  }

  function renderInspector() {
    const st = PIPELINE_STAGES.find((s) => s.id === selectedId) || PIPELINE_STAGES[0];
    const tcTone = st.tcStatus.startsWith('PASS') ? 'status-pass' : 'status-fail';
    const socTone = st.socStatus.startsWith('PASS') ? 'status-pass' : 'status-fail';

    inspectorEl.innerHTML = `
      <div>
        <div style="display:flex;align-items:center;gap:0.5rem;flex-wrap:wrap;margin-bottom:0.45rem;">
          <span class="mono" style="font-size:0.86rem;font-weight:600;color:var(--accent);">${st.id}</span>
          <span class="status-tag ${tcTone}">tc: ${st.tcStatus}</span>
          <span class="status-tag ${socTone}">soc: ${st.socStatus}</span>
        </div>
        <div style="font-family:var(--font-display);font-size:1.05rem;font-weight:600;margin-bottom:0.35rem;">${st.name}</div>
        <div class="mono" style="font-size:0.74rem;color:var(--ink-secondary);">${st.tool}</div>
      </div>

      <div>
        <div class="mono" style="font-size:0.68rem;color:var(--ink-muted);text-transform:uppercase;margin-bottom:0.25rem;">I/O &amp; Key Rule</div>
        <div style="font-size:0.8rem;color:var(--ink-secondary);margin-bottom:0.35rem;"><strong style="color:var(--ink-primary);">Out:</strong> ${st.outputs}</div>
        <div style="font-size:0.79rem;color:var(--accent-bright);">${st.note}</div>
      </div>

      <div class="gate-triad">
        <div class="gate-box">
          <div class="gate-box-label">1 · QoR</div>
          <div class="gate-box-val">${st.checks.qor}</div>
        </div>
        <div class="gate-box">
          <div class="gate-box-label">2 · LEC</div>
          <div class="gate-box-val">${st.checks.lec}</div>
        </div>
        <div class="gate-box">
          <div class="gate-box-label">3 · Power</div>
          <div class="gate-box-val">${st.checks.lp}</div>
        </div>
      </div>
    `;
  }

  svgEl.addEventListener('click', (e) => {
    const g = e.target.closest('[data-stage-id]');
    if (!g) return;
    selectedId = g.dataset.stageId;
    renderSvg();
    renderInspector();
  });

  container.querySelector('#dag-design-switch').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-dag-design]');
    if (!btn) return;
    container.querySelectorAll('[data-dag-design]').forEach((b) => b.classList.remove('is-active'));
    btn.classList.add('is-active');
    activeDesign = btn.dataset.dagDesign;
    renderSvg();
  });

  renderSvg();
  renderInspector();
}
