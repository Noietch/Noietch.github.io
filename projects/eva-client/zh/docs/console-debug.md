---
layout: "eva"
kind: "article"
lang: "zh"
topic: "console-debug"
permalink: "/projects/eva-client/zh/docs/console-debug/"
title: "DEBUG 调试"
summary: "预览策略动作，执行任务并重新打开录制的片段。"
screenshot: "debug"
demo: "debug"
---

## Debug 会话与录制
{: #debug-sessions-and-recordings }

DEBUG 页会在左侧边栏保留已执行的会话。默认本地根目录为 `~/.eva-client/`：会话元数据保存在 `sessions/<session-id>/session.json`，录制的 rollout 数据集保存在 `rollouts/<rollout-id>/`。点击 Stop 会保存当前执行；再次发送会继续同一次运行，并将新的录制追加进去。如需开启一次独立的运行，请使用侧边栏中的 **New run**。它会清空提示词，但保留模型、权限、策略和录制偏好。空草稿不会被保存。重启 EVA 后历史记录依然可用。

输入框中的圆形 Record 图标控制下一次执行是否录制。关闭 Record 时，历史记录会保存提示词、模型、权限模式、策略、时间戳、结果和动作数量。开启 Record 时，还会额外采集相机图像和动作，并在执行停止时自动保存。策略视频的采集帧率至少为录制 FPS，与动作发布频率相互独立。ZMQ 策略录制会采样最新一帧，而不是累积 FIFO 积压；完整的遥操作数据采集则保留 FIFO 采集方式。图像在编码前保持惰性加载，因此较长的录制也不会把所有解码后的像素都留在内存中。在 Ask for approval 模式下，每次批准都会执行待执行的动作块，并自动请求下一段预览。每个新的动作块都需要等待批准；Stop 会保存当前片段。继续录制的内容会作为同一数据集中的新 episode 出现，可通过 Replay 的 episode 控件选择。继续之前请等待保存完成。在执行过程中或存在待批准内容时，录制选项会被锁定。

Debug 权限可以在执行或预览期间更改。在 Full access 与 Ask for approval 之间切换时，会在下一个动作边界处暂停，保留任务、运行、准备状态以及已执行的步数，并丢弃之前的预览。按 Send 即可在新权限下继续；仅切换权限本身绝不会触发机器人运动，也不会让机械臂回到原位。

侧边栏是一个按时间排序的运行列表。点击一个已录制的运行，即可直接在现有的 REPLAY 工作区中打开。回放包括现有的时间轴、相机、3D 视图和曲线图。没有录制的执行会保留元数据，并标记为未录制。将鼠标悬停在某个运行上会显示红色的垃圾桶图标。删除运行会将其从列表中移除；**Undo** 可以恢复。被删除的录制文件仍可在 `~/.eva-client/trash/` 下找回。在另一个运行执行期间，已完成的运行也可以删除或恢复。当前活动的运行以及仍在保存中的录制会保持锁定。

手动夹爪锁定默认关闭。开关打开后，手动设置的张开 / 闭合状态会在模型执行期间保持不变；关闭开关会释放已有的锁定。在准备或 Reset 期间，输入框的主操作按钮会变为 Stop/Resume。`inference_cfg.default_strategy` 决定启动时的推理策略；异步模型请求会在后台以网络能达到的最高速率运行。Async/RTC 的线性重叠会对机械臂关节进行混合，而夹爪则直接使用经过延迟对齐的最新指令。如需同时混合夹爪，请在该策略的 `args` 中设置 `blend_gripper=True`；默认值为 `False`。夹爪所在的列根据当前机器人推导得出，而不是依赖固定的动作向量偏移。

```python
console = dict(
    session_history=True,
    history_dir="~/.eva-client",
    record_rollouts=False,  # 当前 EVA 进程的默认选择
)
```

`record_rollouts` 提供 Record 的初始选择；之后的执行可以在界面中更改。DEBUG 历史录制与数据采集、RL 和评测的录制设置相互独立。修改控制台配置后需要重启 EVA。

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
