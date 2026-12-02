---
layout: "eva"
kind: "article"
lang: "zh"
topic: "action-spaces"
permalink: "/projects/eva-client/zh/docs/action-spaces/"
title: "动作空间"
summary: "配置关节空间或末端空间的观测与动作。"
---

## 机器人与动作空间
{: #robots-and-action-spaces }

机器人注册名包括 `agilex_piper`、`arx_r5`、`arx_x5`、`dual_franka`、
`dual_yam`、`r1_lite`、`ur5e` 和 `agibot_g2`。硬件预设定义了关节组、夹爪、相机和末端连杆。
关节向量的顺序遵循机器人的 `state_composition`。

`inference_cfg.obs_space` 和 `action_space` 可分别独立选择 `JointState` 或 `EEFPose`。
末端空间的布局为每条机械臂 `xyz + rotation [+ gripper]`，并按 `n_arms` 依次拼接。
支持的旋转表示有 `quat`、`euler`、`rotvec` 和 `rot6d`；四元数默认为 `wxyz`，欧拉角默认为
`xyz`、单位为弧度。默认的四元数布局在带夹爪时每条机械臂 8 个值。改用其他表示或设置
`include_gripper=False` 会改变这一宽度。

末端空间的策略输出会被归一化为标准四元数位姿，再经 PyRoki IK 转换。`robot.eef_links`
指定目标连杆，因此即使向量宽度相同，TCP 预设和法兰预设也可能对应不同的物理目标。
请使用与模型训练约定相匹配的预设。

## 策略与图像输入
{: #policy-and-image-inputs }

`policy.type` 可选 `openpi`、`openpi_rtc`、`starvla`、`xpolicylab`、`gr00t`、`mock` 或 `replay`。`host` 和 `port` 指定服务地址；`backend_options` 存放与协议相关的字段。详见[核心概念](../concepts/#policy-backends)。

部署预设中的 `policy` 也可以写成非空的 `list[dict]`。每一项都需要唯一的 `name`，启动时默认选中第一项。DEBUG 页的输入工具栏会列出这些名称，空闲时可以在其中切换模型：

```python
policy = [
    dict(name="Model A", type="openpi", host="127.0.0.1", port=5555),
    dict(name="Model B", type="openpi", host="127.0.0.1", port=5556,
         backend_options=dict()),
]
```

每一项都可以单独覆盖后端类型、端点和 `backend_options`。机器人、图像预处理和推理策略设置由列表中的所有模型共享。切换模型时会清除旧的策略连接、预览 chunk 和 setup 状态，下一次发送时再准备所选模型。运行或准备期间禁止切换。原有的单个 `policy = dict(...)` 写法仍然可用。修改配置中的模型列表后需要重启。

| 预设 | 模型约定 |
| --- | --- |
| [`dual_agilex_piper/xpolicylab.py`](https://github.com/Noietch/EVA-CLIENT/blob/270bc37697be79b16e2ff473c26f036f13ab02b8/configs/01_deploy/dual_agilex_piper/xpolicylab.py) | XPolicyLab，端口 19000，两条 6D 关节臂和 1D 夹爪，ZMQ 按需取图 |
| [`dual_yam_eva_sim_eval.py`](https://github.com/Noietch/EVA-CLIENT/blob/270bc37697be79b16e2ff473c26f036f13ab02b8/configs/03_evaluation/dual_yam_eva_sim_eval.py) | XPolicyLab 末端 / TCP 评测，两条 7D 位姿臂和 1D 夹爪，ZMQ 按需取图，启用控制通道 |
| [`dual_agilex_piper_xpolicylab.py`](https://github.com/Noietch/EVA-CLIENT/blob/270bc37697be79b16e2ff473c26f036f13ab02b8/configs/00_openloop/dual_agilex_piper_xpolicylab.py) | 离线 XPolicyLab 示例，包含数据集列映射和官方 [XPolicyLab](https://github.com/XPolicyLab/XPolicyLab) 服务启动命令；请按本地路径自行修改 |

对于 XPolicyLab，需要设置 `action_type="joint"` 或 `"ee"`，并为单臂或双臂设置 `arm_dims` 和 `gripper_dims`。末端控制的机械臂要求 `arm_dims` 的每一项为 7（`xyz + wxyz`）。观测空间和动作空间必须与这些维度一致。可选的 `evaluation_id` 用于设置协议中的评测标识，不设置则自动生成。超时单位均为秒：`request_timeout_s` 默认 120，`connect_timeout_s` 默认 30，`handshake_timeout_s` 默认 60。预设可以覆盖这些值。

图像预处理在 `transport` 下配置：

| 字段 | 共享默认值 | 含义 |
| --- | --- | --- |
| `convert_bgr_to_rgb` | `False` | 默认保持通道顺序不变；`True` 时交换红蓝通道 |
| `image_height`, `image_width` | `224`, `224` | `resize=True` 时的目标尺寸，否则忽略 |
| `resize` | `False` | 默认保持源分辨率；`True` 时启用缩放 |
| `resize_pad` | `True` | 启用缩放时，通过补边保持宽高比；`False` 时直接缩放 |
| `image_layout` | `"hwc"` | 默认保持通道在后的布局；`"chw"` 时显式转置为通道在前 |
| `image_mode` | `"stream"` | ZMQ 策略帧使用流式图像，或使用 `"on_demand"` 按需请求图像 |
| `image_request_timeout_s` | `2.0` | 按需模式下等待新图像版本的最长时间 |

请检查完整的预设继承链，因为机器人或工作流预设可能会覆盖这些默认值。通道转换应与通信层解码后的图像通道顺序保持一致；仿真器的 XPolicyLab 评测预设会保留输入图像的通道顺序和分辨率。

数据集通信层还需要 `dataset_dir`、`episode_id` 和 `dataset_keys`。请把 `state_key`、`action_key` 以及（对于末端观测）`eef_key` 设置为数据集中实际的列名。`video_keys` 把 EVA 相机名映射到数据集的视频列。映射为空时使用 `observation.images.<camera>`；映射非空时只会选择其中映射的相机。
