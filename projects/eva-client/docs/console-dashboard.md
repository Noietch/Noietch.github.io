---
layout: "eva"
kind: "article"
lang: "en"
topic: "console-dashboard"
permalink: "/projects/eva-client/docs/console-dashboard/"
title: "DASHBOARD"
summary: "Inspect collection throughput, QC, and transfers across datasets."
screenshot: "dashboard-overview"
---

## 4. Monitor
{: #4-monitor }

**During a take.** The console header shows inference/step/image rates and the
camera previews update live. A missing, stalled, or frozen camera stream is
flagged on the saved take (`missing_camera_stream`, `frozen_camera`), and the
take is marked red instead of silently entering the dataset.

**Across the campaign.** DASHBOARD reads the configured `dashboard.raw_roots`:

| Panel | What to watch |
| --- | --- |
| Dataset overview | Episodes, frames, hours, QC pass rate, uploaded / not uploaded |
| Collection by day | Throughput per day; gaps show idle stations |
| Usable output | Share of takes that pass QC |
| Upload sync | Datasets with local data not yet uploaded |

Filter by date range and scene to compare stations, operators, or setups. In
headless mode, state transitions and periodic `[HB]` log lines carry the same
progress.

## Dataset operations
{: #dataset-operations }

DASHBOARD reports raw collection and evaluation activity, with date and scene
filters. Its dataset manager lists the datasets mounted by the active collection
config, local collection/QC counts, remote counts, and data/task/QC comparisons.
Select datasets to upload or download data, task definitions, or QC separately.
Refresh cloud and verify performs a remote inspection and comparison; it does
not upload a local change.

These operations use `collection.storage.huggingface` and run as background jobs
with progress, ETA, per-dataset results, and stop controls. Data downloads merge
QC records with local records instead of simply overwriting the ledger. Data
uploads exclude QC, so publish QC with its own action. Operations on a dataset
that is recording or saving are rejected until capture finishes. The same
transfer engine is used by the standalone [dataset service](https://github.com/Noietch/EVA-CLIENT/blob/6a8c71ee7ba2c935fe3557e20b0f5cac9cfcb0d1/tools/datasets/app.py).

COLLECT also offers DOWNLOAD ASSETS, task-set synchronization, UPLOAD DATA, and
format conversion. Task-set synchronization covers all configured task sets.
The native format is LeRobot v2.1; conversions produce LeRobot v3, HDF5, or MCAP
in a sibling directory. Conversion carries QC metadata and includes every source
episode; consumers apply their own acceptance filter. Optional SFTP/S3 delivery
and Hugging Face sync are configured under `collection.storage`.

## Dataset browsing sources
{: #dataset-browsing-sources }

```python
dashboard = dict(raw_roots=["work_dirs/my_eval", "datasets/my_collection"])

# Historical model directories below the evaluation output directory to show in RESULT.
eval_cfg = dict(result_models=["previous_model"])
```

With `dashboard.raw_roots=[]`, Dashboard stays empty. It does not automatically
include `work_dir` or the current run directory. RESULT reads configured checkpoints
and explicitly listed `result_models`; unrelated model directories are ignored.
For the standalone dataset browser, put a `dataset_browser = dict(plans_root=...,
assets_root=..., collection_root=...)` section in a Python file and launch
`bash tools/datasets/start.sh --config <that_file.py>`.
