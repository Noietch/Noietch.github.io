---
layout: "eva"
kind: "article"
lang: "zh"
topic: "console-view"
permalink: "/projects/eva-client/zh/docs/console-view/"
title: "RESULT 结果"
summary: "使用相机视频、机器人回放和状态曲线查看已评分试验。"
demo: "result"
---

## 评测标识
{: #evaluation-identity }

评测配置会增加 `eval_cfg`，其中包含 checkpoint 选项、任务、尝试次数和存储设置。
EVAL 页也可以从任务集目录加载场景规划。感知场景的尝试会把 `task_set`、`task_id` 和
`scene_id` 绑定在一起，并随 trial 保存一份场景映射快照。这样即使源场景规划之后发生变化，
RESULT 页和 DASHBOARD 视图仍然与当次尝试的布局对应。详见
[配置](../configuration/#evaluation-and-scene-plans)和
[场景规划格式](../scene-plans/)。

## 场景评测
{: #scene-evaluation }

EVAL 页使用 `eval_cfg.task_set_dir` 中配置的任务和任务集。对于场景任务，需要依次选择任务集、任务、场景和 trial。只有该任务引用的场景才有效。启动请求会将 `task_set`、`task_id` 和 `scene_id` 与一个不可变的 `clip_id` 绑定在一起；保存的 trial 会保留一份场景映射快照。若提供了仿真器元数据，则必须与所选的任务和场景一致。

点击 RUN 之前先准备机器人。STOP 并保存完成后，标记里程碑并保存得分 / 备注。打分与录制的片段、模型、场景和 trial 绑定；正在运行或尚未保存的尝试无法打分。重新进入 EVAL 页时会从尚未打分的工作继续。RESULT 页在对 trial 分组时会包含场景标识，并可打开任务参考照片、相机画面、机器人回放和曲线图。

<a id="rl-and-human-intervention"></a>

## 显式内容来源
{: #explicit-content-sources }

任务集和历史数据集只会从已配置的来源加载：

- COLLECT 场景规划：`collection.task_set_dir`；为空表示没有场景规划。
- EVAL 场景规划：`eval_cfg.task_set_dir`；为空表示没有任务集。
- Dashboard：`dashboard.raw_roots`；为空表示没有数据集。`work_dir` 和当前运行目录不会被自动加入。`raw_roots_only` 已不再需要。
- RESULT：已配置的 `eval_cfg.checkpoints`（对于已配置的评测，则为当前模型），以及在 `eval_cfg.result_models` 中显式列出的历史名称。其他模型目录不会被加载。
- 独立数据集浏览器：所选 `--config` 中的 `dataset_browser.plans_root`、`assets_root` 和 `collection_root`；三者均为必填项。

一个已配置的根目录可以包含多个数据集或任务集；只会在该根目录中搜索。
