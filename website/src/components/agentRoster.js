import { AGENTS, SKILLS, FORENSIC_PHASES } from '../data/repoData.js';

const AGENT_SVG_NODES = [
  { id: 'synthesis-engineer', x: 35, y: 24, label: '01 synthesis' },
  { id: 'floorplan-engineer', x: 35, y: 74, label: '04/07 floorplan' },
  { id: 'placement-engineer', x: 35, y: 124, label: '05 placement' },
  { id: 'cts-engineer', x: 35, y: 174, label: '06 cts' },
  { id: 'routing-engineer', x: 35, y: 224, label: '09/10 routing' },
  { id: 'signoff-engineer', x: 35, y: 274, label: '11–15 signoff' },
  { id: 'lec-verifier', x: 515, y: 74, label: 'LEC Verifier' },
  { id: 'low-power-verifier', x: 515, y: 154, label: 'Low Power' },
  { id: 'forensic-eco-debugger', x: 515, y: 244, label: 'Forensic ECO' },
];

export function mountAgentRoster(container) {
  let selectedAgentId = 'forensic-eco-debugger';
  let forensicIdx = 2;

  container.innerHTML = `
    <div class="section-header">
      <div>
        <div class="section-kicker">04 · Multi-Agent Topology &amp; Three-Fix Circuit Breaker</div>
        <h2 class="section-title">9 Specialist Agents &amp; 10 Process Skills</h2>
      </div>
    </div>

    <div class="topology-grid">
      <div class="panel">
        <div class="panel-header">
          <span class="panel-title">Hub-and-Spoke Topology · Click any agent node</span>
          <span class="status-tag status-info">Advisory Prose + Executor Gates</span>
        </div>
        <div class="svg-diagram-shell" style="border-bottom:none;">
          <svg id="agent-topo-svg" viewBox="0 0 690 330" style="width:100%;height:auto;display:block;" role="img" aria-label="Multi-agent topology block diagram"></svg>
        </div>
      </div>

      <div style="display:flex;flex-direction:column;gap:1.1rem;">
        <div class="panel" id="agent-detail"></div>

        <div class="panel">
          <div class="panel-header">
            <span class="panel-title">Four-Phase Forensic Debugger</span>
            <span class="status-tag status-warn">STOP AT ECO #3</span>
          </div>
          <div class="panel-body" id="forensic-box"></div>
        </div>
      </div>
    </div>

    <div class="skill-pills">
      ${SKILLS.map(
        (sk) => `
        <span class="skill-pill">
          <span class="layer-swatch" style="background:${sk.type === 'Rigid' ? 'var(--status-warn)' : 'var(--status-info)'}"></span>
          <span>${sk.name}</span>
          <span style="color:var(--ink-muted);font-size:0.65rem;">${sk.type}</span>
        </span>`
      ).join('')}
    </div>
  `;

  const svgEl = container.querySelector('#agent-topo-svg');
  const detailEl = container.querySelector('#agent-detail');
  const forensicEl = container.querySelector('#forensic-box');

  function renderTopology() {
    const cx = 345;
    const cy = 165;
    const hub = `
      <g transform="translate(${cx - 82}, ${cy - 44})">
        <rect x="0" y="0" width="164" height="88" rx="4" fill="var(--bg-elevated)" stroke="var(--accent)" stroke-width="1.8" />
        <text x="82" y="28" text-anchor="middle" fill="var(--accent)" font-family="IBM Plex Mono, monospace" font-size="10" font-weight="600">DETERMINISTIC HUB</text>
        <text x="82" y="48" text-anchor="middle" fill="var(--ink-primary)" font-family="IBM Plex Mono, monospace" font-size="11" font-weight="600">run_regression.ps1</text>
        <text x="82" y="66" text-anchor="middle" fill="var(--ink-secondary)" font-family="IBM Plex Mono, monospace" font-size="9.5">+ assistant/controller.py</text>
      </g>
    `;

    const edges = AGENT_SVG_NODES.map((n) => {
      const isLeft = n.x < cx;
      const sx = isLeft ? n.x + 140 : n.x;
      const sy = n.y + 18;
      const tx = isLeft ? cx - 82 : cx + 82;
      const ty = cy;
      const isSel = n.id === selectedAgentId;
      const stroke = isSel ? 'var(--accent)' : n.id === 'forensic-eco-debugger' ? 'var(--status-fail-border)' : 'var(--border-strong)';
      return `<path d="M ${sx} ${sy} C ${(sx + tx) / 2} ${sy}, ${(sx + tx) / 2} ${ty}, ${tx} ${ty}" fill="none" stroke="${stroke}" stroke-width="${isSel ? 2 : 1.2}" class="${isSel ? 'anim-flow' : ''}" />`;
    }).join('');

    const nodes = AGENT_SVG_NODES.map((n) => {
      const isSel = n.id === selectedAgentId;
      const isGate = n.id === 'lec-verifier' || n.id === 'low-power-verifier';
      const isForensic = n.id === 'forensic-eco-debugger';
      const dot = isForensic ? '#e04f5f' : isGate ? '#2bb673' : '#5ea1f2';
      return `
        <g class="svg-node-g" data-agent-id="${n.id}" transform="translate(${n.x}, ${n.y})">
          <rect class="svg-node-rect" x="0" y="0" width="140" height="36" rx="3"
            fill="${isSel ? 'var(--bg-elevated)' : 'var(--bg-surface)'}"
            stroke="${isSel ? 'var(--accent)' : 'var(--border-strong)'}"
            stroke-width="${isSel ? 2 : 1.1}" />
          <circle cx="14" cy="18" r="3.5" fill="${dot}" />
          <text x="26" y="22" fill="var(--ink-primary)" font-family="IBM Plex Mono, monospace" font-size="10.5">${n.label}</text>
        </g>
      `;
    }).join('');

    svgEl.innerHTML = `${edges}${hub}${nodes}`;
  }

  function renderAgentDetail() {
    const ag = AGENTS.find((a) => a.id === selectedAgentId) || AGENTS[0];
    detailEl.innerHTML = `
      <div class="panel-header">
        <span class="panel-title">agents/${ag.id}.md</span>
        <span class="status-tag status-muted">${ag.role}</span>
      </div>
      <div class="panel-body">
        <div style="font-family:var(--font-display);font-size:1.12rem;font-weight:600;margin-bottom:0.35rem;">${ag.title}</div>
        <div style="font-size:0.84rem;color:var(--ink-secondary);margin-bottom:0.75rem;">${ag.responsibility}</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.6rem;font-size:0.78rem;">
          <div style="padding:0.55rem;border:1px solid var(--border-subtle);background:var(--bg-inset);border-radius:var(--radius-xs);">
            <div class="mono" style="font-size:0.65rem;color:var(--ink-muted);">TOOLS</div>
            <div class="mono" style="color:var(--ink-primary);margin-top:0.15rem;">${ag.tools}</div>
          </div>
          <div style="padding:0.55rem;border:1px solid var(--border-subtle);background:var(--bg-inset);border-radius:var(--radius-xs);">
            <div class="mono" style="font-size:0.65rem;color:var(--ink-muted);">HARD GATE</div>
            <div style="color:var(--accent-bright);margin-top:0.15rem;">${ag.gates}</div>
          </div>
        </div>
      </div>
    `;
  }

  function renderForensic() {
    const active = FORENSIC_PHASES[forensicIdx];
    forensicEl.innerHTML = `
      <div class="breaker-flow" style="margin-bottom:0.8rem;">
        ${FORENSIC_PHASES.map(
          (p, i) => `
          <button type="button" class="breaker-node ${i === forensicIdx ? 'is-active' : ''}" data-forensic-idx="${i}">
            <div class="mono" style="font-size:0.66rem;color:var(--accent);">${p.phase}</div>
            <div style="font-size:0.74rem;font-weight:600;color:var(--ink-primary);margin-top:0.1rem;">${p.title}</div>
          </button>`
        ).join('')}
      </div>
      <div style="padding:0.72rem 0.85rem;border:1px solid var(--border-subtle);background:var(--bg-inset);border-radius:var(--radius-xs);font-size:0.81rem;">
        <div class="mono" style="font-size:0.7rem;color:var(--status-warn);margin-bottom:0.25rem;">${active.rule}</div>
        <div style="color:var(--ink-secondary);">${active.example}</div>
      </div>
    `;
  }

  svgEl.addEventListener('click', (e) => {
    const g = e.target.closest('[data-agent-id]');
    if (!g) return;
    selectedAgentId = g.dataset.agentId;
    renderTopology();
    renderAgentDetail();
  });

  forensicEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-forensic-idx]');
    if (!btn) return;
    forensicIdx = Number(btn.dataset.forensicIdx);
    renderForensic();
  });

  renderTopology();
  renderAgentDetail();
  renderForensic();
}
