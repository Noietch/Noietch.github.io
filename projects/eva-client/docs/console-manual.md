---
layout: "eva"
kind: "article"
lang: "en"
topic: "console-manual"
permalink: "/projects/eva-client/docs/console-manual/"
title: "DEVICE"
summary: "Select a station, start its components, and save the robot’s initial pose."
screenshot: "device"
demo: "manual"
---

## Start with DEVICE
{: #start-with-device }

```bash
.venv/bin/eva --language en
# Chinese console:
# .venv/bin/eva --language zh
```

`--config` is optional. Without it, EVA loads the shared defaults and opens
**DEVICE**. Select a robot, teleoperation source, camera combination, and real
or fake hardware mode; apply the selection before starting the required device
components. Enable motion after inspecting their readiness.

Device choices and parameter overrides persist in
`~/.local/eva-client/hardware_config.yaml`; `EVA_WORKSTATION_PATH` selects another
file. A saved selection also applies when loading a business preset, so check
DEVICE when the active robot differs from the preset's name. Dataset transport
presets retain their configured robot and dataset settings.

The same device workflow is available through the CLI:

```bash
.venv/bin/eva device list
.venv/bin/eva device config
.venv/bin/eva device status
.venv/bin/eva device logs
```

To try a software robot, select ARX R5 with no cameras in DEVICE, choose fake
mode, apply, and start the robot component. The equivalent commands are:

```bash
.venv/bin/eva device select --robot arx_r5 --camera none
.venv/bin/eva device set robot.mode fake
.venv/bin/eva device start robot
```

Fake mode uses the shared ZMQ fake node and does not require the physical robot's
SDK environment. It provides synthetic observations; a real policy server is a
separate component. For local inference exercises, set `policy.type="mock"` in
a local workflow preset.
Stop the owned fake process when finished:

```bash
.venv/bin/eva device stop robot
```

Device processes are managed by a detached service. Closing the browser or
exiting EVA does not stop them; use DEVICE or `eva device stop` explicitly.

## Set the initial pose in MANUAL
{: #set-the-initial-pose-in-manual }

Open **DEVICE** and find **TARGET / CURRENT QPOS** in the manual controls.

- Adjust the joint and gripper sliders and click **Set target as initial pose** to save the displayed targets. This also works offline.
- To teach a pose the robot already holds, click **Set measured pose as initial pose**. EVA reads all joints and grippers from the transport. Missing or stale feedback leaves the previous pose in place and displays an error.

When **Initial pose saved** appears, click **Preview initial pose** to load it into the sliders and simulation. Click **Send to real** separately to move connected hardware. EVA saves the pose per robot type on this workstation and reloads it on startup. The default file is `~/.local/eva-client/hardware_config.yaml`. Set `EVA_WORKSTATION_PATH` to choose another path.
