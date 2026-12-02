---
layout: "eva"
kind: "article"
lang: "en"
topic: "console-collect"
permalink: "/projects/eva-client/docs/console-collect/"
title: "COLLECT"
summary: "Record teleoperation against a planned slot and review the take."
screenshot: "collect-scene"
demo: "collect"
---

## Collection workflow
{: #collection-workflow }

Choose a dataset in COLLECT, then a slot in the scene/task/round grid. A mounted
[scene plan](../scene-plans/) supplies each task's reference photo and
target counts. Scene and task filters change the displayed grid; the slot ID remains
stable. Inline `collection.tasks` configs also use the picker, with a DEFAULT
scene and one slot per requested episode. A target of `-1` stays available for
repeated captures.

Enable MOTION to activate the configured teleop source. START RECORD begins a
recording; STOP finishes it and leaves teleop active at the current pose. CANCEL
discards the active take. Disable MOTION before HOME; HOME is rejected while
teleop is armed or active. A full save queue prevents a new recording from
starting. Check the saved/failed state before treating a take as available.

The grid distinguishes TO COLLECT, UNREVIEWED, PASSED, and FAILED. Capture
completion and QC acceptance are different counts. Select a saved episode for
replay, then use PASS, FAIL, UNREVIEWED, and the note controls. Re-recording a
planned slot replaces that slot's previous episode at the same episode index;
it does not add another completed target. See [Recording](../recording/) for
storage, capture checks, and QC precedence.

EVA-SIM (coming soon) configs bind the selected simulator scene/task before
recording. The simulator writes execution MCAP; EVA validates it and prepares the
native dataset in the background. Camera rendering can happen later, so a saved
SIM take may initially have no video.

## 3. Collect
{: #3-collect }

1. In COLLECT, choose the dataset. The slot grid shows every scene/task/round.
2. Pick the next TO COLLECT slot, or let the console advance to it. Use the
   scene and task filters to work through one scene at a time.
3. Set up the table to match the task photo (or the prompt).
4. Enable MOTION, then START RECORD. Perform the task.
5. STOP to save the take, or CANCEL to discard it. After STOP the robot stays at
   its current pose and teleop stays active.
6. Disable MOTION before HOME.
7. Confirm the take shows as saved before moving on. A full save queue blocks a
   new recording until saving catches up.

Default operator controls:

| Action | Keyboard | VR controller |
| --- | --- | --- |
| Toggle MOTION | `M` | `B` |
| Start / stop recording | `R` | `A` |
| Cancel the active take | hold `Esc` 1 s | hold `A` 1 s |
| HOME | `H` | `X` |
| Toggle left / right arm | | hold `L GRIP` / `R GRIP` 1 s |

Use **defer** to skip a slot that cannot be recorded now (missing object, wrong
scene); it stays in the plan and can be collected later.

## Capture and save lifecycle
{: #capture-and-save-lifecycle }

Real collection records state, issued actions, and camera samples, then aligns
them to the configured output FPS. The base collection schema writes
`observations.state.qpos`, `observations.state.eef`, `action.qpos`, and
`action.eef`; robot/config overrides decide which columns and cameras are
required. Each row also carries timestamp, capture time, frame/episode/task
indices, and a global index.

Capture runs independently of the main control loop for transport-driven real
collection. Saving uses a bounded background queue. A new take is refused when
the queue is full. Real collection STOP waits for its save result; SIM STOP queues
the validated execution for background preparation, so inspect the job state
before assuming it is committed. STOP leaves the robot at its current pose and
teleop active. CANCEL discards the active take.

Scene recordings attach `task_id`, `scene_id`, zero-based `scene_round`, and
`slot_id` to the episode. A retake of the same slot replaces its previous
recording at the same episode index and clears stale review/render artifacts as
part of the save transaction. Unbound recordings allocate a new episode index.
Evaluation attempts carry their clip/trial/model identity and saved scores.
Rollout recordings also preserve human-intervention labels and segment metadata.
