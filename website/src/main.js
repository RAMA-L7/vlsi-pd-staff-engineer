import { REPO_META, QUALIFICATION_MATRIX } from './data/repoData.js';
import { mountDieViewer } from './components/dieViewer.js';
import { mountPipelineDag } from './components/pipelineDag.js';
import { mountDesignWorkbench } from './components/designWorkbench.js';
import { mountAgentRoster } from './components/agentRoster.js';
import { mountProvenanceLedger } from './components/provenanceLedger.js';

function initTheme() {
  const saved = localStorage.getItem('vlsi-pd-theme');
  const root = document.documentElement;
  if (saved === 'paper') root.setAttribute('data-theme', 'paper');

  const btn = document.getElementById('theme-toggle');
  const syncLabel = () => {
    const isPaper = root.getAttribute('data-theme') === 'paper';
    btn.textContent = isPaper ? 'Theme: Blueprint Paper' : 'Theme: GDSII Graphite';
  };
  syncLabel();

  btn.addEventListener('click', () => {
    const isPaper = root.getAttribute('data-theme') === 'paper';
    if (isPaper) {
      root.removeAttribute('data-theme');
      localStorage.setItem('vlsi-pd-theme', 'graphite');
    } else {
      root.setAttribute('data-theme', 'paper');
      localStorage.setItem('vlsi-pd-theme', 'paper');
    }
    syncLabel();
  });
}

