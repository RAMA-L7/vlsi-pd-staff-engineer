# VLSI PD Staff Engineer — Project Website

Interactive technical monograph and engineering workbench for [`RAMA-L7/vlsi-pd-staff-engineer`](https://github.com/RAMA-L7/vlsi-pd-staff-engineer) (commit `849fe91`).

**Live Site:** [https://rama-l7.github.io/vlsi-pd-staff-engineer/](https://rama-l7.github.io/vlsi-pd-staff-engineer/)

## Features

- **Sky130 HD Die & Layer Metrology Canvas** (`src/components/dieViewer.js`): Interactive 120×60 µm floorplan & critical-path overlay for `test_counter` and `soc_ctrl`, with stage scrubbing and toggleable physical layers (66 well ties, standard cells, CTS spine, M4/M5 PDN straps, routing, STA).
- **Authoritative Qualification Matrix**: Filterable truth ledger preserving `DEMONSTRATED`, `SUPPORTED`, `FAILED QUALIFICATION`, and `UNSUPPORTED` disclosures alongside the 2026-11-26 external assessment (`2/5 — NOT READY`).
- **16-Stage DAG & Inspector** (`src/components/pipelineDag.js`): Inspect inputs, outputs, dependencies, and the mandatory 3-gate checklist (QoR, LEC, Low-Power) for stages `00_preflight` through `15_lvs`.
- **Dual-Design Workbench** (`src/components/designWorkbench.js`): Multi-corner TT/SS/FF STA numbers, Verilog RTL & SDC viewer, Phase 18P carry investigation (`NO_QUALIFIED_CANDIDATE`), and N1–N7 negative test suite.
- **Agents, Skills & Forensic Debugger** (`src/components/agentRoster.js`): All 9 specialist agents, 10 Rigid/Flexible skills, and interactive 4-phase Three-Fix Rule walkthrough.
- **Provenance & Searchable Pins** (`src/components/provenanceLedger.js`): Executor vs. Advisory split, `exp.json` / `state.json` commit-boundary disclosure, and searchable 22-file SHA-256 collateral table.

## Run Locally

```bash
node scripts/serve.js
```

Opens at `http://127.0.0.1:4177` (configurable via `PORT` environment variable). Zero external npm dependencies.
