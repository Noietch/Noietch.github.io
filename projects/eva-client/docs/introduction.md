---
layout: "eva"
kind: "article"
lang: "en"
topic: "introduction"
permalink: "/projects/eva-client/docs/introduction/"
title: "Introduction"
summary: "A browser console and headless runtime for the real-robot side of policy development."
---

EVA-Client connects a policy server or a teleoperation source to a physical robot. Use the same client to collect demonstrations, deploy checkpoints, replay trajectories, and compare real-robot trials.

## The iteration loop
{: #loop }

1. Record operator demonstrations in [COLLECT](../console-collect/) and inspect their quality in [DASHBOARD](../console-dashboard/).
2. Train a policy in your own stack using the exported dataset.
3. Connect the checkpoint in [DEBUG](../console-debug/) and inspect the predicted action before execution.
4. Score trials in [EVAL](../console-eval/) and revisit the recordings in [RESULT](../console-view/) to plan the next collection.

## Software architecture
{: #architecture }

The hardware process owns the robot SDK and cameras. A [transport](../transport/) carries observations and commands. A [policy backend](../backends/) turns state, images, and a prompt into an action chunk. The [inference strategy](../strategies/) schedules its execution. A Python [configuration](../configuration/) selects the pieces for a run.

## First run
{: #launch }

[Install the Python 3.11 application](../installation/), then start EVA with `.venv/bin/eva --language en`. The console opens DEVICE. To try the bundled LeRobot recording, follow [Quick start](../quickstart/).
