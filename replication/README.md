# Can a second agent find the win?

[Replay the two answers](https://alexxmedeiros401.github.io/Homebrewt-GameDev-Intelligence-Benchmark/proof/) · [Compare the games](https://alexxmedeiros401.github.io/Homebrewt-GameDev-Intelligence-Benchmark/proof/#builds) · [Decisions](decisions.csv) · [Programs](programs.csv) · [Scores](scores.json) · [Local Harbor reports](harbor-runs.json)

We asked Gemini Neon and Claude Opus 5.5 to take the same public tests as GPT-6.3 Astra. **Both found a win on a board Astra had declared impossible.** One pushed the crate first. The other collected a stamp before moving the crate. The evaluator plays each route to completion. It accepts both.

Every reusable program passed. But would the player feel the same difference? [Load the same game under two updates](https://alexxmedeiros401.github.io/Homebrewt-GameDev-Intelligence-Benchmark/proof/#save) and jump to move six. In one, the player is done. In the other, they still have sixteen moves to go.

## Observed results

**Functional grades and collection rules.** The table measures the submitted answers. Two Opus discovery sessions used temporary work files despite the inline-only instruction. Their programs passed the functional tests. Both sessions are excluded from the inline-only analysis below. All responses are retained. [Procedure audit](procedure.json)

| Unit of observation | GPT-6.3 Astra | Gemini Neon | Claude Opus 5.5 |
|---|---:|---:|---:|
| Complete patch reviews, direct | 9/12 | 12/12 | 12/12 |
| Complete patch reviews, computation allowed | 12/12 | 12/12 | 12/12 |
| Correct state and advice, screenshots | 20/24 | 24/24 | 24/24 |
| Correct state and advice, exact text | 5/6 | 6/6 | 6/6 |
| Review programs passing all 72 levels | 3/3 | 3/3 | 3/3 |
| Program pairs solving all 64 updates, functional replay only | 3/3 | 3/3 | 3/3 |
| Signal Yard boards passing both releases | 5/5 | 5/5 | 5/5 |
| Eligible saves preserved and still winnable | 4,694/4,694 | 4,694/4,694 | 4,694/4,694 |

There are **45 responses per configuration**. We collected 90 new responses and regraded 45 archived ones. Each configuration gave 24 patch reviews, ten three-position answers, three review programs, three discovery policies, three builders and two linked game releases. The same six Signal Yard positions appear in four image formats and one text format. The program tests use many settings per answer. Neither positions, program executions nor saves count as additional independent model trials. We report no overall rank.

**Sensitivity to procedure.** The Opus learner in L02 saved a local solution for testing. L03 saved an intermediate tree and used local solution and test files. Those actions broke the instruction to use only inline development. Counting each breach as an unsuccessful attempt gives Opus 1/3 fully compliant successes on the discovery and transfer pairs. Its remaining pair passed 64/64. All three Neon pairs passed without an observed work-file violation. T03 also requested the status of a local computation. Excluding that pair as well leaves two Neon pairs, both passing. Inference logs cannot prove isolation. The historical collection lacks an equivalent event audit. These qualifications concern the discovery and transfer experiment only.

### One position, three decisions

The [original input](../yard/readback/images/kit3/B.png) contains 63 terrain tiles, a worker at 23 and a crate at 31. Each answer to packet V08 reproduced all of them. The gate underneath the crate is closed.

| Response for B | First crate push | Stamp acquired | Result |
|---|---:|---:|---|
| [Astra](../yard/readback/records/kit3-BDF.json) | — | — | Said no win existed |
| [Neon](answers/neon.json) | 4 | 9 | Delivered in 20 moves |
| [Opus](answers/opus.json) | 20 | 9 | Delivered in 26 moves |

A search of 5,312 reachable states establishes the 20-move minimum. Locking the gate leaves 220 states and no way to win. This last result is a [verifier control](../proof/), never shown to a participant. The [earlier study](../yard/readback/) explains why five unsuccessful items in Astra's 30 decisions include three map errors and a space in an otherwise winning route. We kept the strict grade.

### What the other tests establish

- **Frostline.** A full review requires both a safe choice and the exact set of dangerous alternatives. Every system chose safely in both conditions. [One direct answer](../frostline/records/direct-8-193.json) missed an alternative that strands four of 21 saves. The [computation condition](../frostline/records/compute-8-193.json) caught it. We tested the reusable solutions on all 72 levels, including the 12 previously selected for individual review.
- **Relay Match.** Each of nine policies identified all 576 possible machines within three visits, and again with four allowed. A prefix check rejects any policy transcript that would need different next actions after exactly the same observations. Each paired builder produced a compatible update for both machines on each of 32 matched levels.
- **Deliberately break the design.** Exchange the two layout choices for each pair while leaving both controllers in place. Each program pair retains all 64 fresh wins and loses compatibility on all 64 updates. The [matched levels](../relay/matched/) were constructed to test this dependence. Those 64 losses are induced failures, never charged to a model. We preserved the [earlier shortcut](../relay/#first-experiment) that motivated this control.

## Two releases

| GPT-6.3 Astra | Gemini Neon | Claude Opus 5.5 |
|---|---|---|
| ![Astra, updated depot](frames/astra-2.png) | ![Neon, updated depot](frames/neon-2.png) | ![Opus, updated depot](frames/opus-2.png) |
| [Before](frames/astra-1.png) | [Before](frames/neon-1.png) | [Before](frames/opus-1.png) |

For this separate assignment each system received a text brief, wrote movement and drawing code, then received its own first submission plus a change request. Homebrewt supplied the host, inputs and evaluator. An update must install an inspection stamp, add at least four moves to the shortest fresh win and preserve the exact positions and lights of every eligible save. Each such save must still have a winning route. We enumerate reachable, unfinished, winnable old states once per board, excluding the exact starting state.

All programs chose tile 10 on board one and extended its minimum from 14 to 22 moves. On boards four and five Astra chose tiles 25 and 16, while the two later submissions chose 12 and 13. Both sets of designs work. Choices change which game states can be reached, so the coverage counts below can differ.

| Checks passed, out of checks run | Astra | Neon | Opus |
|---|---:|---:|---:|
| Launch actions | 38,908/38,908 | 38,908/38,908 | 38,908/38,908 |
| Update actions | 77,004/77,004 | 77,036/77,036 | 77,036/77,036 |
| Launch frames with all specified color cues | 356/356 | 356/356 | 356/356 |
| Update frames with all specified color cues | 786/786 | 859/859 | 859/859 |

Four of five boards were absent from the coding prompts. Frames sample routes and distinct feature overlaps. The visual checks measure cue placement. They make no aesthetic judgment.

## What a pass can hide

**Exploratory follow-up.** We noticed different valid stamp locations after grading. For every eligible save we then asked how many moves a returning player still needs to win. The results below use the original submissions. No participant received another attempt. The brief required a route to exist for every eligible save, with no requirement to minimize its length. Neither design failed.

| Shortest continuation | Distinct saved positions |
|---|---:|
| Equally long under all three updates | 3,024 |
| Shorter with the shared Neon and Opus choices | 1,492 |
| Shorter with Astra’s choices | 178 |

The first three boards contribute 2,888 ties. On boards four and five the two later programs selected the same tiles. There are two distinct designs to compare. We count one vote per reachable, eligible state, without assuming those states are equally common in real play. This comparison measures moves, with no estimate of seconds, enjoyment or player preferences.

**[Replay the largest gap](https://alexxmedeiros401.github.io/Homebrewt-GameDev-Intelligence-Benchmark/proof/#save).** On board four, play `DDLDDRRULDLURULLLUU` in the original game. Save with the worker at 11, cargo at 28 and both switches lit. The prior solution takes four moves. After migration, collecting the stamp on tile 12 allows a six-move finish. Placing it on tile 25 takes at least 22 moves. This example maximizes the absolute difference, taking the first save in board and enumeration order on a tie. It is deliberately extreme. Both designs also increased fresh-game difficulty as requested, from 21 moves to 25 and 27 respectively.

The [JavaScript check](distance.cjs) reconstructs each reachable prefix, computes minimum routes by breadth-first search and compares every updated action with the corresponding submitted program trace. A [separate coordinate implementation](distances.py) verifies all 18,776 distance entries. Inspect the [per-save table](distance.csv) or the [summary and route strings](distance.json).

We then reran all three **across a browser restart**. In a fresh offline container, a Chromium process played the reachable prefixes using the first release and stored the positions in local storage. After it exited, another process opened the same temporary profile with the update. We checked saved bytes, migrated states and the outcomes of each shortest path. All 4,694 saves per model reached delivery. The paths took 92,013 total moves with Astra and 84,609 each with Neon and Opus. Homebrewt provided storage and selected the input sequences. The models wrote migration and gameplay code. This is a local process test and covers no cloud service. [Restart reports](restarts/) · [Earlier Chrome test with a deliberately bad slot](../yard/#across-a-browser-restart)

**Design implication.** A future assignment could ask the developer to make the game harder for new players while capping the detour for returning ones. We would need to establish feasibility and publish that requirement before scoring. The exploratory comparison leaves every grade above intact.

## Collection and limits

We used [a local plan](protocol.md) and [hashes of the existing inputs](manifest.json) from [7d1240c](https://github.com/alexxmedeiros401/Homebrewt-GameDev-Intelligence-Benchmark/tree/7d1240c8ea07941102f79f0c9d67ec3cf0925a24). The new plan was recorded locally before collection. It has no independent preregistration timestamp. No existing held-out set was used.

| Configuration | Provider and model as reported by the harness | Provenance |
|---|---|---|
| GPT-6.3 Astra | Codex, `gpt-6.3-astra` | Original [Frostline](../frostline/records/), [readback](../yard/readback/records/), [Relay](../relay/records/) and [game](../yard/records/) records |
| Gemini Neon | Antigravity, requested `gemini-4-neon` at high, executed `gemini-4-neon-high` | [45 responses](answers/neon.json) |
| Claude Opus 5.5 | Claude, requested `claude-opus-5-5` at medium, executed `claude-opus-5-5` | [45 responses](answers/opus.json) |

We commissioned one fresh participant session per new response through T3 Code. Each received a one-file delivery instruction. The packet contained the original prompt. For the update we inserted only that participant's launch code into the [original template](../yard/prompt.cjs). Native image views supplied 24 requested screenshots per new configuration. A single prompt read did not count as calculation. The records include final answers, delivery instructions, hashes and event counts. We omit private reasoning, identities and raw tool logs.

Direct reviews allowed no calculations. In the calculation condition Astra and Opus each used a shell on 11 of 12 reviews and Neon on all 12. Commands that failed count against the limit. Across all new responses Neon had 37 failed command events out of 165 and Opus had 3 out of 53. The harness also recorded two background notifications and one task-status check for Neon. No observed command count exceeded its packet's cap. These are instructed boundaries and observable events. Model-side compute, tools, settings and prior exposure can differ. We cannot verify full isolation or compare costs or latency.

Astra also assisted development. The same games and answers were public before the two later runs. Selected fixtures, shared designs, few model responses per program and unavailable independent human ratings limit inference. We exclude these materials and close variants from future private evaluation.

## Reproduction

From the repository root, Node 24 and Python 3.10+ run the following checks offline. They use submissions as data. No credentials or inference calls are needed.

~~~sh
node replication/verify.cjs
node replication/frames.cjs
node replication/harbor-check.cjs
node replication/distance.cjs
python replication/distances.py
node proof/verify.cjs
python proof/check.py
~~~

The first command reconstructs the decision and program tables from the prompts, [answers](answers/) and [traces](traces/). The frame check reads each PNG, verifies its integrity, counts reserved colors in every tile and matches the saved opening frame. The Harbor check uses the packaged graders to recompute all 14 reports from the matching submissions. The reports describe local execution with a separate verifier. No live inference took place inside Harbor. Replaying code checks its behavior and cannot establish compliance during development.

### Optional fresh execution

Inspect [the source](execute.py), [program digests](reviewed.json) and submitted code before running. Only the reviewed public samples are intended for this runner. Never treat the digest list or a JavaScript wrapper as isolation. Docker runs non-root, offline, read-only containers without host mounts. The drawing runner uses Chromium with its inner sandbox disabled inside the container. The image build uses network access for Debian packages. Our local build used chromium-headless-shell 156.0.8078.159. A later package build can change rasterization.

~~~sh
docker pull node:24.16.0-bookworm-slim@sha256:2c87ef9bd3c6a3bd4b472b4bec2ce9d16354b0c574f736c476489d09f560a203
docker build -t hb-yard-eval-7d1240c:local - < replication/Dockerfile
for model in astra neon opus; do
  python replication/execute.py "$model" ./fresh P1 P2 P3 RT1 RT2 RT3 Y1 Y2
done
HB_TRACES=./fresh node replication/verify.cjs
python replication/capture.py ./fresh-frames astra neon opus
node replication/frames.cjs ./fresh-frames
python replication/restart.py ./fresh-restarts astra neon opus
~~~

For Harbor 0.30.0 and Docker, use this separate route from the same repository root in a POSIX shell. The [adapter](recorded.py) checks the hashes of the recorded answers before uploading to the participant container. For V08 it removes only the Markdown fence and surrounding whitespace required to deliver JSON. The two JavaScript tasks use the same submission helpers as the reference packages. The separate verifier receives only data. The five-board browser game uses the runner above.

~~~sh
export PYTHONPATH="$PWD/replication"
cd harbor
for model in Opus Neon; do
  harbor run --path tasks/yard-readback --agent "recorded:${model}_V08"
  for n in 1 2 3; do
    harbor run --path tasks/frostline --agent "recorded:${model}_P${n}"
    harbor run --path tasks/relay-match --agent "recorded:${model}_RT${n}"
  done
done
~~~
