---
layout: "eva"
kind: "article"
lang: "zh"
topic: "strategies"
permalink: "/projects/eva-client/zh/docs/strategies/"
title: "推理策略"
summary: "设置预测动作块的截取、重叠融合和发布方式。"
---

## 推理策略
{: #inference-strategies }

策略后端决定传输协议；推理策略决定动作块如何调度。DEBUG 页可以在已配置的推理策略之间切换。

| 键 | 行为 |
| --- | --- |
| `sync` | 阻塞式推理，然后执行截取后的动作块；未设置 execute_horizon 时执行完整动作块 |
| `async` | 后台推理，对重叠的动作块做线性平滑 |
| `naive` | 后台推理；每个新动作块直接替换缓冲中的轨迹 |
| `act` | 后台推理，对重叠预测做时间集成（temporal ensembling） |
| `rtc` | 后台推理，带延迟补偿和线性重叠；与 `openpi_rtc` 搭配可实现 RTC 服务端条件化 |

`execute_horizon` 用于截取动作块。`inference_cfg.inference_rate` 控制后台请求频率
（默认 3 Hz），`publish_rate` 控制动作发布频率（默认 30 Hz）。`latency_k` 控制后台推理策略的
前端裁剪量；`exp_weight_m` 控制 ACT 集成的衰减。`openpi_rtc` 后端的
`backend_options.latency_k` 与推理策略的 `args.latency_k` 是两个独立参数。

## 运行时与输出
{: #runtime-and-outputs }

`inference_cfg` 用于选择观测 / 动作空间、推理频率与发布频率、预热 chunk 数、DEBUG 提示词以及 DEBUG 的最长运行时间。`inference_strategies` 把控制台中的策略键映射到已注册的类及其 `args`；只覆盖某个策略的 args 时，会保留其继承来的类和其他设置。

`work_dir` 默认为 `work_dirs`。当配置了采集 schema 列而 `collection.storage.log_dir` 为空时，加载器会将其推导为 `<work_dir>/<preset_stem>`。部署预设可以显式设置 rollout 路径。`collection` 控制示教数据与任务集；`rollout` 控制策略 episode 的录制；`eval_cfg.storage` 控制评测录制。数据集目录结构见[录制](../recording/)。

`console.initial_tab` 默认为 `"auto"`（评测配置下打开 EVAL 页，否则打开 DEBUG 页）；预设也可以显式指定工作区。`control_channel.enabled` 默认为 `False`，本地地址为 `127.0.0.1`，端口 5757。自动化用法见[控制通道](../control-channel/)。

<a id="evaluation-and-scene-plans"></a>
