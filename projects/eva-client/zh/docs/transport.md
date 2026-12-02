---
layout: "eva"
kind: "article"
lang: "zh"
topic: "transport"
permalink: "/projects/eva-client/zh/docs/transport/"
title: "传输层"
summary: "通过 ROS 1、ROS 2、ZeroMQ 或离线数据集连接。"
---

## 设备进程与通信层
{: #device-processes-and-transports }

EVA-CLIENT 负责策略推理、操作员控制、录制和控制台。硬件 SDK 与相机采集运行在
[`examples/hardware/`](https://github.com/Noietch/EVA-CLIENT/tree/270bc37697be79b16e2ff473c26f036f13ab02b8/examples/hardware) 和
[`examples/input_sources/`](https://github.com/Noietch/EVA-CLIENT/tree/270bc37697be79b16e2ff473c26f036f13ab02b8/examples/input_sources) 下的独立进程中。各设备的
`config.yaml` 提供硬件默认值；Python 预设负责选择模型和工作流。控制台的 DEVICE
页负责设备选择、参数设置、启动和健康状态管理。

通信层读取观测并发布机器人指令。策略输出的末端目标会先转换为关节指令，再送往执行层。

| `transport.type` | 用途 | 要求 |
| --- | --- | --- |
| `ros1` | ROS 1 机器人话题 | ROS 1 环境 |
| `ros2` | ROS 2 机器人话题，支持压缩相机流 | ROS 2 环境 |
| `zmq` | 通过 EVA 的 ZeroMQ 观测/动作协议连接执行节点 | 匹配的执行节点 |
| `dataset` | 离线回放 LeRobot v2.1 episode | 本地数据集，且 state、action 和视频列已完成映射 |

使用 ZMQ 时，`transport.image_mode="stream"` 会消费流式图像。
`"on_demand"` 则在策略推理前发送图像请求，并等待新的图像版本，等待时长受
`image_request_timeout_s` 限制（默认 2 秒）。执行节点必须实现图像请求；超时后不会返回策略帧。

<a id="policy-backends"></a>

## 通信层依赖
{: #transport-requirements }

| 通信层 | 依赖 |
|-----------|--------------|
| `zmq` | 一个使用 EVA 传输协议的机器人、模拟硬件或仿真器节点；无需 ROS |
| `dataset` | 一个兼容的本地数据集；无需 ROS 或硬件节点 |
| `ros1` | 兼容的 ROS 1 安装，并且能够访问其 Python 模块 |
| `ros2` | 兼容的 ROS 2 安装，并且能够访问 `rclpy` 和消息包 |

即使机器人 SDK 运行在另一个进程中，ROS 依赖仍取决于所选的通信层。不要默认系统自带的 ROS Python 环境与 Python 3.11 兼容；请参照对应机器人的配置说明。
