---
layout: "eva"
kind: "article"
lang: "zh"
topic: "backends"
permalink: "/projects/eva-client/zh/docs/backends/"
title: "策略后端"
summary: "为七种后端之一配置模型输入和动作输出。"
---

## 策略后端
{: #policy-backends }

EVA 观测包含 `state`（扁平的 float32 向量）、`images`（相机名到 uint8 数组的映射）和
`prompt`（字符串）。图像尺寸、RGB 转换、填充以及 HWC/CHW 布局都在调用策略之前配置，
且必须与模型的输入约定一致。策略返回形状为 `[T, D]` 的 `actions`：每行对应一个动作步，
`D` 由所配置的动作空间和机器人决定。

| `policy.type` | 连接方式 | 协议约定 |
| --- | --- | --- |
| `openpi` | WebSocket + OpenPI msgpack-numpy | 直接发送观测；当元数据声明 `supports_reset` 时使用远程重置 |
| `openpi_rtc` | WebSocket + OpenPI msgpack-numpy | 回传上一次响应的 `origin_actions` 或 `actions`，按 `backend_options.latency_k` 平移 |
| `starvla` | WebSocket + 带类型的 msgpack 封装 | 按观测顺序发送所有相机图像、语言指令和状态；可选 `unnorm_key` |
| `xpolicylab` | WebSocket + 带类型的 msgpack-numpy 帧 | `hello`、`infer` 和 `reset` 交互；显式声明关节/末端机械臂及夹爪维度 |
| `gr00t` | ZeroMQ REQ/REP + msgpack-numpy | 与本体相关的 `video_keys`、`state_key`、`language_key` 和 `action_keys` |
| `mock` | 本地 | 生成合成动作块，用于联调 |
| `replay` | 本地 | 使用数据集中录制的动作；需要 dataset 通信层 |

XPolicyLab 会发送指令、按名称组织的相机彩色图像数组以及按名称组织的状态字段。
对于两条关节空间机械臂，传输中的状态/动作顺序为：左臂关节、左夹爪、右臂关节、右夹爪。
末端空间机械臂每条使用七个值（`xyz + wxyz`），再加上所配置的夹爪开度。重置会创建新的
trial 标识，并重新开始推理步计数。预设说明见[配置](../configuration/)。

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
