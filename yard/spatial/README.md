# Signal Yard in 3D

**[Play the model’s three designs](https://alexxmedeiros401.github.io/Homebrewt-GameDev-Intelligence-Benchmark/yard/spatial/)** · [Design frozen before collection](https://github.com/alexxmedeiros401/Homebrewt-GameDev-Intelligence-Benchmark/tree/d69c49d3a30de8be8ec9bcff45f031ec61c4f6d5/yard/spatial) · [Raw counts](pixels/) · [Results](scores.json)

What should a closed gate look like if a crate is already in the doorway? The switch can flip while a crate is in the gate. In 480 reachable states the red signal must stay visible around the crate. A solid beam through the middle would put the two objects inside each other.

| The model's boxes in the supplied renderer | The same frame in the visibility pass |
|---|---|
| [![An orange crate in the red signal gate, with the worker covering a switch](game.png)](https://alexxmedeiros401.github.io/Homebrewt-GameDev-Intelligence-Benchmark/yard/spatial/) | [![Only pixels belonging to each correctly colored cue remain](cues.png)](https://alexxmedeiros401.github.io/Homebrewt-GameDev-Intelligence-Benchmark/yard/spatial/) |

Switch kits, then choose **Show cue test**. This runs a fresh measurement of the current position from the selected camera. For display, we recolor the object identifiers with the required colors. In the opening view for kit 01 the smallest cue occupies 368 pixels on the recorded device. Select **Watch solution** to play a route supplied by the verifier using the model’s [second-release code](../records/release-2.json).

## What the model did

**Could the model use these signals?** We tested that separately in a [matched comparison of six game positions](../readback/). [Watch a legal win](https://alexxmedeiros401.github.io/Homebrewt-GameDev-Intelligence-Benchmark/yard/readback/) the agent called impossible after reading the 3D board accurately.

We issued the same [text brief](brief.cjs) three times to GPT-6.3 Astra in Codex, requesting fresh context. Each response had to supply all twelve 3D object designs in a constrained JSON format. No files, pictures, preview, tools, feedback, edits or retries were used. We supply the boards, choose objects from state, and render the box geometry, materials, camera, lighting and floor. The game logic was a separate earlier coding assignment. Every kit is shown as received.

| Kit and recorded answer | Shape rules | Non-intersecting positions | Views with all cues | Smallest visible cue |
|---|---|---:|---:|---:|
| [01](records/kit-01.json) | Pass | 19,251 / 19,251 | 1,572 / 1,572 | 75 px |
| [02](records/kit-02.json) | Pass | 19,251 / 19,251 | 1,572 / 1,572 | 142 px |
| [03](records/kit-03.json) | Pass | 19,251 / 19,251 | 1,572 / 1,572 | 400 px |

All three responses passed the same assignment. The 36-pixel threshold was set before collection. Larger areas earn no extra points. We measured 66,628 required object instances per kit across 786 sampled positions and two views. The shape tests cover all reachable positions on the five boards after the update, including migrated saves. The counts describe coverage, not independent model attempts.

**Limits.** The supplied interface and explicit constraints make this a narrow 3D asset task. This model family helped design the study. We observed no tool events on the three answers. We cannot establish isolation from public training data, human legibility, quality of the art, or robustness under other camera angles. The samples and any close derivatives are retired from future private testing.

## Check the checker

Two independently shaped reference kits passed the same tests. A planted solid barrier intersects the crate in all 480 affected positions, and a raised stamp intersects an actor in 274. Covering the worker cue with opaque material hid it in all 1,572 views even though its correct color remained in the design. [Other targeted controls](checks.cjs) cover the barrier, passage, dimensions and switch colors.

From the repository root with Node 22 or newer, run the deterministic checks. No package install, model or browser is needed to regrade the saved measurements.

~~~sh
node yard/spatial/verify.cjs
~~~

For a fresh capture, provide Chrome with WebGL and a local installation of Playwright Core (tested with 1.65.1 and Chrome 159.0.8154.108). Set YARD_PLAYWRIGHT to its module path if it is outside Node’s resolution path. Use a new output directory. Each command creates new files without overwriting earlier captures.

~~~sh
node yard/spatial/render.cjs --controls local-captures
node yard/spatial/render.cjs 01 local-captures
node yard/spatial/render.cjs 02 local-captures
node yard/spatial/render.cjs 03 local-captures
~~~

Consult the [protocol](protocol.md) for the threshold, frame selection, scope and rejection rules. A GPU can disagree on edge pixels. The stored counts came from headless desktop Chrome with an offline context. Mobile-width layouts are browser simulations. No physical handset, human rating or Kaggle-hosted run is claimed. The local renderer uses [Three.js](../../frostline/assets/three-license.txt).
