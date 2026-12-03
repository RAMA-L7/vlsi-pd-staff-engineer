# vlsi-pd-staff-engineer-web — Compact Project State

Source repo: `https://github.com/RAMA-L7/vlsi-pd-staff-engineer`
HEAD: `849fe91` (baseline `45e4251`, tree `00b0418`) · Local preview: `http://127.0.0.1:4177` (`node scripts/serve.js`)
GitHub auth verified: `gh` logged in as `RAMA-L7` (`repo`, `workflow` scopes); remote branches: `main`, `feature/F-01-claude-agent-discovery`, `fix/clean-checkout-integrity`, `fix/integrity-checker-eol`.

## Architecture & File Map
- `index.html` — Swiss grid layout, `HEAD 849fe91` header, Theme toggle (`GDSII Graphite` / `Blueprint Paper`), left rail (`00`–`06`), CLI Quick Start.
- `src/data/repoData.js` — Single source of truth: `QUALIFICATION_MATRIX` (8 rows), `PIPELINE_STAGES` (`00_preflight` + `01`–`15`), `DESIGNS` (`test_counter`, `soc_ctrl`), `PHASE18P_CANDIDATES`, `NEGATIVE_TESTS` (`N1`–`N7`), `AGENTS` (9), `SKILLS` (10), `FORENSIC_PHASES` (4), `PINS_COLLATERAL` (22: 12 required, 10 info).
- `src/components/dieViewer.js` — Hero `3D Die Render` (`assets/img/hero-sky130-die.jpg`) + playable `Animated Flow Reel` canvas (`test_counter` vs `soc_ctrl`, 6 toggleable physical layers).
- `src/components/pipelineDag.js` — Interactive theme-aware SVG 16-stage DAG + 3-gate loop + click-to-inspect strip.
- `src/components/designWorkbench.js` — `assets/img/silicon-stack.jpg` + TT/SS/FF timing bars + Phase 18P carry bars + `N1`–`N7` fault shields + RTL/SDC code tabs.
- `src/components/agentRoster.js` — Theme-aware Hub-and-Spoke SVG (`run_regression.ps1` + `assistant/controller.py`) + 9 agents + 10 skills + `STOP AT ECO #3` 4-phase debugger.
- `src/components/provenanceLedger.js` — 4-step commit boundary (`exp.json` vs `state.json:run_status`) + collapsible 22-pin SHA-256 table.
- `src/main.js` — Theme switcher, Section 01 `wafer-metrology.jpg` + 16-segment `test_counter`/`soc_ctrl` gauges + `2/5` external audit map + scroll reveals.
- `src/styles/{tokens,layout,components}.css` — Graphite & Blueprint Paper CSS variables, grid, animations.

## Verified Engineering Numbers (Do Not Drift)
- **External audit (2026-11-26)**: `NOT READY`, `2 / 5 — Weak`; `pytest`: `613 passed / 5 skipped` (1 Windows + WSL host).
- **`test_counter`**: `16/16` stages PASS, `95/95` checks, `20/20` bit-identical, `28` cells, `120×60 µm` die (`14` rows, `66` well taps), TT `+5.4550 ns`, SS `+2.6745 ns`, FF `+5.7003 ns`, DRC `0/295` categories, LVS topology-only.
- **`soc_ctrl`**: `14/16` stages PASS, mapped EQY `8/8` PASS, DRC `0`, SS setup FAIL (`−2.3378 ns` baseline / `−0.852429 ns` routed `maj3_2`), as-run LVS gate FAIL retained.
- **Unsupported / Out of scope**: IR drop, EM, antenna, UPF closure, macro placement (`NA-RULE:NO-MACROS`), post-fill extraction, foundry signoff.
