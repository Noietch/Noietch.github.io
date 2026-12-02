---
layout: "eva"
kind: "article"
lang: "zh"
topic: "console-rl"
permalink: "/projects/eva-client/zh/docs/console-rl/"
title: "RL 与人工干预"
summary: "查看策略运行、人工接管片段和可选的价值曲线。"
---

## RL 与人工干预
{: #rl-and-human-intervention }

选择任务和策略，然后依次点击 SETUP 和 RUN。Critic 为可选项，选中后会提供实时价值遥测和回放评分。启用人工干预后，会暂停策略控制，由配置好的遥操作源接管。被接受的片段仍属于该 rollout 的一部分；放弃（abandon）则会沿配置的回滚路径返回。SAVE 会持久化该 rollout 及其干预元数据。

<p align="center">
  <video src="/projects/eva-client/media/console/rl.mp4" controls muted playsinline preload="none" poster="/projects/eva-client/media/console/rl.jpg"></video>
</p>

<a id="headless--low-power-mode"></a>

## 命令
{: #commands }

`<...>` 表示需要替换的值。模式、策略、任务和推理策略的选择必须与已加载的工作流及当前状态相符。

| 工作流 | 命令 |
| --- | --- |
| DEBUG / 会话 | `web:select_mode:<real\|sim\|step\|manual>`, `web:switch_task:<task>`, `web:select_strategy:<key>`, `web:connect`, `web:disconnect`, `web:run`, `web:halt`, `web:console_reset` |
| STEP | `web:step_infer`, `web:step_commit`, `web:step_cancel` |
| 手动 | `web:manual_qpos:<comma-separated-qpos>`, `web:manual_dispatch:<dispatch>`, `web:manual_send`, `web:manual_home` |
| 采集 | `web:tab_switch:collect`, `web:collect_arm:<0\|1>`, `web:collect_home`, `web:collect_start`, `web:collect_stop`, `web:collect_cancel` |
| 评测 | `web:tab_switch:eval`, `web:switch_ckpt:<slot>`, `web:switch_task:<task>`, `web:warmup`, `web:start`, `web:stop`, `web:eval_cancel`, `web:reset` |
| RL | `web:tab_switch:rl`, `web:rl_select_task:<task>`, `web:rl_select_policy:<slot>`, `web:rl_select_critic:<slot>`, `web:rl_setup`, `web:run`, `web:halt`, `web:console_reset` |
| Rollout / HIL | `web:rollout_stop`, `web:rollout_save`, `web:rollout_intervention_enabled:<0\|1>`, `web:rollout_intervention_abandon` |
| 回放 | `web:load_replay_dataset:<payload>`, `web:clear_replay`, `web:select_episode:<index>`, `web:set_replay_fps:<fps>`, `web:replay_seek:<frame>` |

`web:select_task` 不在命令目录中，请使用 `web:switch_task:<task>`。当前的命令目录也不包含 `web:setup` 和 `web:select_collect_task`。在通过 ZMQ 启动运行之前，必须先在浏览器或进程内的无界面 CLI 中完成 DEBUG setup；采集的数据集 / 任务选择则使用 HTTP 控制台 API。夹爪命令支持 `web:gripper:<side>:<open|close>:<0|1>`（最后一个值控制是否锁定）、数值形式，或只指定一侧的切换形式。命令目录中还包括引导、初始化、操作员动作和推理参数等命令；这些专用流程请参照目录中的命令模板。

浏览器模式下，完整的命令目录通过 `GET /api/config` 的 `control_channel.commands` 字段发布，其中包括规范的命令模板和相关的 DOM 控件。在无界面模式下，`config` 查询会提供同样的元数据。命令在白名单内，并不保证任意参数或任意状态下都有效。
