import { DESIGNS, PHASE18P_CANDIDATES, NEGATIVE_TESTS } from '../data/repoData.js';

export function mountDesignWorkbench(container) {
  let activeTab = 'visual';

  container.innerHTML = `
    <div class="section-header">
      <div>
        <div class="section-kicker">03 · Silicon Stack, Timing Bars &amp; Fault Shields</div>
        <h2 class="section-title">test_counter vs. soc_ctrl — Visual Metrics &amp; Source</h2>
      </div>
      <div class="seg-group" id="wb-tabs" role="tablist" aria-label="Silicon comparison view">
        <button class="seg-btn is-active" data-wb-tab="visual">Timing &amp; Carry Charts</button>
        <button class="seg-btn" data-wb-tab="negative">N1–N7 Fault Shields</button>
        <button class="seg-btn" data-wb-tab="rtl">RTL &amp; SDC Code</button>
      </div>
    </div>

    <div id="wb-body"></div>
  `;

  const bodyEl = container.querySelector('#wb-body');

  function renderVisualTab() {
    const timingBars = [
      { label: 'test_counter · FF', slack: '+5.7003 ns', pct: 95, pass: true },
      { label: 'test_counter · TT', slack: '+5.4550 ns', pct: 91, pass: true },
      { label: 'test_counter · SS', slack: '+2.6745 ns', pct: 46, pass: true },
      { label: 'soc_ctrl · maj3_2 SS', slack: '−0.8524 ns', pct: 22, pass: false },
      { label: 'soc_ctrl · Base SS', slack: '−2.3378 ns', pct: 42, pass: false },
    ];

    const carryBars = [
      { label: 'Baseline (maj3_1)', cells: '20 cells', area: '~270.3 µm²', pct: 76, tone: 'var(--status-info)' },
      { label: 'carry_001 (Kogge-Stone)', cells: '32 cells', area: '~340.3 µm²', pct: 96, tone: 'var(--status-warn)' },
      { label: 'carry_002 (Behavioral)', cells: '24 cells', area: '~345.3 µm²', pct: 100, tone: 'var(--status-warn)' },
    ];

    return `
      <div class="silicon-split">
        <div class="media-card">
          <div class="media-card-img-wrap" style="aspect-ratio: 16 / 10;">
            <img src="./assets/img/silicon-stack.jpg" alt="M1 to M5 CMOS copper interconnect stack cutaway" />
            <div class="media-card-overlay">
              <span class="status-tag status-info" style="align-self:flex-start;margin-bottom:0.45rem;">Sky130 HD · M1–M5 Interconnect</span>
              <div style="font-family:var(--font-display);font-size:1.15rem;font-weight:600;color:#fff;">
                20/20 Bit-Identical Artifacts (test_counter)
              </div>
              <div class="mono" style="font-size:0.74rem;color:#cbd5e1;margin-top:0.2rem;">
                OpenRCX SPEF · TT/SS/FF STA · KLayout GDSII BGNLIB-stripped
              </div>
            </div>
          </div>
          <div class="panel-body" style="background:var(--bg-surface);display:grid;grid-template-columns:repeat(2,1fr);gap:0.75rem;">
            <div style="padding:0.65rem;border:1px solid var(--border-subtle);background:var(--bg-inset);border-radius:var(--radius-xs);">
              <div class="mono" style="font-size:0.68rem;color:var(--status-pass);">test_counter · PASS</div>
              <div class="mono" style="font-size:0.95rem;font-weight:600;margin-top:0.15rem;">28 cells · 4 DFF</div>
              <div style="font-size:0.75rem;color:var(--ink-muted);">120×60 µm · 0 violators</div>
            </div>
            <div style="padding:0.65rem;border:1px solid var(--border-subtle);background:var(--bg-inset);border-radius:var(--radius-xs);">
              <div class="mono" style="font-size:0.68rem;color:var(--status-fail);">soc_ctrl · FAIL QUAL</div>
              <div class="mono" style="font-size:0.95rem;font-weight:600;margin-top:0.15rem;">20 cells · 8 DFF</div>
              <div style="font-size:0.75rem;color:var(--ink-muted);">8/8 EQY PASS · SS FAIL</div>
            </div>
          </div>
        </div>

        <div style="display:flex;flex-direction:column;gap:1.1rem;">
          <div class="panel">
            <div class="panel-header">
              <span class="panel-title">Multi-Corner Setup WNS (TT / SS / FF)</span>
              <span class="mono" style="font-size:0.7rem;color:var(--ink-muted);">Green = Slack ≥ 0 · Red = Violation</span>
            </div>
            <div class="panel-body">
              <div class="bar-chart-list">
                ${timingBars
                  .map(
                    (b) => `
                  <div class="bar-row">
                    <span class="mono" style="font-size:0.74rem;color:var(--ink-primary);">${b.label}</span>
                    <div class="bar-track">
                      <div class="bar-fill" style="width:${b.pct}%;background:${b.pass ? 'var(--status-pass)' : 'var(--status-fail)'};"></div>
                    </div>
                    <span class="mono num" style="font-size:0.74rem;text-align:right;color:${b.pass ? 'var(--status-pass)' : 'var(--status-fail)'};">${b.slack}</span>
                  </div>`
                  )
                  .join('')}
              </div>
            </div>
          </div>

          <div class="panel">
            <div class="panel-header">
              <span class="panel-title">Phase 18P Carry Study (soc_ctrl Area &amp; Depth)</span>
              <span class="status-tag status-warn">NO_QUALIFIED_CANDIDATE</span>
            </div>
            <div class="panel-body">
              <div class="bar-chart-list">
                ${carryBars
                  .map(
                    (c) => `
                  <div class="bar-row">
                    <span class="mono" style="font-size:0.73rem;color:var(--ink-primary);">${c.label}</span>
                    <div class="bar-track">
                      <div class="bar-fill" style="width:${c.pct}%;background:${c.tone};"></div>
                    </div>
                    <span class="mono num" style="font-size:0.72rem;text-align:right;color:var(--ink-secondary);">${c.area}</span>
                  </div>`
                  )
                  .join('')}
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderNegativeTab() {
    return `
      <div class="panel">
        <div class="panel-header">
          <span class="panel-title">Negative Test Suite (N1–N7 Fault Injection)</span>
          <span class="status-tag status-pass">7 / 7 FAULTS DETECTED</span>
        </div>
        <div class="panel-body">
          <div class="fault-shield-grid">
            ${NEGATIVE_TESTS.map(
              (n) => `
              <div class="fault-shield">
                <div style="display:flex;justify-content:space-between;align-items:center;">
                  <span class="mono" style="font-weight:700;color:var(--status-pass);font-size:0.86rem;">${n.id}</span>
                  <span class="mono" style="font-size:0.65rem;color:var(--status-pass);">${n.verdict}</span>
                </div>
                <div class="mono" style="font-size:0.7rem;color:var(--ink-primary);">${n.target}</div>
                <div style="font-size:0.74rem;color:var(--ink-secondary);line-height:1.35;">${n.fault}</div>
              </div>`
            ).join('')}
          </div>
        </div>
      </div>
    `;
  }

  function renderRtlTab() {
    return `
      <div class="workbench-split">
        ${[DESIGNS.test_counter, DESIGNS.soc_ctrl]
          .map(
            (d) => `
          <div class="panel">
            <div class="panel-header">
              <span class="panel-title">${d.rtlPath}</span>
              <span class="status-tag status-${d.tone}">${d.id}</span>
            </div>
            <div class="panel-body" style="display:flex;flex-direction:column;gap:0.85rem;">
              <div>
                <div class="code-header">
                  <span>Verilog RTL</span>
                  <button type="button" class="copy-btn" data-copy-text="${escapeAttr(d.rtlCode)}">Copy RTL</button>
                </div>
                <pre class="code-block"><code>${escapeHtml(d.rtlCode)}</code></pre>
              </div>
              <div>
                <div class="code-header">
                  <span>SDC Timing Constraints</span>
                  <button type="button" class="copy-btn" data-copy-text="${escapeAttr(d.sdcCode)}">Copy SDC</button>
                </div>
                <pre class="code-block"><code>${escapeHtml(d.sdcCode)}</code></pre>
              </div>
            </div>
          </div>`
          )
          .join('')}
      </div>
    `;
  }

  function render() {
    if (activeTab === 'visual') bodyEl.innerHTML = renderVisualTab();
    else if (activeTab === 'negative') bodyEl.innerHTML = renderNegativeTab();
    else bodyEl.innerHTML = renderRtlTab();
  }

  container.querySelector('#wb-tabs').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-wb-tab]');
    if (!btn) return;
    container.querySelectorAll('[data-wb-tab]').forEach((b) => b.classList.remove('is-active'));
    btn.classList.add('is-active');
    activeTab = btn.dataset.wbTab;
    render();
  });

  render();
}

function escapeHtml(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function escapeAttr(str) {
  return escapeHtml(str).replace(/"/g, '&quot;');
}
