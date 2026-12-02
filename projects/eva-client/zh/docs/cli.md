---
layout: "eva"
kind: "article"
lang: "zh"
topic: "cli"
permalink: "/projects/eva-client/zh/docs/cli/"
title: "命令行参考"
summary: "启动控制台、管理设备或运行无界面评测服务。"
source_file: "src/main.py"
---

## 启动参数
{: #flags }

| 参数 | 行为 |
|---|---|
| `--config PATH` | 加载工作流预设。省略时使用共享默认配置进入 DEVICE。 |
| `--web-port N` | HTTP 端口，默认 8080。 |
| `--headless` | 以无界面模式运行并启用 ZMQ 控制通道。 |
| `--language en\|zh` / `--locale` | 界面语言，默认为英语。 |

## 设备和智能体命令
{: #commands }

`eva device --help` 列出设备操作。`eva agent --help` 列出本文所对应源码版本的自然语言运行参数。参见[机器人智能体与 MCP](../agent/)。

## 无界面 / 低功耗模式
{: #headless--low-power-mode }

```bash
.venv/bin/eva --config configs/01_deploy/dual_yam/openpi_qpos.py --headless
```

无界面模式会跳过 HTTP 服务、浏览器场景、MJPEG 流、额外的可视化读取器以及 RESULT 预览。通信层、策略、录制和状态机会继续运行。ZMQ [控制通道](../control-channel/)会自动启用，使用 `control_channel.host` 和 `port`（默认 `127.0.0.1:5757`）。在此模式下 `--web-port` 不起作用。

当 stdin 是终端时，进程还会提供一个简单的 REAL 模式推理命令行：

```text
eva> info
eva> tasks
eva> task 0
eva> setup
eva> run
eva> status
eva> stop
eva> reset
```

`quit` 会退出该命令行，但 EVA 继续运行。通过管道或在后台运行的进程会跳过该命令行，可以通过 ZMQ 进行控制。状态转换和周期性的 `[HB]` 日志行会在日志中反映进度和错误。CLI 的 REAL 模式与“将真实通信层连接到 EVA-SIM（即将推出）进程”是两回事；DEBUG SIM 指的是在客户端场景中进行策略预览。

机器专属的 `*.local.py` 配置覆盖文件会被 Git 忽略。

## 评测服务
{: #eval-service }

将 `--eval-service` 与部署预设、`--obs-endpoint`、`--action-endpoint`、`--control-port` 和 `--eval-output-dir` 组合。评测端可通过 `--policy-type` 选择 `openpi` 或 `xpolicylab`。
