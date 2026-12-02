---
layout: "eva"
kind: "article"
lang: "zh"
topic: "introduction"
permalink: "/projects/eva-client/zh/docs/introduction/"
title: "简介"
summary: "用于真机策略开发的浏览器控制台和无界面运行环境。"
---

EVA-Client 把策略服务器或遥操作设备连接到真实机器人。同一套客户端可以采集示范、部署检查点、回放轨迹并比较真机试验。

## 真机迭代流程
{: #loop }

1. 在 [COLLECT](../console-collect/) 录制操作示范，在 [DASHBOARD](../console-dashboard/) 查看质量。
2. 导出数据集，在自己的训练环境中训练策略。
3. 在 [DEBUG](../console-debug/) 接入检查点，预览并执行预测动作。
4. 在 [EVAL](../console-eval/) 为试验评分，在 [RESULT](../console-view/) 重看录像，确定下一轮采集任务。

## 软件架构
{: #architecture }

硬件进程管理机器人 SDK 和相机。[传输层](../transport/) 传递观测和指令，[策略后端](../backends/) 将状态、图像和任务提示转换成动作块，[推理策略](../strategies/) 安排动作执行。[Python 配置](../configuration/) 为每次运行选择这些组件。

## 首次运行
{: #launch }

[安装 Python 3.11 应用](../installation/)，运行 `.venv/bin/eva --language zh` 进入 DEVICE。要试用内置的 LeRobot 数据集，请阅读[快速上手](../quickstart/)。
