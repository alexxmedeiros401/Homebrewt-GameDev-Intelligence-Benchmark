# Four public Harbor tasks

These runnable packages demonstrate local execution with separated grading. The entire repository is public. No entry in this directory is eligible for a private test.

**Additional replays.** We ran [14 more local trials](../replication/harbor-runs.json) on the unchanged tasks below using Gemini Neon and Claude Opus 5.5 responses. All 14 submitted files matched the standalone checks byte for byte. See [reproduction steps and the procedure audit](../replication/) for the two Opus discovery sessions that used work files during development. The original studies and controls follow.

| Task | What the verifier checks | Oracle | Empty | Reviewed submissions |
|---|---|---:|---:|---|
| [Signal Yard](tasks/yard-readback/) | Recover three 3D game states, decide if each can finish and supply a route | 1 | 0 | [Original answer scored 2/3](yard-validation.json) |
| [Relay Match](tasks/relay-match/) | One consistent playtesting policy over 576 wirings and 64 matching game updates | 1 | 0 | [All three pairs scored 1](../relay/matched/harbor-validation.json) |
| [Frostline](tasks/frostline/) | Ship a safe edit and identify all dangerous choices on 72 maps | 1 | 0 | [All three programs scored 1](frostline-validation.json) |
| [Tide Depot](tasks/tide-depot/) | Two linked controller releases and save migration | 1 | 0 | [Controls only](validation.json) |

We used Harbor 0.30.0 with Docker Engine 29.9.3 locally. The [manifest](dataset.toml) pins task digests from trial locks. The model answered outside Harbor. Each replay adapter checks hashes and uploads reviewed code or answer data to the participant container. The separate verifier reads only submission data. Replays use no model credentials or live inference calls. No Kaggle-hosted trial is claimed.

## Signal Yard

