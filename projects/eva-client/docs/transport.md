---
layout: "eva"
kind: "article"
lang: "en"
topic: "transport"
permalink: "/projects/eva-client/docs/transport/"
title: "Transport"
summary: "Connect through ROS 1, ROS 2, ZeroMQ, or an offline dataset."
---

## Device processes and transports
{: #device-processes-and-transports }

EVA-CLIENT runs policy inference, operator controls, recording, and the console.
Hardware SDKs and camera capture run in separate processes under
[`examples/hardware/`](https://github.com/Noietch/EVA-CLIENT/tree/6a8c71ee7ba2c935fe3557e20b0f5cac9cfcb0d1/examples/hardware) and
[`examples/input_sources/`](https://github.com/Noietch/EVA-CLIENT/tree/6a8c71ee7ba2c935fe3557e20b0f5cac9cfcb0d1/examples/input_sources). Device definitions in
their `config.yaml` files supply hardware defaults; Python presets select the
model and workflow. The console's DEVICE workspace manages device selection,
settings, startup, and health.

The transport reads observations and publishes robot commands. Policy EEF
targets are converted to joint commands before reaching the execution layer.

| `transport.type` | Purpose | Requirement |
| --- | --- | --- |
| `ros1` | ROS 1 robot topics | ROS 1 environment |
| `ros2` | ROS 2 robot topics, including compressed camera streams | ROS 2 environment |
| `zmq` | Execution node using EVA's ZeroMQ observation/action protocol | Matching execution node |
| `dataset` | Offline LeRobot v2.1 episode replay | Local dataset with mapped state, action, and video columns |

For ZMQ, `transport.image_mode="stream"` consumes streaming images.
`"on_demand"` sends an image request before policy inference and waits for a new
image revision, bounded by `image_request_timeout_s` (default 2 seconds). The
execution node must implement image requests; a timeout returns no policy frame.

## Transport requirements
{: #transport-requirements }

| Transport | Requirements |
|-----------|--------------|
| `zmq` | A robot, fake-hardware, or simulator node speaking EVA's wire protocol; no ROS |
| `dataset` | A local compatible dataset; no ROS or hardware node |
| `ros1` | A compatible ROS 1 installation and access to its Python modules |
| `ros2` | A compatible ROS 2 installation and access to `rclpy` and message packages |

ROS requirements depend on the selected transport even when the robot SDK runs
in another process. Do not assume a system ROS Python installation is compatible
with Python 3.11; use the robot-specific setup instructions.
