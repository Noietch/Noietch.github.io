---
layout: "eva"
kind: "article"
lang: "en"
topic: "add-robot"
permalink: "/projects/eva-client/docs/add-robot/"
title: "Robot hardware"
summary: "Eight supported robot configurations and their hardware guides."
---

## Supported hardware
{: #zoo }

Dual YAM is the default model. Episode 001599 uses the 312 joint-state samples in `observations.state.qpos` from `episode_001599.parquet`, recorded at 30 Hz. Each arm has six rotary joints and a gripper channel. The viewer uses the dark gray, light gray and white materials from the original URDF. [Download the original YAM URDF and meshes](/projects/eva-client/media/hardware/yam-urdf.zip) · [View the URDF](/projects/eva-client/media/hardware/yam/yam.urdf)

{% include eva/hardware-list.html %}

## Bring up hardware manually
{: #bring-up-hardware-manually }

The robot execution node and EVA run in separate processes. If starting a node
manually, bring it up before connecting EVA, and avoid starting the same component
again through DEVICE. Use each robot's isolated SDK environment and launcher:

| Robot | Default transport | Launcher / instructions |
|-------|-------------------|-------------------------|
| AgileX Piper | `ros1` | [`run_agilex_ros.sh`](https://github.com/Noietch/EVA-CLIENT/blob/6a8c71ee7ba2c935fe3557e20b0f5cac9cfcb0d1/examples/hardware/agilex_piper/run_agilex_ros.sh), [guide](https://github.com/Noietch/EVA-CLIENT/blob/6a8c71ee7ba2c935fe3557e20b0f5cac9cfcb0d1/examples/hardware/agilex_piper/README.md) |
| Galaxea R1 Lite | `ros2` | [`run_hardware.sh`](https://github.com/Noietch/EVA-CLIENT/blob/6a8c71ee7ba2c935fe3557e20b0f5cac9cfcb0d1/examples/hardware/r1_lite/run_hardware.sh), [guide](https://github.com/Noietch/EVA-CLIENT/blob/6a8c71ee7ba2c935fe3557e20b0f5cac9cfcb0d1/examples/hardware/r1_lite/README.md) |
| ARX R5 | `zmq` | [`run_hardware.sh`](https://github.com/Noietch/EVA-CLIENT/blob/6a8c71ee7ba2c935fe3557e20b0f5cac9cfcb0d1/examples/hardware/arx_r5/run_hardware.sh), [guide](https://github.com/Noietch/EVA-CLIENT/blob/6a8c71ee7ba2c935fe3557e20b0f5cac9cfcb0d1/examples/hardware/arx_r5/README.md) |
| ARX X5 | `zmq` | [`run_hardware.sh`](https://github.com/Noietch/EVA-CLIENT/blob/6a8c71ee7ba2c935fe3557e20b0f5cac9cfcb0d1/examples/hardware/arx_x5/run_hardware.sh), [guide](https://github.com/Noietch/EVA-CLIENT/blob/6a8c71ee7ba2c935fe3557e20b0f5cac9cfcb0d1/examples/hardware/arx_x5/README.md) |
| Dual Franka | `zmq` | [`run_hardware.sh`](https://github.com/Noietch/EVA-CLIENT/blob/6a8c71ee7ba2c935fe3557e20b0f5cac9cfcb0d1/examples/hardware/franka/run_hardware.sh), [guide](https://github.com/Noietch/EVA-CLIENT/blob/6a8c71ee7ba2c935fe3557e20b0f5cac9cfcb0d1/examples/hardware/franka/README.md) |
| UR5e | `zmq` | [`run_hardware.sh`](https://github.com/Noietch/EVA-CLIENT/blob/6a8c71ee7ba2c935fe3557e20b0f5cac9cfcb0d1/examples/hardware/ur5e/run_hardware.sh), [guide](https://github.com/Noietch/EVA-CLIENT/blob/6a8c71ee7ba2c935fe3557e20b0f5cac9cfcb0d1/examples/hardware/ur5e/README.md) |
| AgiBot G2 | `zmq` | [`node.py`](https://github.com/Noietch/EVA-CLIENT/blob/6a8c71ee7ba2c935fe3557e20b0f5cac9cfcb0d1/examples/hardware/agibot_g2/node.py), [guide](https://github.com/Noietch/EVA-CLIENT/blob/6a8c71ee7ba2c935fe3557e20b0f5cac9cfcb0d1/examples/hardware/agibot_g2/README.md) |
| Dual YAM | `zmq` | [`run_hardware.sh`](https://github.com/Noietch/EVA-CLIENT/blob/6a8c71ee7ba2c935fe3557e20b0f5cac9cfcb0d1/examples/hardware/yam/run_hardware.sh), [guide](https://github.com/Noietch/EVA-CLIENT/blob/6a8c71ee7ba2c935fe3557e20b0f5cac9cfcb0d1/examples/hardware/yam/README.md) |

Fake mode uses `zmq` for all registered robots. Its cameras and dynamics are
synthetic and do not establish physical hardware readiness.

## Add a robot
{: #registration }

Register the robot under `src/robots/zoo/` and keep SDK dependencies in its hardware adapter environment. Supply a URDF, actuator groups, camera observations, and a fake node to exercise the connection. [Adapter checklist](https://github.com/Noietch/EVA-CLIENT/blob/6a8c71ee7ba2c935fe3557e20b0f5cac9cfcb0d1/.agents/skills/add-robots/SKILL.md)
