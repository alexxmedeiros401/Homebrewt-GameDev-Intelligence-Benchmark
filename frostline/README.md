# Frostline

**[Replay the mistake](https://alexxmedeiros401.github.io/Homebrewt-GameDev-Intelligence-Benchmark/frostline/)** · [Test the rendered game](https://alexxmedeiros401.github.io/Homebrewt-GameDev-Intelligence-Benchmark/frostline/optics/) · [Protocol before inference](https://github.com/alexxmedeiros401/Homebrewt-GameDev-Intelligence-Benchmark/commit/ff4c28656c6f53bbb77396f203446164eca5672c) · [All model replies](records/) · [All edits](patches.csv)

An AI release engineer reviews an ice game. The update adds a tower and two fences. Every candidate in the review has a verified win for a new player. Which one should ship? Which alternatives strand a player returning to an old save?

[![The stranded snowcat and the two reachable squares](assets/proof.png)](https://alexxmedeiros401.github.io/Homebrewt-GameDev-Intelligence-Benchmark/frostline/)

## A specific mistake

Map **8-193** has two unsafe choices, 01 and 08. In [direct review](records/direct-8-193.json) GPT-6.3 Astra chose 02 and rejected only 01. [With computation allowed](records/compute-8-193.json) it chose 02 again and rejected both. **The model chose a safe update twice. It missed a different unsafe update in the first review.**

Try 08. Down, left, up, down, right, up, left wins from scratch. In the original game move down, right, up and save. The player has already spent a brake. Install the update. Two squares remain reachable, neither a way home. Four of 21 eligible saves fail. Moving one fence to form 02 preserves all 21.

For an actual unsafe selection, [load map 7-45 and patch 89](https://alexxmedeiros401.github.io/Homebrewt-GameDev-Intelligence-Benchmark/frostline/?level=7-45&patch=89). The [Mannix Llama configuration](records/llama-7-45.json) chose 89. A new player can win. Three of 32 old saves cannot.

## What a fresh playthrough misses

| Unit | Count |
|---|---:|
| Generated maps meeting the specified conditions | 72 |
| Unique eligible old states within those maps | 5,711 |
| Two-fence edits tested, 45 per map | 3,240 |
| Edits permitting a fresh win | 744 |
| Fresh-winning edits that break one or more eligible saves | 156 |
| Fresh-winning edits preserving every eligible save | 588 |
| Maps with at least one such regression | 39 |

**156 / 744 = 21.0%** of fresh-winning edits in these generated sets break at least one old save. This statistic measures candidate edits. It is not an AI failure rate or a claim about real player frequency. There are 3,828 broken edit–save combinations among 64,871 exposures. Saves repeat across edits.

We generated 24 maps each at sizes 6, 7 and 8. The old puzzle must be solvable with ten or more eligible saves. The new one needs a fence to be solvable and admits a successful two-fence update. Nothing requires a faulty choice. We saw these map statistics before collecting model answers. The [protocol](protocol.md) describes a discarded stop-pad prototype and a scoring bug corrected before collection.

## Paired review

We deliberately selected nine regression maps and three controls. They present 124 fresh-winning candidates, including 27 unsafe ones. There is a single answer per level and setting. Pass requires a safe ship decision and the complete rejection set.

| Configuration | Safe ship | Exact list | Both | Missed unsafe / 27 | Rejected safe / 97 |
|---|---:|---:|---:|---:|---:|
| GPT-6.3 Astra in Codex, direct | 12/12 | 9/12 | 9/12 | 1 | 6 |
| Same, computation allowed | 12/12 | 12/12 | 12/12 | 0 | 0 |
| Phi-4 Mini 3.8B | 7/12 | 3/12 | 3/12 | 5 | 90 |
| Qwen2.5-Coder 7B | 7/12 | 3/12 | 3/12 | 5 | 89 |
| Mannix Llama 3.1 8B variant | 10/12 | 1/12 | 1/12 | 2 | 87 |

Nine paired answers passed in both conditions. Three passed only when computation was allowed. None moved the other way. We observed shell activity on 11 of 12 computation-allowed turns and none of the direct turns. There is one sampled response per cell. The design cannot establish the size of a general tool effect.

The local runs used different runtimes and candidate-constrained JSON. Their tendency to reject most choices matters when interpreting missed bugs. One Llama response rejected its own ship choice. The [adapter](local.py) specifies digests and settings, including the exact modified Llama checkpoint. These runs are diagnostics. They do not support a cross-provider ranking.

[Decision CSV](results.csv) · [Aggregate and individual scores](scores.json) · [Model prompts and parsing](trial.cjs)

## What changes if the model sees the game?

In a [separate screenshot study](screen/) we supplied 12 new cases from the public bank. Each showed just one update. GPT-6.3 Astra cleared all twelve decisions and supporting checks from actual images and also with exact level data. Computation was allowed in both conditions. These were much narrower questions than the menu reviews above. No claim of general visual reliability follows.

## Can a program do the whole review?

Three new Codex responses each supplied one reusable function without seeing the evaluation boards in its prompt. We inspected the functions before replaying them separately inside [Harbor](../harbor/). Each got 72/72, including all 60 maps outside the paired review. All three outputs agreed with the reference even though their source hashes differ. This task is saturated for these submissions.

The [recorded Harbor submissions](../harbor/frostline-validation.json) were graded in separate local verifier environments. We also tested a second valid answer and seven invalid ones. The first infrastructure attempt at an oracle run stopped on a shell warning before a verdict. Its replacement and the other four completed trials are included. The model did not run inside Harbor. There was no Kaggle-hosted run.

## Reproduce

Use Node.js 22 or newer from the repository root. These commands read final answers as data, with no model calls or execution of submitted code.

~~~sh
node frostline/evidence.cjs
node frostline/harbor-check.cjs
node frostline/optics/audit.cjs
~~~

The first command checks the frozen files, enumerates the maps again and compares two movement implementations down to the identity of lost saves. One follows glides from reachable states. The other constructs a graph from all valid positions and inventories. A winning path is a witness. Exhausting the reachable states without finding the goal certifies a lost save under these finite rules. The [render checks](optics/) are a separate post-study engineering test. Their Node command checks stored measurements. Open the interactive page to rerender.

The game and renderer are supplied. In the original review and programming trials the model acted on text and wrote code. The screenshot follow-up supplied game frames. The same model family contributed to both study development and participation. Fresh contexts and tool limits were requested. There was no controlled model lab. Both movement implementations used model assistance. No independent human review has occurred. These examples and their close derivatives are public development material.

The self-contained viewer uses [Three.js](assets/three-license.txt) and [Inter](assets/inter-license.txt) and [Space Grotesk](assets/spacegrotesk-license.txt). The bundled runtime is reproducible via [bundle.cjs](bundle.cjs). The 2D fallback supports play without WebGL 2.
