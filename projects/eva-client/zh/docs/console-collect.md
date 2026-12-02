---
layout: "eva"
kind: "article"
lang: "zh"
topic: "console-collect"
permalink: "/projects/eva-client/zh/docs/console-collect/"
title: "COLLECT 采集"
summary: "针对计划槽位录制遥操作示范并审核该次采集。"
screenshot: "collect-scene"
demo: "collect"
---

## 采集流程
{: #collection-workflow }

先在 COLLECT 页选择一个数据集，再在场景 / 任务 / 轮次网格中选择一个采集槽位。挂载的[场景规划](../scene-plans/)为每个任务提供参考照片和目标数量。场景和任务筛选只改变显示的网格，采集槽位 ID 保持不变。内联的 `collection.tasks` 配置同样使用该选择器，此时只有一个 DEFAULT 场景，每个请求的 episode 对应一个采集槽位。目标数为 `-1` 的槽位始终可用，可重复采集。

启用 MOTION 以激活配置好的遥操作源。START RECORD 开始录制；STOP 结束录制，遥操作保持激活并停留在当前位姿。CANCEL 会丢弃当前这一条录制。执行 HOME 之前请先关闭 MOTION；遥操作处于待命或激活状态时，HOME 会被拒绝。保存队列已满时，无法开始新的录制。在将一条录制视为可用之前，请先确认其已保存 / 失败状态。

网格区分 TO COLLECT、UNREVIEWED、PASSED 和 FAILED 四种状态。采集完成数与质检通过数是两个不同的计数。选中一个已保存的 episode 进行回放，然后使用 PASS、FAIL、UNREVIEWED 以及备注控件。重新录制某个已规划的采集槽位，会以相同的 episode 索引替换该槽位之前的 episode，而不会额外增加一个已完成的目标。存储、采集检查和质检优先级详见[录制](../recording/)。

EVA-SIM（即将推出）配置会在录制前绑定所选的仿真场景 / 任务。仿真器写出执行过程的 MCAP；EVA 会对其进行校验，并在后台生成原生数据集。相机渲染可能稍后才进行，因此刚保存的 SIM 录制一开始可能没有视频。

<a id="dataset-operations"></a>

## 3. 采集
{: #3-collect }

1. 在 COLLECT 页中选择数据集。槽位网格会显示每个场景/任务/轮次。
2. 选择下一个 TO COLLECT 槽位，或让控制台自动前进到该槽位。可以使用场景和任务筛选器，一次只处理一个场景。
3. 按照任务照片（或 prompt）布置桌面。
4. 开启 MOTION，然后点击 START RECORD，执行任务。
5. 点击 STOP 保存本条录制，或点击 CANCEL 丢弃。STOP 之后机器人保持当前姿态，遥操作仍处于激活状态。
6. 执行 HOME 之前先关闭 MOTION。
7. 确认本条录制已显示为已保存后再继续。保存队列已满时，新的录制会被阻塞，直到保存跟上。

默认操作员控制：

| 操作 | 键盘 | VR 手柄 |
| --- | --- | --- |
| 切换 MOTION | `M` | `B` |
| 开始 / 停止录制 | `R` | `A` |
| 取消当前录制 | 按住 `Esc` 1 秒 | 按住 `A` 1 秒 |
| HOME | `H` | `X` |
| 切换左 / 右臂 | | 按住 `L GRIP` / `R GRIP` 1 秒 |

当某个槽位暂时无法录制（缺少物体、场景不对）时，使用 **defer** 跳过它；该槽位仍保留在规划中，之后可以再采集。

## 采集与保存流程
{: #capture-and-save-lifecycle }

真机数据采集会记录状态、下发的动作和相机采样，然后按配置的输出 FPS 对齐。
基础采集 schema 会写入 `observations.state.qpos`、`observations.state.eef`、`action.qpos`
和 `action.eef`；具体需要哪些列和相机由机器人/配置覆盖项决定。每一行还带有时间戳、
采集时间、帧/episode/任务索引以及全局索引。

对于由通信层驱动的真机数据采集，采集过程独立于主控制循环运行。保存使用一个有容量上限的后台队列，
队列满时会拒绝开始新的 take。真机数据采集的 STOP 会等待保存结果；SIM 的 STOP 则把校验通过的执行记录
放入后台队列进行准备，因此在认定其已提交之前，请先检查任务状态。STOP 会让机器人停留在当前位姿，
遥操作保持激活。CANCEL 会丢弃当前 take。

场景录制会在 episode 上附加 `task_id`、`scene_id`、从零开始计数的 `scene_round` 以及 `slot_id`。
对同一采集槽位重录时，新录制会以相同的 episode 索引替换之前的录制，并在保存事务中清除过期的审核/渲染产物。
未绑定槽位的录制会分配新的 episode 索引。评测尝试会携带其 clip/trial/模型标识以及保存的得分。
Rollout 录制还会保留人工干预标签和分段元数据。

<a id="eva-sim-execution-recording"></a>