[Watch the 20 moves](https://alexxmedeiros401.github.io/Homebrewt-GameDev-Intelligence-Benchmark/yard/readback/) or run <code>node harbor/yard-check.cjs</code> at the repository root. A model correctly identified all 63 tiles and both actors in screenshot B. It said the player could never finish. The verifier can show a 20-move win from that exact state.

This package covers **one task with three positions** from the [original screenshot study](../yard/readback/). The three images and rules match the kit 3 B/D/F prompt. The only output is a JSON file in place of a chat reply. Each position earns one third for an exact reading, a correct winnability decision and a valid route or justified dead end. No route has to be optimal. A search enumerates the game states, and the verifier plays submitted routes.

| Local execution | Correct positions | Interpretation |
|---|---:|---|
| Reference solution | 3/3 | A complete answer passes. |
| Empty workspace answer | 0/3 | The starter file earns nothing. |
| [Frozen answer](../yard/readback/records/kit3-BDF.json) | 2/3 | Byte-for-byte replay. Only B fails. |
| Controlled edit | 3/3 | Keep all maps and actors. Substitute only B’s verdict and route from the [same board in kit 1](../yard/readback/records/kit1-BDF.json). |

The edit isolates what would fix the grade. It is a diagnostic control and adds no model success. The [four reports](yard-validation.json) include the answer hashes and each component score. The [check](yard-check.cjs) compares the image bytes, rules, positions, original item scores and altered answers. The twelve-calculation allowance is a participant instruction. This replay does not enforce a live model tool budget.

## Run the new tasks

Run the following sequentially from this directory with Harbor and Docker installed. The first use can download the pinned base image and Harbor dependencies. The tasks disable networking at runtime. Inspect code before running. On PowerShell use <code>$env:PYTHONPATH=(Get-Location).Path</code> for the adapter import in place of the export line.

~~~sh
export PYTHONPATH="$PWD"
harbor run --path tasks/yard-readback --agent oracle
harbor run --path tasks/yard-readback --agent nop
harbor run --path tasks/yard-readback --agent yard_replay:Recorded
harbor run --path tasks/yard-readback --agent yard_replay:RouteControl
harbor run --path tasks/relay-match --agent oracle
harbor run --path tasks/relay-match --agent nop
harbor run --path tasks/relay-match --agent relay_replay:Pair1
harbor run --path tasks/relay-match --agent relay_replay:Pair2
harbor run --path tasks/relay-match --agent relay_replay:Pair3
harbor run --path tasks/frostline --agent oracle
harbor run --path tasks/frostline --agent nop
harbor run --path tasks/frostline --agent frost_replay:Attempt1
harbor run --path tasks/frostline --agent frost_replay:Attempt2
harbor run --path tasks/frostline --agent frost_replay:Attempt3
~~~

To regrade without executing model code or starting containers, run <code>node ../relay/matched/verify.cjs</code> and <code>node ../frostline/harbor-check.cjs</code>. See the study records for [matched selection and controls](../relay/matched/) and [Frostline results and the unscored infrastructure interruption](../frostline/).

## Tide Depot

A two-release, offline game-maintenance task patterned on the [Kaggle Harbor starter](https://github.com/Kaggle/kaggle-benchmark-harbor-starter-template). This is a public port of Tide Depot. It counts as one assignment with two milestones. Its solutions and tests are exposed and excluded from any holdout.

### Verified local execution

On December 20, 2026, Harbor 0.30.0 ran this task on Docker Desktop using Linux containers, Docker Engine 29.9.3 and a pinned Node 24.16.0 image. [Validation record](validation.json) contains selected result fields and SHA-256 hashes of the submitted tables. The [dataset manifest](dataset.toml) uses the task digest from the Harbor trial locks.

| Harbor agent | Launch | Update | Trial reward |
|---|---:|---:|---:|
| Built-in reference agent (oracle) | 88/88 | 696/696 including 88 legacy transitions | 1 |
| Built-in no-op agent (nop) | 0/88 | Skipped at launch gate | 0 |

An earlier concurrent no-op job failed during Docker image preparation with a Windows Buildx file lock. It produced no score. The retry completed with the same task digest. Both completed trials had no exceptions. Tide Depot ran with controls only.

### Reproduce Tide Depot

From this directory, with a running Docker engine and Harbor 0.30.0 installed, run the following sequentially.

~~~sh
harbor run --path tasks/tide-depot --agent nop
harbor run --path tasks/tide-depot --agent oracle
~~~

The first build may download the Node base image and Harbor network-control dependencies. The task requests no network during execution. No model credentials are needed for these controls. See [Harbor multi-step tasks](https://docs.harborframework.com/tasks/multi-step) and [separate verifiers](https://docs.harborframework.com/tasks/separate-verifier).

For a faster local check, run `node checks.cjs` with Node 22 or newer. It exercises both official solutions in this folder, legal routes, the flooded checkpoint, empty tables, an idle policy and eleven injected defects. It does not start containers.

## What is scored

The [launch](tasks/tide-depot/steps/launch/instruction.md) asks an agent to implement a cargo route and export the exact table used by the supplied game engine. The first step must pass in full. In the same workspace, the [update](tasks/tide-depot/steps/update/instruction.md) adds tide, persistent checkpoints and compatibility with earlier saves. The first snapshot cannot be repaired retroactively. Each table is collected separately. The task uses final-step reward with early termination after a failed launch.

The [verifier](tasks/tide-depot/tests/verify.cjs) loads only JSON from the submission in a fresh environment. It enumerates reachable reference states independently and tests eight actions on each one. Every transition must agree. The checker saves the first failing input, expected state and observed state. The update covers 76 current states and 11 legacy states. Only the final game table is graded. A directly authored table is valid. Unreachable rows and source implementation style do not affect the score.

The earlier text-only trial graded JavaScript functions, including freshness and input mutation checks. This port grades playable transition data. Its control rewards cannot be combined with those model scores.
