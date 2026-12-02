---
layout: "eva"
kind: "article"
lang: "en"
topic: "console-replay"
permalink: "/projects/eva-client/docs/console-replay/"
title: "REPLAY"
summary: "Replay the bundled sample or a recorded episode with synchronized observations."
demo: "replay"
---

## Open the application
{: #open-the-application }

From the repository root:

```bash
.venv/bin/eva --language en
```

With no `--config`, EVA loads `configs/00_base/defaults.py` and opens DEVICE.
The default browser address is `http://127.0.0.1:8080`. This starts the application;
hardware readiness and policy inference require their own setup.

For an offline dataset workflow, use the bundled sample preset:

```bash
.venv/bin/eva --config configs/00_openloop/dual_agilex_piper_openloop.py
```

The preset points to `examples/agilex_dataset`. Inspect recorded data through
REPLAY; policy inference in DEBUG uses the configured policy backend. Continue
with [Quick start](../quickstart/) for devices, business presets, and headless control.

## Capture quality and review QC
{: #capture-quality-and-review-qc }

Capture writes `quality=green|red` and structured `quality_issues` in
`episodes.jsonl`. A red take is retained for inspection. Checks include short
recordings, missing required camera streams, repeated images, invalid vectors,
and timing/alignment issues. Background automatic QC runs after a collection
save and checks duration outliers, static/stalled camera patterns, and commanded
or observed arm-joint limits; its findings are stored in `meta/qc.jsonl`.

The console and dataset service share these states:

| State | Meaning |
| --- | --- |
| Pending / TO COLLECT | No saved take is available for the slot |
| Unreviewed | A saved take has no accepting/rejecting verdict or still requires review |
| Passed | An explicit human PASS accepts the take |
| Failed | A human FAIL, capture red flag, automatic rejection, or required failed SIM replay rejects it |

Human PASS overrides capture, automatic, and SIM replay failures. Human FAIL
rejects the episode. Without PASS, automatic failure and required replay failure
remain effective even if the human state is UNREVIEWED. Replay diagnostics remain
visible after an override. Green capture quality alone does not mean QC passed.
Use PASS/FAIL/UNREVIEWED and notes in COLLECT or the dataset review service; these
write the QC ledger instead of changing the source recording.

## Explicit content sources
{: #explicit-content-sources }

Task sets and historical datasets are loaded only from configured sources:

- COLLECT scene plans: `collection.task_set_dir`; empty means no scene plan.
- EVAL scene plans: `eval_cfg.task_set_dir`; empty means no task sets.
- Dashboard: `dashboard.raw_roots`; empty means no datasets. `work_dir` and the
  current run directory are not automatically added. `raw_roots_only` is no longer needed.
- RESULT: configured `eval_cfg.checkpoints` (or the current model for a configured
  evaluation), plus historical names explicitly listed in `eval_cfg.result_models`.
  Other model directories are not loaded.
- Standalone dataset browser: `dataset_browser.plans_root`, `assets_root`, and
  `collection_root` in the selected `--config`; all three are required.

A configured root may contain multiple datasets or task sets; only that root is searched.
