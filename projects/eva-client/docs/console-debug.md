---
layout: "eva"
kind: "article"
lang: "en"
topic: "console-debug"
permalink: "/projects/eva-client/docs/console-debug/"
title: "DEBUG"
summary: "Preview a policy action, run it, and reopen its recorded episodes."
screenshot: "debug"
demo: "debug"
---

## Debug sessions and recordings
{: #debug-sessions-and-recordings }

DEBUG keeps executed sessions in the left sidebar. The default local root is
`~/.eva-client/`: session metadata lives in `sessions/<session-id>/session.json`
and recorded rollout datasets live in `rollouts/<rollout-id>/`. Stop saves the
current execution; sending again continues the same run and appends its recording.
Use **New run** in the sidebar to start a separate run. It clears the prompt while
keeping model, permission, strategy, and recording preferences. Empty drafts are
not saved. History remains available after restarting EVA.

The composer’s circular Record icon controls recording for the next execution.
With Record off, history stores the prompt, model, permission mode, strategy,
timestamps, result, and action count. With Record on, it also captures camera
images and actions and saves them automatically when execution stops. Policy video
capture runs at least at the recording FPS, independently of the action publish
rate. ZMQ policy recordings sample the latest frame instead of accumulating a
FIFO backlog; full teleop collection keeps its FIFO capture. Images remain lazy
until encoding so longer recordings do not hold all decoded pixels in memory.
In Ask for approval mode, each
approval executes the pending chunk and automatically requests the next preview.
Each new chunk waits for approval; Stop saves the current segment. Continued
recordings appear as additional episodes in the same dataset and can be selected
using Replay’s episode controls. Wait for saving to finish before continuing.
Recording selection is locked during an execution or pending approval.

Debug permissions can be changed during execution or preview. Switching between
Full access and Ask for approval pauses at the next action boundary, preserves
the task, run, setup, and executed step count, and discards the previous preview.
Press Send to continue under the new permission; switching alone never starts
robot motion or moves the arm home.

The sidebar is a single list of runs ordered by time. Click a recorded run to
open it directly in the existing REPLAY workspace. Playback includes the existing
timeline, cameras, 3D view, and charts. Executions without recordings retain their
metadata and are marked as not recorded. Hover a run to reveal its red trash
icon. Deleting a run removes it from the list; **Undo** restores it. Deleted
recording files remain recoverable under `~/.eva-client/trash/`. Finished runs can
be deleted or restored while another run is executing. The active run and a
recording that is still saving remain locked.

Manual gripper locking defaults to off. With the switch on, manual open/close
stays fixed during model execution; switching it off releases existing locks.
During preparation or Reset, the composer’s main action becomes Stop/Resume.
`inference_cfg.default_strategy` selects the startup strategy; async model
requests run in the background at the achievable network rate.
Async/RTC linear overlap blends arm joints while grippers use the latest
latency-aligned command directly. Set `blend_gripper=True` in that strategy’s
`args` to blend grippers too; the default is `False`. Gripper columns are derived
from the active robot rather than fixed action-vector offsets.

```python
console = dict(
    session_history=True,
    history_dir="~/.eva-client",
    record_rollouts=False,  # default selection for this EVA process
)
```

`record_rollouts` supplies the initial Record selection; the UI can change it for
later executions. DEBUG history recording is separate from collection, RL, and
evaluation recording settings. Restart EVA after changing console configuration.

## Inference strategies
{: #inference-strategies }

The backend controls the wire protocol; the strategy controls how action chunks
are scheduled. DEBUG allows switching among the configured strategies.

| Key | Behavior |
| --- | --- |
| `sync` | Blocking inference followed by execution of the returned chunk. Set `execute_horizon` to crop it. |
| `async` | Background inference with linear smoothing across overlapping chunks |
| `naive` | Background inference; each new chunk replaces the buffered trajectory |
| `act` | Background inference with temporal ensembling of overlapping predictions |
| `rtc` | Background inference with latency compensation and linear overlap; pair with `openpi_rtc` for RTC server conditioning |

`execute_horizon` crops chunks. `inference_cfg.inference_rate` controls background
request frequency (default 3 Hz), while `publish_rate` controls action publication
(default 30 Hz). `latency_k` controls front trimming for background strategies;
`exp_weight_m` controls ACT ensembling decay. The `openpi_rtc` backend's
`backend_options.latency_k` is separate from the strategy's `args.latency_k`.
