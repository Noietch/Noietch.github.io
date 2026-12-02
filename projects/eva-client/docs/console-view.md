---
layout: "eva"
kind: "article"
lang: "en"
topic: "console-view"
permalink: "/projects/eva-client/docs/console-view/"
title: "RESULT"
summary: "Inspect scored attempts with camera video, robot replay, and state charts."
demo: "result"
---

## Evaluation identity
{: #evaluation-identity }

An evaluation config adds `eval_cfg` with checkpoint choices, tasks, trial count,
and storage settings. EVAL can also load scene plans from task-set directories.
Scene-aware attempts bind `task_set`, `task_id`, and `scene_id` together and save
a scene-map snapshot with the trial. This keeps RESULT and dashboard views tied
to the attempted layout when the source plan later changes. See
[configuration](../configuration/#evaluation-and-scene-plans) and the
[scene-plan format](../scene-plans/).

## Scene evaluation
{: #scene-evaluation }

EVAL uses configured tasks and task sets from `eval_cfg.task_set_dir`. For a scene task,
select a task set, task, scene, and trial. Only scenes referenced by that task are
valid. The start request binds `task_set`, `task_id`, and `scene_id` together with
an immutable `clip_id`; the saved trial keeps a scene-map snapshot. Simulator
metadata, when supplied, must match the chosen task and scene.

Prepare the robot before RUN. After STOP and save completion, mark milestones
and save the score/note. Scoring is tied to the recorded clip, model, scene, and
trial; a running or unsaved attempt cannot be scored. Re-entering EVAL resumes
from unscored work. RESULT includes scene identity when grouping trials and can
open the task reference photo, cameras, robot replay, and charts.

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
