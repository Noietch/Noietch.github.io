---
layout: "eva"
kind: "article"
lang: "zh"
topic: "console-replay"
permalink: "/projects/eva-client/zh/docs/console-replay/"
title: "REPLAY 回放"
summary: "使用同步观测回放内置样本或已录制的片段。"
demo: "replay"
---

## 打开应用
{: #open-the-application }

在仓库根目录下运行：

```bash
.venv/bin/eva --language en
```

不指定 `--config` 时，EVA 会加载 `configs/00_base/defaults.py` 并打开 DEVICE 页。默认的浏览器地址为 `http://127.0.0.1:8080`。这只是启动应用本身；硬件就绪和策略推理需要各自另行配置。

如需离线数据集工作流，可使用自带的示例预设：

```bash
.venv/bin/eva --config configs/00_openloop/dual_agilex_piper_openloop.py
```

该预设指向 `examples/agilex_dataset`。可在 REPLAY 页查看录制的数据；DEBUG 页中的策略推理使用所配置的策略后端。接下来请继续阅读[快速开始](../quickstart/)，了解设备、业务预设和无界面控制。

## 采集质量与审核质检
{: #capture-quality-and-review-qc }

采集过程会在 `episodes.jsonl` 中写入 `quality=green|red` 以及结构化的 `quality_issues`。
红色 take 会保留以供检查。检查项包括录制过短、缺少必需的相机流、图像重复、向量无效以及时序/对齐问题。
采集保存后，后台自动质检会运行，检查时长异常值、相机画面静止/卡顿模式，以及指令或观测到的机械臂关节限位；
结果存入 `meta/qc.jsonl`。

控制台和数据集服务共用以下状态：

| 状态 | 含义 |
| --- | --- |
| Pending / TO COLLECT | 该槽位还没有已保存的 take |
| Unreviewed | 已保存的 take 尚无通过/拒绝结论，或仍需审核 |
| Passed | 人工明确 PASS，接受该 take |
| Failed | 被人工 FAIL、采集红色标记、自动拒绝或必需的 SIM 回放失败所拒绝 |

人工 PASS 会覆盖采集、自动质检和 SIM 回放的失败结果。人工 FAIL 会拒绝该 episode。
没有 PASS 时，即使人工状态为 UNREVIEWED，自动质检失败和必需的回放失败仍然有效。
覆盖之后，回放诊断信息依然可见。仅凭采集质量为绿色并不代表质检通过。
请在 COLLECT 页或数据集审核服务中使用 PASS/FAIL/UNREVIEWED 和备注；这些操作写入质检台账，而不会修改源录制。

## 显式内容来源
{: #explicit-content-sources }

任务集和历史数据集只会从已配置的来源加载：

- COLLECT 场景规划：`collection.task_set_dir`；为空表示没有场景规划。
- EVAL 场景规划：`eval_cfg.task_set_dir`；为空表示没有任务集。
- Dashboard：`dashboard.raw_roots`；为空表示没有数据集。`work_dir` 和当前运行目录不会被自动加入。`raw_roots_only` 已不再需要。
- RESULT：已配置的 `eval_cfg.checkpoints`（对于已配置的评测，则为当前模型），以及在 `eval_cfg.result_models` 中显式列出的历史名称。其他模型目录不会被加载。
- 独立数据集浏览器：所选 `--config` 中的 `dataset_browser.plans_root`、`assets_root` 和 `collection_root`；三者均为必填项。

一个已配置的根目录可以包含多个数据集或任务集；只会在该根目录中搜索。
