---
layout: "eva"
kind: "article"
lang: "en"
topic: "console-rl"
permalink: "/projects/eva-client/docs/console-rl/"
title: "RL and intervention"
summary: "Review policy rollouts, takeovers, and optional critic values."
---

## RL and human intervention
{: #rl-and-human-intervention }

Select a task and policy, then SETUP and RUN. Critic selection is optional and
adds live value telemetry and replay scoring. When enabled, human intervention
pauses policy control and lets the configured teleop source take over. Accepted
segments remain part of the rollout; abandon returns through the configured
rollback path. SAVE persists the rollout and its intervention metadata.

<p align="center">
  <video src="/projects/eva-client/media/console/rl.mp4" controls muted playsinline preload="none" poster="/projects/eva-client/media/console/rl.jpg"></video>
</p>

## Commands
{: #commands }

`<...>` denotes a value to substitute. Mode, policy, task, and strategy selections
must match the loaded workflow and current state.

| Workflow | Commands |
| --- | --- |
| DEBUG / session | `web:select_mode:<real\|sim\|step\|manual>`, `web:switch_task:<task>`, `web:select_strategy:<key>`, `web:connect`, `web:disconnect`, `web:run`, `web:halt`, `web:console_reset` |
| STEP | `web:step_infer`, `web:step_commit`, `web:step_cancel` |
| Manual | `web:manual_qpos:<comma-separated-qpos>`, `web:manual_dispatch:<dispatch>`, `web:manual_send`, `web:manual_home` |
| Collection | `web:tab_switch:collect`, `web:collect_arm:<0\|1>`, `web:collect_home`, `web:collect_start`, `web:collect_stop`, `web:collect_cancel` |
| Evaluation | `web:tab_switch:eval`, `web:switch_ckpt:<slot>`, `web:switch_task:<task>`, `web:warmup`, `web:start`, `web:stop`, `web:eval_cancel`, `web:reset` |
| RL | `web:tab_switch:rl`, `web:rl_select_task:<task>`, `web:rl_select_policy:<slot>`, `web:rl_select_critic:<slot>`, `web:rl_setup`, `web:run`, `web:halt`, `web:console_reset` |
| Rollout / HIL | `web:rollout_stop`, `web:rollout_save`, `web:rollout_intervention_enabled:<0\|1>`, `web:rollout_intervention_abandon` |
| Replay | `web:load_replay_dataset:<payload>`, `web:clear_replay`, `web:select_episode:<index>`, `web:set_replay_fps:<fps>`, `web:replay_seek:<frame>` |

`web:select_task` is not a catalog verb: use `web:switch_task:<task>`. The current
catalog also omits `web:setup` and `web:select_collect_task`. DEBUG setup must be
completed through the browser or in-process headless CLI before ZMQ starts a run;
collection dataset/task selection uses the HTTP console API. Gripper
commands support `web:gripper:<side>:<open|close>:<0|1>` (the final value controls
locking), a numeric value, or a side-only toggle. The catalog also includes
bootstrap, initialization, operator-action, and inference-parameter commands;
use its templates for those specialized flows.

Browser mode publishes the complete catalog at `GET /api/config` under
`control_channel.commands`, including canonical command templates and related
DOM controls. The `config` query exposes the same metadata in headless mode.
An allow-listed verb is not a guarantee that every payload or state is valid.
