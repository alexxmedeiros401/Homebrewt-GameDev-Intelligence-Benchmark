# Tide Depot for Harbor

A two-release, offline game-maintenance task patterned on the [Kaggle Harbor starter](https://github.com/Kaggle/kaggle-benchmark-harbor-starter-template). This is a public port of Tide Depot. It counts as one assignment with two milestones. Its solutions and tests are exposed and excluded from any holdout.

## Verified local execution

On December 20, 2026, Harbor 0.30.0 ran this task on Docker Desktop using Linux containers, Docker Engine 29.9.3 and a pinned Node 24.16.0 image. [Validation record](validation.json) contains selected result fields and SHA-256 hashes of the submitted tables. The [dataset manifest](dataset.toml) uses the task digest from the Harbor trial locks.

| Harbor agent | Launch | Update | Trial reward |
|---|---:|---:|---:|
| Built-in reference agent (oracle) | 88/88 | 696/696 including 88 legacy transitions | 1 |
| Built-in no-op agent (nop) | 0/88 | Skipped at launch gate | 0 |

An earlier concurrent no-op job failed during Docker image preparation with a Windows Buildx file lock. It produced no score. The retry completed with the same task digest. Both completed trials had no exceptions. The controls used no paid inference. These runs test packaging and verification. No model was tested through Harbor and no Kaggle-hosted execution is claimed.

## Reproduce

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