function mountQualificationSection(container) {
  let tableOpen = false;
  let activeFilter = 'all';

  const tcSegments = Array.from({ length: 16 }, () => `<div class="seg-cell" title="PASS"></div>`).join('');
  const socSegments = Array.from({ length: 16 }, (_, i) => {
    const isFail = i === 11 || i === 15; // 12_sta & 15_lvs as-run
    return `<div class="seg-cell ${isFail ? 'is-fail' : ''}" title="${isFail ? 'FAIL (retained)' : 'PASS'}"></div>`;
  }).join('');

  container.innerHTML = `
    <div class="section-header">
      <div>
        <div class="section-kicker">01 · Project Current State</div>
        <h2 class="section-title">Visual Status Block Diagram &amp; Audit Scope</h2>
      </div>
      <button type="button" class="drawer-toggle" id="toggle-matrix-drawer">Inspect Raw Matrix (8 rows) ▾</button>
    </div>

    <div class="state-visual-grid">
      <!-- Left: Metrology Image + 2/5 External Audit Visual -->
      <div class="media-card">
        <div class="media-card-img-wrap">
          <img src="./assets/img/wafer-metrology.jpg" alt="Optical wafer probe metrology station in cleanroom" />
          <div class="media-card-overlay">
            <div class="audit-score-badge">
              <span class="audit-score-num">2 / 5</span>
              <div>
                <div class="status-tag status-warn">NOT READY · 2026-11-26 Audit</div>
                <div style="font-size:0.8rem;color:#e2e8f0;margin-top:0.3rem;">Supervised Academic / Research Demonstration</div>
              </div>
            </div>
          </div>
        </div>
        <div class="panel-body" style="background:var(--bg-surface);display:grid;grid-template-columns:repeat(3,1fr);gap:0.65rem;">
          <div>
            <div class="mini-metric-lbl">Pytest Suite</div>
            <div class="mini-metric-val">613 PASS</div>
          </div>
          <div>
            <div class="mini-metric-lbl">Collateral</div>
            <div class="mini-metric-val">22 / 22 SHA</div>
          </div>
          <div>
            <div class="mini-metric-lbl">Host Breadth</div>
            <div class="mini-metric-val">1 Win + WSL</div>
          </div>
        </div>
      </div>

      <!-- Right: Visual Dual-Design Gauges + Scope Block Diagram -->
      <div class="scorecards-stack">
        <div class="design-gauge-card">
          <div class="gauge-head">
            <span class="mono" style="font-weight:600;font-size:0.88rem;">test_counter</span>
            <span class="status-tag status-pass">DEMONSTRATED</span>
          </div>
          <div class="seg-bar" aria-label="16 of 16 stages passing">${tcSegments}</div>
          <div class="mono" style="font-size:0.71rem;color:var(--ink-secondary);">16/16 stages · 20/20 bit-identical · topology-only LVS</div>
          <div class="mini-metrics">
            <div>
              <div class="mini-metric-lbl">Checks</div>
              <div class="mini-metric-val" style="color:var(--status-pass);">95 / 95</div>
            </div>
            <div>
              <div class="mini-metric-lbl">SS WNS</div>
              <div class="mini-metric-val">+2.67 ns</div>
            </div>
            <div>
              <div class="mini-metric-lbl">DRC</div>
              <div class="mini-metric-val">0 / 295</div>
            </div>
          </div>
        </div>

        <div class="design-gauge-card">
          <div class="gauge-head">
            <span class="mono" style="font-weight:600;font-size:0.88rem;">soc_ctrl</span>
            <span class="status-tag status-fail">FAILED QUAL</span>
          </div>
          <div class="seg-bar" aria-label="14 of 16 stages passing, 2 retained failures">${socSegments}</div>
          <div class="mono" style="font-size:0.71rem;color:var(--ink-secondary);">14/16 stages · 8/8 EQY PASS · SS &amp; LVS gate retained</div>
          <div class="mini-metrics">
            <div>
              <div class="mini-metric-lbl">EQY LEC</div>
              <div class="mini-metric-val" style="color:var(--status-pass);">8 / 8</div>
            </div>
            <div>
              <div class="mini-metric-lbl">SS WNS</div>
              <div class="mini-metric-val" style="color:var(--status-fail);">−2.34 ns</div>
            </div>
            <div>
              <div class="mini-metric-lbl">maj3_2</div>
              <div class="mini-metric-val" style="color:var(--status-fail);">−0.85 ns</div>
            </div>
          </div>
        </div>

        <div class="scope-quad-panel">
          <div class="mono" style="font-size:0.7rem;color:var(--ink-muted);text-transform:uppercase;letter-spacing:0.06em;">
            Capability Boundary Map · Commit ${REPO_META.commit}
          </div>
          <div class="scope-pills">
            <div class="scope-tile">
              <span class="status-tag status-pass">Demonstrated</span>
              <div class="scope-tile-title">15-Stage Std-Cell</div>
              <div class="scope-tile-sub">Yosys, EQY, OpenROAD, OpenSTA, academic DRC</div>
            </div>
            <div class="scope-tile">
              <span class="status-tag status-info">Supported</span>
              <div class="scope-tile-title">Provenance &amp; Gates</div>
              <div class="scope-tile-sub">SHA-256 pins, preflight, N1–N7 fault suite</div>
            </div>
            <div class="scope-tile">
              <span class="status-tag status-warn">No-Macros / N/A</span>
              <div class="scope-tile-title">Macro Flow</div>
              <div class="scope-tile-sub">Standard-cell only; I/O LVS pin match unresolved</div>
            </div>
            <div class="scope-tile">
              <span class="status-tag status-fail">Unsupported</span>
              <div class="scope-tile-title">Signoff &amp; Physics</div>
              <div class="scope-tile-sub">IR drop, EM, antenna, UPF closure, QRC, foundry deck</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="panel" id="matrix-drawer" style="margin-top:1.1rem;" hidden>
      <div class="panel-header" style="flex-wrap:wrap;">
        <span class="panel-title">Authoritative Qualification Matrix (${REPO_META.commit})</span>
        <div class="seg-group" id="qual-filter" role="tablist">
          <button class="seg-btn is-active" data-qfilter="all">All</button>
          <button class="seg-btn" data-qfilter="demonstrated">Demonstrated</button>
          <button class="seg-btn" data-qfilter="failed">Failed</button>
          <button class="seg-btn" data-qfilter="unsupported">Unsupported</button>
        </div>
      </div>
      <div class="panel-body" style="padding:0;">
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Check / Capability</th>
                <th>Verdict</th>
                <th>Recorded Evidence</th>
                <th>Conditions &amp; Limits</th>
              </tr>
            </thead>
            <tbody id="qual-tbody"></tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  const drawer = container.querySelector('#matrix-drawer');
  const toggleBtn = container.querySelector('#toggle-matrix-drawer');
  const tbody = container.querySelector('#qual-tbody');

  function renderRows() {
    const rows =
      activeFilter === 'all'
        ? QUALIFICATION_MATRIX
        : QUALIFICATION_MATRIX.filter((r) => r.category === activeFilter);

    tbody.innerHTML = rows
      .map(
        (r) => `
      <tr>
        <td><strong>${r.capability}</strong></td>
        <td><span class="status-tag status-${r.tone}">${r.status}</span></td>
        <td class="mono" style="font-size:0.75rem;color:var(--ink-primary);">${r.evidence}</td>
        <td style="font-size:0.8rem;">${r.limits}</td>
      </tr>`
      )
      .join('');
  }

  toggleBtn.addEventListener('click', () => {
    tableOpen = !tableOpen;
    drawer.hidden = !tableOpen;
    toggleBtn.textContent = tableOpen ? 'Hide Raw Matrix ▴' : 'Inspect Raw Matrix (8 rows) ▾';
  });

  container.querySelector('#qual-filter').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-qfilter]');
    if (!btn) return;
    container.querySelectorAll('[data-qfilter]').forEach((b) => b.classList.remove('is-active'));
    btn.classList.add('is-active');
    activeFilter = btn.dataset.qfilter;
    renderRows();
  });

  renderRows();
}

function initCopyHandlers() {
  document.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-copy-text]');
    if (!btn) return;
    const text = btn.getAttribute('data-copy-text');
    if (!text) return;
    const original = btn.textContent;
    try {
      await navigator.clipboard.writeText(text);
      btn.textContent = 'Copied';
      setTimeout(() => {
        btn.textContent = original;
      }, 1400);
    } catch {
      btn.textContent = 'Copy manually';
      setTimeout(() => {
        btn.textContent = original;
      }, 1400);
    }
  });
}

function initScrollEffects() {
  const links = Array.from(document.querySelectorAll('.rail-link'));
  const sections = Array.from(document.querySelectorAll('.section'));

  if (!('IntersectionObserver' in window) || !sections.length) {
    sections.forEach((s) => s.classList.add('is-visible'));
    return;
  }

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add('is-visible');
      });
    },
    { threshold: 0.08 }
  );

  sections.forEach((s, idx) => {
    if (idx === 0) s.classList.add('is-visible');
    else s.classList.add('reveal');
    revealObserver.observe(s);
  });

  const spyObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = `#${entry.target.id}`;
        links.forEach((l) => l.classList.toggle('is-active', l.getAttribute('href') === id));
      });
    },
    { rootMargin: '-25% 0px -60% 0px', threshold: 0.01 }
  );

  sections.forEach((s) => spyObserver.observe(s));
}

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initCopyHandlers();
  mountDieViewer(document.getElementById('die-viewer-root'));
  mountQualificationSection(document.getElementById('qualification'));
  mountPipelineDag(document.getElementById('pipeline'));
  mountDesignWorkbench(document.getElementById('designs'));
  mountAgentRoster(document.getElementById('agents'));
  mountProvenanceLedger(document.getElementById('provenance'));
  initScrollEffects();
});
