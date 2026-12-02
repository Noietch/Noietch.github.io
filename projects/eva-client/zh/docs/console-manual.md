---
layout: "eva"
kind: "article"
lang: "zh"
topic: "console-manual"
permalink: "/projects/eva-client/zh/docs/console-manual/"
title: "DEVICE 设备"
summary: "选择采集站、启动组件并保存机器人的初始位姿。"
screenshot: "device"
demo: "manual"
---

## 从 DEVICE 页开始
{: #start-with-device }

```bash
.venv/bin/eva --language en
# 中文控制台：
# .venv/bin/eva --language zh
```

`--config` 是可选参数。不传时，EVA 会加载共享默认配置并打开 **DEVICE** 页。
选择机器人、遥操作输入源、相机组合，以及真机或 Fake 硬件模式；先应用所选配置，
再启动所需的设备组件。确认各组件就绪后，再启用运动。

设备选择和参数覆盖会持久化到 `~/.local/eva-client/hardware_config.yaml`；
可通过 `EVA_WORKSTATION_PATH` 指定其他文件。加载业务预设时，已保存的选择同样会生效，
因此当当前机器人与预设名称不一致时，请检查 DEVICE 页。dataset 通信层的预设会保留其自身配置的机器人和数据集设置。

同样的设备操作流程也可以通过 CLI 完成：

```bash
.venv/bin/eva device list
.venv/bin/eva device config
.venv/bin/eva device status
.venv/bin/eva device logs
```

想体验软件模拟机器人，可在 DEVICE 页选择 ARX R5、不选相机，选择 Fake 模式，
应用后启动机器人组件。对应的命令如下：

```bash
.venv/bin/eva device select --robot arx_r5 --camera none
.venv/bin/eva device set robot.mode fake
.venv/bin/eva device start robot
```

Fake 模式使用共享的 ZMQ fake 节点，不需要实体机器人的 SDK 环境。它只提供合成观测；
真实的策略服务器是另一个独立组件。如需在本地演练推理流程，可在本地工作流预设中设置
`policy.type="mock"`。
用完后停止由 EVA 托管的 fake 进程：

```bash
.venv/bin/eva device stop robot
```

设备进程由一个独立运行的后台服务管理。关闭浏览器或退出 EVA 都不会停止它们；
请通过 DEVICE 页或 `eva device stop` 显式停止。

## 在 MANUAL 设置初始位姿
{: #set-the-initial-pose-in-manual }

打开 **DEVICE** 页，在手动控制的 **目标 / 当前 QPOS** 区选择位姿来源。

- 拖动各关节和夹爪的滑块，点击 **将目标设为初始位姿**，即可保存屏幕上的目标值。这种方式也可离线使用。
- 机器人已就位时，点击 **将实测值设为初始位姿**，即可从通信层读取所有关节和夹爪。反馈缺失或过期时，页面会提示失败并保留上一次的位姿。

看到 **已保存初始位姿** 后，点 **预览初始位姿** 可把它载入滑块和仿真预览。要让真机执行，需另点 **发送到真实环境**。EVA 按机器人类型把位姿保存到本机工作站配置，重启后继续使用。默认文件为 `~/.local/eva-client/hardware_config.yaml`，可通过 `EVA_WORKSTATION_PATH` 指定路径。
