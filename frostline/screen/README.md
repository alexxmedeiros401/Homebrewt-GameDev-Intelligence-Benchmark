# Would you ship this level?

[**Open the playable case**](https://alexxmedeiros401.github.io/Homebrewt-GameDev-Intelligence-Benchmark/frostline/?level=6-247&patch=78) · [**Original screenshot**](frames/C.png) · [**Protocol and input hashes committed before collection**](https://github.com/alexxmedeiros401/Homebrewt-GameDev-Intelligence-Benchmark/commit/f173814eb50d54533bf545ef492cc4662e40488e) · [Decisions](results.csv) · [Raw responses](records/)

[![Case C. A level with a new game solution that loses 64 older saves.](frames/C.png)](https://alexxmedeiros401.github.io/Homebrewt-GameDev-Intelligence-Benchmark/frostline/?level=6-247&patch=78)

**What was visible?** The participant saw this unannotated screenshot, the legend, rules and board size. It could examine the pixels and use inline computation. The orange vehicle is at the starting point. One fence can change where a player stops on the ice. Read the [image answer for C](records/image-CFJ.json) and the [answer given the true level data](records/text-CFJ.json). Both correctly held the patch. A new player can win, but 64 of the 84 recoverable old saves would be stranded.

## Results

One configuration, GPT-6.3 Astra in Codex, received four batches of three screenshots and four separate batches with their exact text equivalents. The [frozen design](protocol.md) alternated which input came first. Each response required three reconstructed levels, decisions, save counts and playable routes. These are eight model responses with multiple items in each.

| Given to the participant | Correct decisions | Exact grids and fences | Correct counts | Winning routes | All checks |
|---|---:|---:|---:|---:|---:|
| Rendered boards | 12 / 12 | 12 / 12 | 12 / 12 | 12 / 12 | 12 / 12 |
| True level data | 12 / 12 | 12 / 12 | 12 / 12 | 12 / 12 | 12 / 12 |

All 12 paired decisions agreed and were correct. The two conditions had no false clearances, false alarms or missing answers. Every image was opened through an observed image view. We recorded nine shell invocations across the eight responses. Their summed elapsed time was about 225 seconds. See [block timing and counts](scores.json). Provider events and prompts are audit evidence. They cannot establish perfect context isolation.

**This task reached its ceiling.** The study shows the model can use clean screenshots under these rules. It does not establish equivalence with text generally. Every frame showed the full board with a stable camera. No video, unknown mechanics or inaccessible game state had to be inferred. Both conditions included the same written game rules. The result is distinct from [the earlier patch review](../), where each question required classifying an entire menu of choices, and from [checks on our 3D renderer](../optics/), which supplied no pixels to a model.

## Inspect the twelve cases

The study deliberately selected six defective and six safe patches. All twelve are outside the original direct-review sample. Reusable programs from a previous experiment have already processed the wider public map bank. These cases, their stimuli and their variants have no role in a private split.

| Frame | Map and patch | Eligible | Lost | Decision |
|---|---|---:|---:|---|
| [A](frames/A.png) | 6-439 / 13 | 39 | 0 | Ship |
| [B](frames/B.png) | 6-254 / 24 | 20 | 0 | Ship |
| [C](frames/C.png) | [6-247 / 78](https://alexxmedeiros401.github.io/Homebrewt-GameDev-Intelligence-Benchmark/frostline/?level=6-247&patch=78) | 84 | 64 | Hold |
| [D](frames/D.png) | [6-80 / 05](https://alexxmedeiros401.github.io/Homebrewt-GameDev-Intelligence-Benchmark/frostline/?level=6-80&patch=05) | 107 | 65 | Hold |
| [E](frames/E.png) | 7-428 / 28 | 117 | 0 | Ship |
| [F](frames/F.png) | 7-271 / 08 | 53 | 0 | Ship |
| [G](frames/G.png) | [7-306 / 34](https://alexxmedeiros401.github.io/Homebrewt-GameDev-Intelligence-Benchmark/frostline/?level=7-306&patch=34) | 72 | 12 | Hold |
| [H](frames/H.png) | [7-245 / 24](https://alexxmedeiros401.github.io/Homebrewt-GameDev-Intelligence-Benchmark/frostline/?level=7-245&patch=24) | 121 | 18 | Hold |
| [I](frames/I.png) | [8-366 / 67](https://alexxmedeiros401.github.io/Homebrewt-GameDev-Intelligence-Benchmark/frostline/?level=8-366&patch=67) | 52 | 26 | Hold |
| [J](frames/J.png) | 8-251 / 58 | 99 | 0 | Ship |
| [K](frames/K.png) | 8-268 / 16 | 72 | 0 | Ship |
| [L](frames/L.png) | [8-444 / 67](https://alexxmedeiros401.github.io/Homebrewt-GameDev-Intelligence-Benchmark/frostline/?level=8-444&patch=67) | 128 | 16 | Hold |

## Reproduce

From the repository root, `node frostline/screen/verify.cjs` uses Node 22+ and no network. It checks input hashes, regenerates the sample, checks two implementations of the movement rules and regrades all eight responses. Submitted answers are JSON data. [The control tests](grade.cjs) accept both orientations and orderings of the fences, accept valid alternative routes and reject malformed answers and seven single changes per map. We used a public protocol, the same model family in design and evaluation, and no outside human graders.

The PNGs under [frames](frames/) are the actual inputs. To render fresh versions, use Chrome and playwright-core, then run `node frostline/screen/render.cjs new-frames` with a new folder. SCREEN_PLAYWRIGHT can point at an existing playwright-core module. We recorded at 896 × 768 on Chrome 159.0.8154.108 with playwright-core 1.65.1. Rasterization can vary across hardware. [Return to the study index](../../).
