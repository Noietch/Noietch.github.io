---
layout: "eva"
kind: "article"
lang: "en"
topic: "cli"
permalink: "/projects/eva-client/docs/cli/"
title: "CLI reference"
summary: "Launch the console, manage devices, or run a headless evaluation service."
source_file: "src/main.py"
---

## Launch options
{: #flags }

| Option | Behavior |
|---|---|
| `--config PATH` | Load a workflow preset. Omit it to start in DEVICE with shared defaults. |
| `--web-port N` | HTTP port, default 8080. |
| `--headless` | Run without the HTTP console and enable the ZMQ control channel. |
| `--language en\|zh` / `--locale` | Console language. English by default. |

## Device and agent commands
{: #commands }

`eva device --help` lists device actions. `eva agent --help` lists natural-language run options on the documented source revision. See [Robot agents and MCP](../agent/).

## Headless / low-power mode
{: #headless--low-power-mode }

```bash
.venv/bin/eva --config configs/01_deploy/dual_yam/openpi_qpos.py --headless
```

Headless skips the HTTP server, browser scene, MJPEG streams, extra
visualization reader, and RESULT preview. The transport, policy, recording, and
state machine continue to run. The ZMQ [control channel](../control-channel/)
is enabled automatically, using `control_channel.host` and `port` (default
`127.0.0.1:5757`). `--web-port` has no effect in this mode.

When stdin is a terminal, the process also provides a small REAL-mode inference
prompt:

```text
eva> info
eva> tasks
eva> task 0
eva> setup
eva> run
eva> status
eva> stop
eva> reset
```

`quit` leaves the prompt while EVA keeps running. Piped/background processes skip
the prompt and can be controlled over ZMQ. State transitions and periodic
`[HB]` lines expose progress and errors in logs. The CLI's REAL mode is separate
from connecting a real transport to an EVA-SIM (coming soon) process; DEBUG SIM means policy
preview in the client scene.

Machine-specific `*.local.py` config overrides are ignored by Git.

## Evaluation service
{: #eval-service }

Use `--eval-service` with a deploy preset, `--obs-endpoint`, `--action-endpoint`, `--control-port` and `--eval-output-dir`. The evaluator can select `openpi` or `xpolicylab` with `--policy-type`.
