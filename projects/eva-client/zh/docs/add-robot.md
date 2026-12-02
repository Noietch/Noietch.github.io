---
layout: "eva"
kind: "article"
lang: "zh"
topic: "add-robot"
permalink: "/projects/eva-client/zh/docs/add-robot/"
title: "机器人硬件"
summary: "八种受支持的机器人配置及其硬件指南。"
---

## 支持的硬件
{: #zoo }

线稿来自各机型在默认初始位姿下的 URDF。打开对应的适配器说明，可以查看硬件环境、遥操作输入和启动流程。

{% include eva/hardware-list.html %}

## 手动启动硬件
{: #bring-up-hardware-manually }

机器人执行节点与 EVA 运行在不同进程中。如果手动启动节点，请先启动节点再连接 EVA，
并避免再通过 DEVICE 页重复启动同一组件。请使用各机器人独立的 SDK 环境和启动脚本：

| 机器人 | 默认通信层 | 启动脚本 / 说明 |
|-------|-------------------|-------------------------|
| AgileX Piper | `ros1` | [`run_agilex_ros.sh`](https://github.com/Noietch/EVA-CLIENT/blob/270bc37697be79b16e2ff473c26f036f13ab02b8/examples/hardware/agilex_piper/run_agilex_ros.sh)，[说明](https://github.com/Noietch/EVA-CLIENT/blob/270bc37697be79b16e2ff473c26f036f13ab02b8/examples/hardware/agilex_piper/README.md) |
| Galaxea R1 Lite | `ros2` | [`run_hardware.sh`](https://github.com/Noietch/EVA-CLIENT/blob/270bc37697be79b16e2ff473c26f036f13ab02b8/examples/hardware/r1_lite/run_hardware.sh)，[说明](https://github.com/Noietch/EVA-CLIENT/blob/270bc37697be79b16e2ff473c26f036f13ab02b8/examples/hardware/r1_lite/README.md) |
| ARX R5 | `zmq` | [`run_hardware.sh`](https://github.com/Noietch/EVA-CLIENT/blob/270bc37697be79b16e2ff473c26f036f13ab02b8/examples/hardware/arx_r5/run_hardware.sh)，[说明](https://github.com/Noietch/EVA-CLIENT/blob/270bc37697be79b16e2ff473c26f036f13ab02b8/examples/hardware/arx_r5/README.md) |
| ARX X5 | `zmq` | [`run_hardware.sh`](https://github.com/Noietch/EVA-CLIENT/blob/270bc37697be79b16e2ff473c26f036f13ab02b8/examples/hardware/arx_x5/run_hardware.sh)，[说明](https://github.com/Noietch/EVA-CLIENT/blob/270bc37697be79b16e2ff473c26f036f13ab02b8/examples/hardware/arx_x5/README.md) |
| Dual Franka | `zmq` | [`run_hardware.sh`](https://github.com/Noietch/EVA-CLIENT/blob/270bc37697be79b16e2ff473c26f036f13ab02b8/examples/hardware/franka/run_hardware.sh)，[说明](https://github.com/Noietch/EVA-CLIENT/blob/270bc37697be79b16e2ff473c26f036f13ab02b8/examples/hardware/franka/README.md) |
| UR5e | `zmq` | [`run_hardware.sh`](https://github.com/Noietch/EVA-CLIENT/blob/270bc37697be79b16e2ff473c26f036f13ab02b8/examples/hardware/ur5e/run_hardware.sh)，[说明](https://github.com/Noietch/EVA-CLIENT/blob/270bc37697be79b16e2ff473c26f036f13ab02b8/examples/hardware/ur5e/README.md) |
| AgiBot G2 | `zmq` | [`node.py`](https://github.com/Noietch/EVA-CLIENT/blob/270bc37697be79b16e2ff473c26f036f13ab02b8/examples/hardware/agibot_g2/node.py)，[说明](https://github.com/Noietch/EVA-CLIENT/blob/270bc37697be79b16e2ff473c26f036f13ab02b8/examples/hardware/agibot_g2/README.md) |
| Dual YAM | `zmq` | [`run_hardware.sh`](https://github.com/Noietch/EVA-CLIENT/blob/270bc37697be79b16e2ff473c26f036f13ab02b8/examples/hardware/yam/run_hardware.sh)，[说明](https://github.com/Noietch/EVA-CLIENT/blob/270bc37697be79b16e2ff473c26f036f13ab02b8/examples/hardware/yam/README.md) |

Fake 模式下所有已注册机器人都使用 `zmq`。其相机和动力学都是合成的，不能说明实体硬件已经就绪。

## 添加机器人
{: #registration }

在 `src/robots/zoo/` 注册机型，并在硬件适配器的独立环境中管理 SDK。提供 URDF、执行器分组、相机观测和用于检查通信的模拟节点。 [Adapter checklist](https://github.com/Noietch/EVA-CLIENT/blob/270bc37697be79b16e2ff473c26f036f13ab02b8/.agents/skills/add-robots/SKILL.md)
