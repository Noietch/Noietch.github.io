---
layout: "eva"
kind: "article"
lang: "zh"
topic: "console-dashboard"
permalink: "/projects/eva-client/zh/docs/console-dashboard/"
title: "DASHBOARD 总览"
summary: "查看各数据集的采集进度、质检状态和传输结果。"
screenshot: "dashboard-overview"
---

## 4. 监控
{: #4-monitor }

**录制过程中。** 控制台头部显示推理/步进/图像速率，相机预览实时更新。缺失、停滞或冻结的相机流会在已保存的录制上被标记（`missing_camera_stream`、`frozen_camera`），该录制会被标红，而不是悄无声息地混入数据集。

**整场采集层面。** DASHBOARD 读取配置中的 `dashboard.raw_roots`：

| 面板 | 关注点 |
| --- | --- |
| Dataset overview | episode 数、帧数、时长、质检通过率、已上传 / 未上传 |
| Collection by day | 每日产出；出现空档说明有采集站闲置 |
| Usable output | 通过质检的录制占比 |
| Upload sync | 本地数据尚未上传的数据集 |

可按日期范围和场景筛选，以对比不同采集站、操作员或布置。在无界面模式下，状态切换和周期性的 `[HB]` 日志行会提供同样的进度信息。

## 数据集操作
{: #dataset-operations }

DASHBOARD 页展示原始的采集和评测活动，支持按日期和场景筛选。其数据集管理器会列出当前采集配置所挂载的数据集、本地采集 / 质检计数、远端计数，以及数据 / 任务 / 质检的对比结果。选择数据集后，可分别上传或下载数据、任务定义或质检结果。Refresh cloud and verify 会执行远端检查和对比，但不会上传本地改动。

这些操作使用 `collection.storage.huggingface`，以后台任务的形式运行，提供进度、预计剩余时间（ETA）、逐数据集结果和停止控制。下载数据时，会把质检记录与本地记录合并，而不是直接覆盖台账。上传数据时不包含质检结果，因此需要通过单独的操作发布质检结果。对正在录制或保存中的数据集执行的操作会被拒绝，直到采集完成。独立的[数据集服务](https://github.com/Noietch/EVA-CLIENT/blob/6a8c71ee7ba2c935fe3557e20b0f5cac9cfcb0d1/tools/datasets/app.py)也使用同一套传输引擎。

COLLECT 页还提供 DOWNLOAD ASSETS、任务集同步、UPLOAD DATA 和格式转换。任务集同步涵盖所有已配置的任务集。原生格式为 LeRobot v2.1；转换会在同级目录下生成 LeRobot v3、HDF5 或 MCAP。转换会携带质检元数据，并包含所有源 episode；由下游使用方自行应用验收过滤。可选的 SFTP/S3 交付和 Hugging Face 同步在 `collection.storage` 下配置。

## 数据集浏览来源
{: #dataset-browsing-sources }

```python
dashboard = dict(raw_roots=["work_dirs/my_eval", "datasets/my_collection"])

# 在 RESULT 页中显示的、位于评测输出目录下的历史模型目录。
eval_cfg = dict(result_models=["previous_model"])
```

当 `dashboard.raw_roots=[]` 时，Dashboard 保持为空，不会自动包含 `work_dir` 或当前运行目录。RESULT 页只读取已配置的 checkpoint 和显式列出的 `result_models`，其他无关的模型目录会被忽略。如需使用独立的数据集浏览器，请在一个 Python 文件中写入 `dataset_browser = dict(plans_root=..., assets_root=..., collection_root=...)`，然后运行 `bash tools/datasets/start.sh --config <that_file.py>` 启动。
