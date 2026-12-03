import { PINS_COLLATERAL } from '../data/repoData.js';

export function mountProvenanceLedger(container) {
  let query = '';
  let reqFilter = 'all';
  let tableOpen = false;

  container.innerHTML = `
    <div class="section-header">
      <div>
        <div class="section-kicker">05 · Provenance &amp; Commit Boundary</div>
        <h2 class="section-title">Immutable Candidate Identity &amp; 22 SHA-256 Pins</h2>
      </div>
      <button type="button" class="drawer-toggle" id="toggle-pins-drawer">Show 22 SHA-256 Pins ▾</button>
    </div>

    <div class="commit-flow-bar">
      <div class="commit-step">
        <div class="mono" style="font-size:0.68rem;color:var(--accent);">STEP 01 · SNAPSHOT</div>
        <div style="font-weight:600;font-size:0.9rem;margin:0.2rem 0;">CandidateRevision</div>
        <div style="font-size:0.77rem;color:var(--ink-secondary);">Pre-verification workspace hash; post-eval mutations fail closed.</div>
      </div>
      <div class="commit-step">
        <div class="mono" style="font-size:0.68rem;color:var(--accent);">STEP 02 · DEADLINE</div>
        <div style="font-weight:600;font-size:0.9rem;margin:0.2rem 0;">Monotonic Clock</div>
        <div style="font-size:0.77rem;color:var(--ink-secondary);">Bounds verify + eval + persistence; <code>SIMULATED_PASS</code> cannot gate.</div>
      </div>
      <div class="commit-step">
        <div class="mono" style="font-size:0.68rem;color:var(--accent);">STEP 03 · EXT-04 GUARD</div>
        <div style="font-weight:600;font-size:0.9rem;margin:0.2rem 0;">state.json:run_status</div>
        <div style="font-size:0.77rem;color:var(--ink-secondary);"><code>durable_cancellation_requested()</code> checked inside critical lock.</div>
      </div>
      <div class="commit-step">
        <div class="mono" style="font-size:0.68rem;color:var(--status-warn);">STEP 04 · ATOMIC RENAME</div>
        <div style="font-weight:600;font-size:0.9rem;margin:0.2rem 0;">fsync → exp.json</div>
        <div style="font-size:0.77rem;color:var(--ink-secondary);"><code>os.replace()</code> commit boundary; residual callback race disclosed.</div>
      </div>
    </div>

    <div class="panel" id="pins-panel" hidden>
      <div class="panel-header" style="flex-wrap:wrap;">
        <span class="panel-title">assistant/pins.json · 22 Pinned Sky130 HD/HS Collateral Files</span>
        <div style="display:flex;align-items:center;gap:0.6rem;flex-wrap:wrap;">
          <div class="seg-group" id="pin-filter">
            <button class="seg-btn is-active" data-pin-req="all">All (22)</button>
            <button class="seg-btn" data-pin-req="req">Required (12)</button>
            <button class="seg-btn" data-pin-req="opt">Info (10)</button>
          </div>
          <input type="search" id="pin-search" class="search-input" placeholder="Filter by filename, hash, or stage..." aria-label="Filter pinned collateral files" />
        </div>
      </div>
      <div class="panel-body" style="padding:0;">
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Collateral Key</th>
                <th>Scope</th>
                <th>SHA-256 Digest</th>
                <th>Consumed By</th>
              </tr>
            </thead>
            <tbody id="pin-tbody"></tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  const pinsPanel = container.querySelector('#pins-panel');
  const toggleBtn = container.querySelector('#toggle-pins-drawer');
  const tbody = container.querySelector('#pin-tbody');
  const searchInput = container.querySelector('#pin-search');

  function renderRows() {
    const q = query.trim().toLowerCase();
    const filtered = PINS_COLLATERAL.filter((p) => {
      if (reqFilter === 'req' && !p.required) return false;
      if (reqFilter === 'opt' && p.required) return false;
      if (!q) return true;
      return (
        p.key.toLowerCase().includes(q) ||
        p.sha256.toLowerCase().includes(q) ||
        p.usedBy.toLowerCase().includes(q)
      );
    });

    if (!filtered.length) {
      tbody.innerHTML = `<tr><td colspan="4" class="mono" style="text-align:center;padding:1.25rem;color:var(--ink-muted);">No matching collateral pins.</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered
      .map(
        (p) => `
      <tr>
        <td class="mono" style="color:var(--ink-primary);font-size:0.78rem;">${p.key}</td>
        <td><span class="status-tag ${p.required ? 'status-pass' : 'status-muted'}">${p.required ? 'REQUIRED' : 'INFO'}</span></td>
        <td class="hash-cell">${p.sha256.slice(0, 16)}…${p.sha256.slice(-8)}</td>
        <td style="font-size:0.79rem;">${p.usedBy}</td>
      </tr>`
      )
      .join('');
  }

  toggleBtn.addEventListener('click', () => {
    tableOpen = !tableOpen;
    pinsPanel.hidden = !tableOpen;
    toggleBtn.textContent = tableOpen ? 'Hide 22 SHA-256 Pins ▴' : 'Show 22 SHA-256 Pins ▾';
  });

  searchInput.addEventListener('input', (e) => {
    query = e.target.value;
    renderRows();
  });

  container.querySelector('#pin-filter').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-pin-req]');
    if (!btn) return;
    container.querySelectorAll('[data-pin-req]').forEach((b) => b.classList.remove('is-active'));
    btn.classList.add('is-active');
    reqFilter = btn.dataset.pinReq;
    renderRows();
  });

  renderRows();
}
