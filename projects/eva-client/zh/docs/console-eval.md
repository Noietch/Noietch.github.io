---
layout: "eva"
kind: "article"
lang: "zh"
topic: "console-eval"
permalink: "/projects/eva-client/zh/docs/console-eval/"
title: "EVAL 评测"
summary: "针对指定任务和场景准备、运行并评分各模型试验。"
demo: "eval"
---

## 场景评测
{: #scene-evaluation }

EVAL 页使用 `eval_cfg.task_set_dir` 中配置的任务和任务集。对于场景任务，需要依次选择任务集、任务、场景和 trial。只有该任务引用的场景才有效。启动请求会将 `task_set`、`task_id` 和 `scene_id` 与一个不可变的 `clip_id` 绑定在一起；保存的 trial 会保留一份场景映射快照。若提供了仿真器元数据，则必须与所选的任务和场景一致。

点击 RUN 之前先准备机器人。STOP 并保存完成后，标记里程碑并保存得分 / 备注。打分与录制的片段、模型、场景和 trial 绑定；正在运行或尚未保存的尝试无法打分。重新进入 EVAL 页时会从尚未打分的工作继续。RESULT 页在对 trial 分组时会包含场景标识，并可打开任务参考照片、相机画面、机器人回放和曲线图。

<a id="rl-and-human-intervention"></a>

## 评测与场景规划
{: #evaluation-and-scene-plans }

继承一个部署预设和 [`configs/00_base/evaluation.py`](https://github.com/Noietch/EVA-CLIENT/blob/270bc37697be79b16e2ff473c26f036f13ab02b8/configs/00_base/evaluation.py)，然后填写 `eval_cfg`。每个 checkpoint 包含名称、相对于评测预设的部署 `config` 路径、`port`，以及可选的 `host`（默认 `127.0.0.1`）。加载器会独立解析每个部署配置，并用该 checkpoint 的 host 和 port 覆盖其策略端点。

```python
_base_ = ["../01_deploy/dual_yam/openpi_qpos.py", "../00_base/evaluation.py"]

eval_cfg = dict(
    task_set_dir="datasets/data_collection/task_sets/v1.2",
    trials_per_prompt=5,
    inference_strategy="async",
    checkpoints=[dict(
        name="openpi_yam",
        config="../01_deploy/dual_yam/openpi_qpos.py",
        host="127.0.0.1",
        port=9000,
    )],
)
```

`task_set_dir` 可以是一个目录，也可以是目录列表。相对路径从仓库根目录解析。目录中可以直接包含 `tasks.csv`，也可以包含若干任务集子目录或已知的版本目录。EVAL 页只会加载在 `eval_cfg.task_set_dir` 中显式配置的路径。未设置时不会加载任何评测任务集，也不会回退到数据根目录或采集任务集。带版本的规划会在显示名称中保留版本号，例如 `v1.2/<task_set>`。

控制台会把规划中的任务与 `eval_cfg.tasks` 中编写的匹配元数据（包括里程碑）合并。基于场景的尝试要求同时提供 `task_set`、`task_id` 和 `scene_id`；所选任务必须属于该场景，且提示词必须一致。每次尝试都会保存场景映射快照，供 RESULT 页复盘。不带场景标识的纯提示词任务仍然受支持。CSV / YAML 文件格式见[场景规划](../scene-plans/)，操作流程见[控制台](../consoles/)。

启动时会合并预设继承链和硬件默认值、加载任务集、构建控制空间、推导路径、校验设置，并解析评测 / RL 的策略配置。`eval_cfg` 或 `rl_cfg` 为空时，对应的工作流会被禁用。

## 评测尝试
{: #evaluation-attempts }

提供 `clip_id` 时，`web:start` 支持与 HTTP start API 相同的尝试绑定流程：

```json
{
  "cmd": "web:start",
  "clip_id": "unique-attempt-id",
  "prompt": "pick cup",
  "trial": 1,
  "model_name": "configured-model-name",
  "task_set": "configured-task-set",
  "task_id": "TASK-001",
  "scene_id": "SC-001"
}
```

EVA 必须处于 `ready` 阶段。trial 编号为正整数。`model_name` 可选，但如果提供，必须与当前模型一致。`task_set`、`task_id` 和 `scene_id` 要么同时提供，要么全部省略（此时为纯提示词尝试）。提示词和场景必须属于所选的规划。可选的 `sim_metadata` 会检查其中的场景 / 任务标识是否匹配。应答成功表示该尝试已被预留，其阶段变为 `starting`。

使用 `web:stop` 结束一次评测尝试，并等待其记录保存完成。里程碑打分仍然是 HTTP / 浏览器操作（`/api/score`），与录制的 clip 和模型绑定。控制通道不提供打分命令。DEBUG 的 `web:run`/`web:halt` 与评测的 `web:start`/`web:stop` 分别服务于各自的状态机流程。
