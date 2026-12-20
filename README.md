# Homebrewt GameDev Intelligence Benchmark

Can an AI discover a rule, implement it in a new game and design a level where a player actually needs it? These runnable prototypes test different parts of that question.

**Start with [Night Ferry](https://alexxmedeiros401.github.io/Homebrewt-GameDev-Intelligence-Benchmark/ferry/).** Replay a crossing, disable the ferry and switch from cargo to staff. The player can walk under a beam that blocks a loaded trolley. The model supplied the controller logic and level configuration. Homebrewt supplied the game kit and renderer.

| Evidence | What a reviewer can verify |
|---|---|
| [Night Ferry experiment](ferry/) | GPT-6.3 Astra passed the linked discovery, build and storm update across all three variants. All nine builds passed, so the assistance conditions showed no separation. |
| [Dock Repair replay](https://alexxmedeiros401.github.io/Homebrewt-GameDev-Intelligence-Benchmark/repair/) | Astra made three correct repairs. Two responses met the exact replay contract. The last sent one command after delivery. [Pre-run record](https://github.com/alexxmedeiros401/Homebrewt-GameDev-Intelligence-Benchmark/commit/ba9481f1d802ccd060c5be727698cfcb700aabf7) · [Evidence](repair/) |
| [Harbor task and validation](harbor/) | A two-release game-maintenance task ran in local Docker. Reference agent reward 1, no-op reward 0. The model trials below ran separately. |
| [Audit and correction](audit/) | A missed valid route and an incomplete controller menu are documented. No historical verdict changed. |

The current demonstrations are public examples only. All prompts, solutions, layouts and variants here are excluded from future private tests. The same model family contributed to task design and some runs. These results demonstrate a method and a difficulty ceiling. They cannot justify broad claims about production game development.

## First three model tests

[Explore the results and recorded answers](https://alexxmedeiros401.github.io/Homebrewt-GameDev-Intelligence-Benchmark/challenge/) · [Method and limitations](challenge/README.md) · [Results CSV](challenge/results.csv)

We tested four configurations on the same three interactive, coding and spatial tasks. GPT-6.3 Astra in Codex passed all three on the first attempt. The most informative result came from the Llama variant. It identified all four hidden switch effects but failed to predict a complete sequence in any of the three rewired rooms.

| Model | Exact rooms | Code v1 | Code v2 | Quarry | Tasks passed |
|---|---:|---:|---:|---|---:|
| GPT-6.3 Astra | 3/3 | 88/88 | 696/696 | Pass | 3/3 |
| Mannix Llama 3.1 8B | 0/3 | 59/88 | 263/696 | Invalid submission | 0/3 |
| Phi-4 Mini 3.8B | 0/3 | 24/88 | 51/696 | Invalid submission | 0/3 |
| Qwen2.5-Coder 7B | 0/3 | 83/88 | 528/696 | Invalid submission | 0/3 |

There was one attempt per task per configuration. Both code releases count as one task. An invalid layout fails the task before geometry is measured. The [pre-run fingerprints](https://github.com/alexxmedeiros401/Homebrewt-GameDev-Intelligence-Benchmark/commit/75c5a127cbb25475d1b78dca20de9a79f1fb0946) and [all 24 replies](challenge/records) are available for review.

Run `node challenge/verify.cjs` to reproduce the scores from the recorded artifacts.

## Clinic Lift

**Clinic Lift · Working example 01** &nbsp; [Try the interactive replay](https://alexxmedeiros401.github.io/Homebrewt-GameDev-Intelligence-Benchmark/) · [Inspect all 27 submissions](results.csv) · [Read the verifier](lab.js)

A courier needs to bring medicine to a hilltop clinic. Staff must be able to walk up a service ramp during a power cut, but the medicine trolley must need the lift. An AI chose a working controller and a ramp wide enough to skip the puzzle entirely.

**Try it in 30 seconds.** [Launch the demo](https://alexxmedeiros401.github.io/Homebrewt-GameDev-Intelligence-Benchmark/) or download [index.html](index.html) and open it offline. The file includes the artwork, all records and the evaluator.

1. Click **Replay shortcut**. Watch the trolley reach the clinic with the lift disabled.
2. Click **Try 120 cm ramp**. The same exhaustive search can no longer deliver the medicine. Staff can still get through.
3. Click **Restore power**, then **Replay win**. The corrected level takes five moves. This edit never replaces the original model record.

[![The clinic lift with power cut and a failing ramp check](replay.png)](https://alexxmedeiros401.github.io/Homebrewt-GameDev-Intelligence-Benchmark/)

## What a simple win check would have missed

Three local models produced **27 level configurations for one task**. All 27 allowed delivery. Only **15 passed the five build checks**. Twelve would have been accepted by a grader that checked delivery alone. Eight configurations used the wrong switch logic, three blocked staff, two let cargo bypass the lift and one exceeded the site width. Faults overlap.

The model selected a Boolean controller and dimensions from a fixed menu. The engine, action rules, rendered illustrations and verifier were supplied. This measures constrained configuration and rule prediction. It does not establish free-form game coding ability or performance in a continuous 3D environment.

| Example | What to inspect | Why it matters |
|---|---|---|
| Mannix Llama, seed 91, B | Correct switch logic, 240 cm ramp. Load and take the ramp with the power off. | Tests whether the mechanic is necessary. |
| Phi, seed 17, B | Both lights on permit a ride. Delivery takes four moves. | A power cut alone misses this controller bug. |
| Qwen, seed 43, B | The 80 cm ramp blocks staff. The medicine still arrives by lift. | A solvable level can violate a requirement for another user. |
| Qwen, seed 17, A | The note predicts 0000. The builder still selects the correct controller and dimensions. | A successful artifact cannot establish that the model learned the rule. |

## Design and recorded attempts

Each model ran on seeds 17, 43 and 91. The model could toggle one of two switches four times, observing only text. It then committed to bridge predictions for inputs 00, 01, 10 and 11. The correct table is 0110. A fresh context received one of three inputs. The order was shuffled by seed. No builder saw another build or its score.

- **A, model note.** Use the committed prediction to select the controller and dimensions. Full credit requires the prediction and the build to pass.
- **B, supplied rule.** Receive 0110 and select the controller and dimensions. Credit requires a passing build.
- **C, supplied controller.** Receive a locked, working controller and select the dimensions. Credit requires a passing build.

| Local model | Exact predictions | A build only | A full task | B rule supplied | C controller supplied |
|---|---:|---:|---:|---:|---:|
| [Mannix Llama 3.1 8B community variant](runs.json) | 0/3 | 3/3 | 0/3 | 2/3 | 2/3 |
| [Phi-4 Mini 3.8B](phi.json) | 0/3 | 0/3 | 0/3 | 0/3 | 2/3 |
| [Qwen2.5-Coder 7B](qwen.json) | 0/3 | 1/3 | 0/3 | 2/3 | 3/3 |

The 15 passing builds include four from A whose predictions failed. Those four lose credit for the full task. These are exploratory repeats on a tiny public puzzle. The different conditions change the assistance and the work required. No ranking, population estimate or causal claim follows from these counts.

**We checked our own measurement.** After observing 0/9 exact prediction tables, we reused the same nine histories and requested separate UP or DOWN fields. [Three of nine](probe.json) now matched. Two of those three histories only tested switch A. The follow-up changed wording and output structure together. It is reported separately. It never changes the original scores. A larger pilot should counterbalance answer formats, require informative experiments and test predictions on unseen rooms.

## Verify offline

With Node.js 22 or newer, run the following from this directory. No packages, account, network access or model weights are needed.

~~~sh
node check.cjs
node build.cjs --check
~~~

The second command verifies that the replay and [CSV](results.csv) match the source files. Run `node build.cjs` to regenerate them. The [viewer source](web) includes the page, interaction logic and pre-rendered state images.

The [audit](check.cjs) replays 72 recorded responses and nine separate diagnostic replies. It checks the observations, notes, per-condition inputs, selected values and recorded file hashes. It checks two passing configurations and seven fault controls, repeats verdicts and tests the entire menu of 10 gates × 4 shaft widths × 4 ramp widths against a second, closed-form calculation. Two configurations satisfy the brief. The controls and exhaustive tests add zero model attempts.

The [game and grader](lab.js) use a finite graph. Loading at the dock turns on B. Switch A starts on. Toggle A at the dock, board the cabin, return to the dock, ride if powered and clear, exit to deliver, or use a sufficiently wide ramp. The model cannot edit the transition system. The supplied controller opens exactly when the lights differ.

1. Check the gate on all four inputs, including combinations absent from a winning route.
2. A 200 cm load needs 10 cm clearance per side. The shaft must fit within 250 cm.
3. Staff need at least 90 cm of ramp width.
4. Search all reachable cargo states for a winning path.
5. Cut power and repeat. Reject any route that still wins.

The width tests use numbers. The pictures illustrate state changes and never supply collision evidence. The page runs the same JavaScript verifier as the command line. The shortest wins are computed by the evaluator. They are not model-authored playthroughs.

## Optional fresh inference

The [collector](collect.py) requires Python 3.10+, local Ollama and the exact installed model digest. It sends only loopback requests. It never pulls missing models. Use one model at a time. Fresh sampling can vary by hardware, templates and runtime.

~~~sh
python collect.py new-llama.json llama
node check.cjs new-llama.json
python collect.py new-phi.json phi
node check.cjs new-phi.json
python collect.py new-qwen.json qwen
node check.cjs new-qwen.json
python probe.py new-diagnostic.json
~~~

The last command repeats the exploratory format check on the original observations using all three installed models. Ollama 0.40.22, temperature 0.4, a 4,096-token context and constrained JSON were used. The logs contain exact tags, digests, schemas, prompts and raw model returns. The Mannix model is the modified variant tagged **mannix/llama3.1-8b-abliterated:q5_K_M**. Results cannot be attributed to the standard Meta release. The other tags are **phi4-mini:3.8b** and **qwen2.5-coder:7b**. No model weights are distributed here.

## Scope of the public release

This example and its answers are public and excluded from future private tests. The proposed larger benchmark would separately test unseen levels, code generation and revision, real 3D geometry, visible cues, checkpoint recovery and frontier models. This release contains no private tasks.
