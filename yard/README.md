# Signal Yard

**[Play both releases](https://alexxmedeiros401.github.io/Homebrewt-GameDev-Intelligence-Benchmark/yard/)** · [Recorded results](results.csv) · [Before collection](https://github.com/alexxmedeiros401/Homebrewt-GameDev-Intelligence-Benchmark/commit/e433cf0fc3595361939ce190c65dca7a9bf345f1) · [First reply locked before the update request](https://github.com/alexxmedeiros401/Homebrewt-GameDev-Intelligence-Benchmark/commit/586e81f4a0143660bf087bd36b7d4097f2e8b285)

Can a coding agent change its own game and keep players' progress intact? We ran the two releases back to back. One GPT-6.3 Astra assignment in Codex passed both releases on all five boards. Four boards were absent from the prompts. The evaluation materials were public.

[![Signal Yard with a playable gate, two switches and a crate](proof.png)](https://alexxmedeiros401.github.io/Homebrewt-GameDev-Intelligence-Benchmark/yard/)

## Try to break one save

You can also [play the second release in 3D](https://alexxmedeiros401.github.io/Homebrewt-GameDev-Intelligence-Benchmark/yard/spatial/) and [inspect the three model-made art kits](spatial/). That follow-up is scored separately.

Choose **Try a bad stamp location**. This loads a reachable old save. The crate blocks access to the stamp on tile 47. The player cannot pick it up and cannot finish. Restore the model's choice and select **Watch delivery**. The same position can now finish in 14 moves. The verifier finds the route. The submitted code executes each step and draws the scene.

| Depot 01 | Shortest new game | Previously winnable saves still winnable |
|---|---:|---:|
| Original release | 14 moves | 1,419 eligible |
| Model's choice, tile 10 | 22 moves | 1,419 / 1,419 |
| Our deliberate change, tile 47 | 20 moves | 1,211 / 1,419 |

Both updates add at least four moves. Only one preserves all eligible saves. We introduced tile 47 after scoring to demonstrate the test. The model chose tile 10. The [witness check](demo-check.cjs) verifies this example, including the exact ten moves before the update.

## What the model wrote

The [first response](records/release-1.json) implements the start, movement, gates, pushing and all Canvas art. In a separate request we gave the agent its first answer and the [update brief](records/release-2.json). It added an inspection stamp, chose its location with a program, changed the rules, redrew the game and migrated saves. We supplied a written specification, the boards, a host interface, controls, storage, win detection and the evaluation engine. The agent received no grades or play footage. No command events were observed for either response. Our viewer wraps the submitted functions without changing their code.

| Graded check | Launch | Update |
|---|---:|---:|
| Correct next states for all tested actions | 38,908 / 38,908 | 77,004 / 77,004 |
| Sampled frames with all required color cues on the right tiles | 356 / 356 | 786 / 786 |
| Eligible saves migrated exactly and still winnable | — | 4,694 / 4,694 |
| Boards meeting the entire contract | 5 / 5 | 5 / 5 |

A save is a distinct reachable, unfinished, winnable state other than the starting state. Multiple routes to one state count once. These are generated game states. The five levels and the 115,912 action checks are **one assignment**. The model family also helped design the study. This result measures a tightly specified 2D coding task. It gives no estimate of performance on unrelated games. The marker test measures placement and visibility of prescribed colors. Human readability, vision input, rule discovery and 3D work need separate tests.

## Across a browser restart

We later tested whether the original states could survive an actual process restart. Homebrewt wrote an offline host that keeps a batch of synthetic saves for each board in browser storage. Release 1 replayed a legal sequence to each of the 4,694 positions using the submitted movement code. The host saved them, closed Chrome and reopened the same disposable profile in a second Chrome process. Only the second submission was loaded. It selected the stamp and migrated the states. Every state matched. The verifier supplied a return route per save. Across 92,013 actions, the updated program completed all 4,694 deliveries.

The deliberate tile 47 control has 208 states with no route in the independent graph search. For that control we replayed only the 1,211 routes that exist. The browser proves the successful replays. The graph search establishes impossibility. The storage adapter, serialization and route finder belong to this test. The model wrote movement and migration. We did not connect to a live product, use real player data or test cloud sync. This follow-up does not change the frozen scores.

Three executions produced identical [reports](restart.json). The first finished writing its report, then a path handling error prevented the passive checker from opening it. We corrected the checker, rechecked the first file and repeated the test twice.

## Verify locally

From the repository root, use Node.js 22 or later and Python 3.10+ with the standard library. Set the PYTHON environment variable to python3 if needed.

~~~sh
node yard/verify.cjs
node yard/bundle.cjs
node yard/demo-check.cjs
node yard/cold-check.cjs
~~~

These commands read the [protocol](protocol.md), frozen prompts, source hashes and [browser measurements](measurements/). They regrade the state transitions, migration, choice and frame counts, check the public bundle and test the example above. The [Python implementation](crosscheck.py) and [JavaScript implementation](engine.js) must agree on the transitions, shortest distances and exact lost-save sets across 55 graphs. CI treats the answers as data. It does not run submitted JavaScript or open a browser.

**Optional browser reproduction.** Review the two replies first. Use an isolated, disposable environment without credentials. The recorded browser was Chrome 159.0.8154.108 at 1× scale with playwright-core 1.65.1. Install the matching Chrome and playwright-core in your reproduction environment, or set YARD_PLAYWRIGHT to an existing module path. From the repository root run `node yard/replay.cjs local-yard-replay` with an unused output path. The browser is offline and blocks requests. Compare the ten JSON files against [measurements](measurements/). Our second run reproduced all ten byte for byte on the same machine. Browser versions and rendering backends can affect pixel counts.

To repeat the offline restart test use the same browser prerequisites and `node yard/cold-run.cjs new-private-test-folder`. Use an unused folder outside the repository. The process creates and reopens a fresh test profile inside it. Keep only restart.json for comparison. Never commit browser profiles. See [the host](cold-run.cjs) and [the passive check](cold-check.cjs).

This public exercise and close variants are excluded from future private evaluation. [Return to the benchmark](../).
