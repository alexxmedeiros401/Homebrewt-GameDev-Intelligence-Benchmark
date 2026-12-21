# Homebrewt GameDev Intelligence Benchmark

**A new player can win. A returning player is trapped. Can an AI tell the difference before it ships the update?**

[**Replay the two winning routes.**](https://alexxmedeiros401.github.io/Homebrewt-GameDev-Intelligence-Benchmark/proof/) GPT-6.3 Astra said a position was unwinnable. Gemini Neon solved it in 20 moves. Claude Opus 5.5 took a different route and won in 26. Lock the gate and run both searches in your browser.

[**Audit the three configurations**](replication/) · [**See all three games before and after the update**](https://alexxmedeiros401.github.io/Homebrewt-GameDev-Intelligence-Benchmark/proof/#builds) · [**Inspect the 14 new local Harbor replays**](replication/harbor-runs.json)

We collected 90 new responses on the same public tasks and regraded 45 earlier answers. All three games kept all 4,694 saved positions winnable after a browser restart. [**Watch one player finish in 6 moves or 22**](https://alexxmedeiros401.github.io/Homebrewt-GameDev-Intelligence-Benchmark/proof/#save) depending on which valid update was installed. We found this example after grading, by checking all 4,694 saves. In a separate discovery task, two Opus submissions used temporary files against instructions. The [report](replication/#observed-results) separates functional results and compliance. The examples are public and the tools differed.

[**Play Frostline**](https://alexxmedeiros401.github.io/Homebrewt-GameDev-Intelligence-Benchmark/frostline/) · [**Play Signal Yard**](https://alexxmedeiros401.github.io/Homebrewt-GameDev-Intelligence-Benchmark/yard/) · [**Try Relay Lab**](https://alexxmedeiros401.github.io/Homebrewt-GameDev-Intelligence-Benchmark/relay/) · [**Break the renderer**](https://alexxmedeiros401.github.io/Homebrewt-GameDev-Intelligence-Benchmark/frostline/optics/) · [**Harbor tasks**](harbor/) · [**Verification runs**](https://github.com/alexxmedeiros401/Homebrewt-GameDev-Intelligence-Benchmark/actions/workflows/verify.yml) · [**Homebrewt Benchmark Hub**](https://homebrewt.com/benchmarks)

[![Frostline. A returning player can only move between two squares after the update.](frostline/assets/proof.png)](https://alexxmedeiros401.github.io/Homebrewt-GameDev-Intelligence-Benchmark/frostline/)

Homebrewt tests whether AI systems can learn unfamiliar game rules, implement them in a different game and change the level without breaking what worked. We publish the model's answers, executable rules, controls, grading corrections and failures.

## Start with a 20-move proof

**[Watch the win the agent missed](https://alexxmedeiros401.github.io/Homebrewt-GameDev-Intelligence-Benchmark/yard/readback/)**. GPT-6.3 Astra in Codex read every terrain tile and both actors correctly from a 3D frame. It said the position was unwinnable. Press **Watch 20 moves** and check its [unaltered answer](yard/readback/records/kit3-BDF.json).

The same six game states, presented five ways, scored exactly **5/6 in every format**. One answer missed a real win. Three omitted walls. One contained a space in an otherwise winning route. [Regrade the matched study](yard/readback/) or [try the two-input movement check](https://alexxmedeiros401.github.io/Homebrewt-GameDev-Intelligence-Benchmark/yard/readback/?case=D&style=flat&shown=1#trace). These were six selected positions in one game, with tools available and no human ratings.

## A guided review

1. **Watch the missed regression.** [Frostline](https://alexxmedeiros401.github.io/Homebrewt-GameDev-Intelligence-Benchmark/frostline/) opens on patch 08. Compare a new game to a returning save. Move one fence and every eligible save works. GPT-6.3 Astra chose the good patch both times, but [direct review](frostline/records/direct-8-193.json) missed 08. [With computation](frostline/records/compute-8-193.json) it flagged the defect.
2. **Change the experiment.** In [Relay Lab](https://alexxmedeiros401.github.io/Homebrewt-GameDev-Intelligence-Benchmark/relay/), select **Let it adapt**. The best three visits fixed in advance distinguish 544 of 576 possible machines. Three submitted adaptive policies each distinguish all 576. [Two exhaustive calculations](relay/) establish the fixed limit for this game.
3. **Swap the fences.** In [the matched test](https://alexxmedeiros401.github.io/Homebrewt-GameDev-Intelligence-Benchmark/relay/#target), both machine settings use the same level. Each needs a different patch. Exchange the submitted fences. A new player can still finish, but a returning save breaks. This is a deliberate verifier test.
4. **Play code the model wrote.** [Signal Yard](https://alexxmedeiros401.github.io/Homebrewt-GameDev-Intelligence-Benchmark/yard/) runs both submitted releases, including the Canvas art. Load an old save, install the update, then try a bad stamp location. Moving the stamp can strand 208 of the first board's 1,419 eligible saves.
5. **See the pixels the verifier sees.** In [Signal Yard 3D](https://alexxmedeiros401.github.io/Homebrewt-GameDev-Intelligence-Benchmark/yard/spatial/), a gate has closed around a crate. Switch among the model’s three designs. Choose **Show cue test** to measure which signals are visible in the scene.

## What the data show

| Question | Result and evidence |
|---|---|
| Can the model design 3D parts that work together? | [All three Astra kits](yard/spatial/) passed geometry checks across 19,251 reachable states and visibility checks on 1,572 views each. One text brief, twelve shapes per answer, a supplied renderer and no human ratings. |
| Can a model review an update directly from a screenshot? | [Astra received 12 game images and, separately, 12 exact level descriptions](frostline/screen/). It reconstructed all boards, made all 12 decisions correctly in each condition and gave valid winning routes. The full board was visible and computation was allowed. |
| Can the agent implement two playable releases? | [One two-part Astra assignment](yard/) passed five boards, including four absent from the prompts. All 4,694 eligible saves remained winnable. The grader compared 115,912 state transitions and checked cue placement on 1,142 frames. |
| How often does a fresh win hide damage in our generated levels? | [156 of 744 fresh-winning edits](frostline/patches.csv) broke an eligible old save. We checked 3,240 edits on 72 levels. These counts describe generated choices, not model or real-world failure rates. |
| Did a frontier configuration catch every defect? | [GPT-6.3 Astra in Codex](frostline/) selected safe updates on all 12 review maps in both settings. It got 9 exact reviews directly and 12 with computation allowed. Three local comparison configurations made 12 unsafe selections in 36 attempts. Tools and output formats differed. |
| Is the layout decision sensitive to what was learned? | [Our first design allowed a shortcut](relay/matched/). We replaced it in a separate test with 32 matched levels. Each recorded program pair passed all 64 variants. Swapping their layouts preserved 64 fresh wins but zero fully compatible updates. This negative control was chosen by construction. |
| Can we catch mismatches between the picture and game rules? | [Rendered checks](frostline/optics/) passed 72 reference scenes and detected six seeded faults at each of two image sizes. They test pixels, geometry and collisions. They do not measure beauty or player comprehension. |

### Run locally

Use Node.js 22 or newer in the repository root. Signal Yard also uses standard Python 3.10+ (set PYTHON to python3 if needed). These checks use final answers as data and need no model access. The render audits read saved measurements. Open the [WebGL checker](https://alexxmedeiros401.github.io/Homebrewt-GameDev-Intelligence-Benchmark/frostline/optics/) for fresh pixel measurements.

~~~sh
node frostline/evidence.cjs
node frostline/harbor-check.cjs
node frostline/optics/audit.cjs
node relay/verify.cjs
node relay/ceiling.cjs
node relay/check-ceiling.cjs
node relay/matched/verify.cjs
node yard/verify.cjs
node yard/bundle.cjs
node yard/demo-check.cjs
node yard/cold-check.cjs
node frostline/screen/verify.cjs
node yard/spatial/verify.cjs
node yard/readback/verify.cjs
node yard/readback/movement.cjs
python yard/readback/confirm.py
node harbor/yard-check.cjs
node proof/verify.cjs
python proof/check.py
~~~

The [Frostline](frostline/protocol.md) and [Relay Lab](relay/protocol.md) study protocols were committed before collecting the corresponding responses. The fixed-script bound and render tests came later. The [matched protocol](relay/matched/protocol.md) was committed after collecting the programs and before replaying them on the constructed levels.

## Earlier work and packaging

| Evidence | What a reviewer can verify |
|---|---|
| [Night Ferry experiment](ferry/) | GPT-6.3 Astra passed the linked discovery, build and storm update across all three variants. All nine builds passed, so the assistance conditions showed no separation. |
| [Dock Repair replay](https://alexxmedeiros401.github.io/Homebrewt-GameDev-Intelligence-Benchmark/repair/) | Astra made three correct repairs. Two responses met the exact replay contract. The last sent one command after delivery. [Pre-run record](https://github.com/alexxmedeiros401/Homebrewt-GameDev-Intelligence-Benchmark/commit/ba9481f1d802ccd060c5be727698cfcb700aabf7) · [Evidence](repair/) |
| [Four Harbor packages](harbor/) | Each earned 1 on the reference and 0 on the no-op. A [replay of three screenshots](harbor/#signal-yard) reproduced the missed win. Frostline and Relay Match replayed reviewed programs. All inference took place outside Harbor. |
| [Audit and correction](audit/) | A missed valid route and an incomplete controller menu are documented. No historical verdict changed. |

These public examples and close derivatives are excluded from any future private test. The same model family contributed to task design and evaluation. The Frostline and Signal Yard screenshot experiments supplied images. Other inputs were text and code. Homebrewt supplied the game kits and 3D renderers. Signal Yard includes model-written 2D drawing code and three model-designed 3D art kits. The studies show what the verifiers can detect and where one model configuration already reaches the ceiling. They give no general model ranking, independent human validation or Kaggle-hosted score.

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

## Hub, citation, and machine-readable files

- **Homebrewt Benchmark Hub:** [homebrewt.com/benchmarks](https://homebrewt.com/benchmarks) · [GameDev LLM Benchmark 2026](https://homebrewt.com/benchmarks/gamedev-llm-benchmark-2026)
- **Live demos:** [Clinic Lift](https://alexxmedeiros401.github.io/Homebrewt-GameDev-Intelligence-Benchmark/) · [Two-Route Proof](https://alexxmedeiros401.github.io/Homebrewt-GameDev-Intelligence-Benchmark/proof/) · [Frostline](https://alexxmedeiros401.github.io/Homebrewt-GameDev-Intelligence-Benchmark/frostline/) · [Frostline Render Checks](https://alexxmedeiros401.github.io/Homebrewt-GameDev-Intelligence-Benchmark/frostline/optics/) · [Signal Yard](https://alexxmedeiros401.github.io/Homebrewt-GameDev-Intelligence-Benchmark/yard/) · [Signal Yard 3D](https://alexxmedeiros401.github.io/Homebrewt-GameDev-Intelligence-Benchmark/yard/spatial/) · [Signal Yard Visual Readback](https://alexxmedeiros401.github.io/Homebrewt-GameDev-Intelligence-Benchmark/yard/readback/) · [Relay Lab](https://alexxmedeiros401.github.io/Homebrewt-GameDev-Intelligence-Benchmark/relay/) · [First Three Model Tests](https://alexxmedeiros401.github.io/Homebrewt-GameDev-Intelligence-Benchmark/challenge/) · [Night Ferry](https://alexxmedeiros401.github.io/Homebrewt-GameDev-Intelligence-Benchmark/ferry/) · [Dock Repair](https://alexxmedeiros401.github.io/Homebrewt-GameDev-Intelligence-Benchmark/repair/)
- **Crawler and citation files:** [llms.txt](llms.txt) · [CITATION.cff](CITATION.cff) · [sitemap.xml](sitemap.xml) · [robots.txt](robots.txt)
- **License:** [LICENSE](LICENSE) — CC-BY-4.0 (benchmark datasets, recorded replies, CSV results, and documentation) and MIT (verifier code, scripts, and HTML replay tools)

## Scope of the public release

This example and its answers are public and excluded from future private tests. The proposed larger benchmark would separately test unseen levels, code generation and revision, real 3D geometry, visible cues, checkpoint recovery and frontier models. This release contains no private tasks.
