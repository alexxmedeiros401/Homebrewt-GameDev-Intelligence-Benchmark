# Five identical scores, three different mistakes

**[Watch the win the model missed](https://alexxmedeiros401.github.io/Homebrewt-GameDev-Intelligence-Benchmark/yard/readback/)** · [Step through the missing walls](https://alexxmedeiros401.github.io/Homebrewt-GameDev-Intelligence-Benchmark/yard/readback/?case=D&style=flat&shown=1#trace) · [Frozen before collection](https://github.com/alexxmedeiros401/Homebrewt-GameDev-Intelligence-Benchmark/tree/4b0cb3ac1dfb46fe5d26d456f802877c68b45575/yard/readback) · [Answers](records/) · [Scores](results.csv)

In [position B](images/kit3/B.png), GPT-6.3 Astra in Codex recovered every terrain tile, both switch states, the worker and the crate. It [judged the position unwinnable](records/kit3-BDF.json). The shortest delivery takes 20 moves. The same model configuration supplied working routes from other views. Arithmetic and pixel tools were allowed in all visual conditions. The record for this missed win shows three image views and no calculation commands.

| The exact input for kit 3 | The end of the verified route |
|---|---|
| [![Crate in a closed gate](images/kit3/B.png)](https://alexxmedeiros401.github.io/Homebrewt-GameDev-Intelligence-Benchmark/yard/readback/) | [![Crate delivered to the pink bay](win.png)](https://alexxmedeiros401.github.io/Homebrewt-GameDev-Intelligence-Benchmark/yard/readback/) |

The worker is standing on an unlit switch. Step off, step back on, push the crate through the newly opened gate, collect the stamp and push the crate into the delivery bay. Replay **UDLDLLUULRDDRRDRDLLL** with the worker's board coordinates or choose **Watch 20 moves** in the demo. The game uses movement code submitted in a [separate assignment](../records/release-2.json). We found the route with the verifier.

## Exactly what we measured

Every required signal in the [earlier 3D visibility check](../spatial/) met its threshold. We selected six overlapping-object positions from five depots, including three dead ends. We asked the same model to recover the board, decide whether delivery remained possible, and provide one route for every possible delivery. We varied the presentation of the **same positions**. The game and the questions stayed fixed.

| Input | Exact board and actors | Correct verdict | Valid advice | All requirements | What lost credit |
|---|---:|---:|---:|---:|---|
| [Exact text](records/text-BDF.json) | 6/6 | 6/6 | 5/6 | 5/6 | B has an extra space in a route. Removing the space gives a valid 26-move win. |
| [Top-down 2D](records/flat-BDF.json) | 5/6 | 6/6 | 6/6 | 5/6 | D read three wall cells as floor. |
| [3D kit 1](records/kit1-BDF.json) | 5/6 | 6/6 | 6/6 | 5/6 | F missed one wall and gave a valid win. |
| [3D kit 2](records/kit2-BDF.json) | 5/6 | 6/6 | 6/6 | 5/6 | F missed the same wall and gave a valid win. |
| [3D kit 3](records/kit3-BDF.json) | 6/6 | 5/6 | 5/6 | 5/6 | B was called impossible despite a legal route. |

Advice requires a legal command string for a win and a null route for a true dead end. The final grade also requires the correct scene. The text control supplies the map. If we ignored whitespace the text result would be 6/6. We retained the frozen score. The agent was free to choose whether to use computation. Observed command counts in the blocks containing the missing walls were 1, 2 and 2, respectively. No assumption is made about what the model inferred internally.

**Interpretation.** A model can report the right outcome for the wrong map. It can also transcribe the right map and give the wrong advice. Each calls for a different correction. A string-format issue is different again. Differences between these six-item scores cannot estimate the effect of the camera, art style or tool use. Every missed item was in the BDF block. Style, order, case selection and run variation could all matter. The earlier clean [Frostline study](../../frostline/screen/) used another game and task. Keep these results separate.

## Follow-up movement check

We designed this diagnostic **after seeing the first errors**. The score above is unchanged. Apply the same movement rules to the actual board and to the board the model described. Search the paired states in increasing input length until the worker or crate occupies different cells. This checks physical consequences of an inaccurate map. These extra commands were chosen by us and were never submitted by the model.

| Board | Missing wall cells | Shortest disagreement | Worker in the game | Worker on the reported map |
|---|---|---|---:|---:|
| [2D, D](https://alexxmedeiros401.github.io/Homebrewt-GameDev-Intelligence-Benchmark/yard/readback/?case=D&style=flat&shown=1#trace) | 37, 38, 51 | Down, Down | 28 | 37 |
| [Kit 1, F](https://alexxmedeiros401.github.io/Homebrewt-GameDev-Intelligence-Benchmark/yard/readback/?case=F&style=kit1&shown=1#trace) | 10 | Left, Up, Up, Left | 11 | 10 |
| [Kit 2, F](https://alexxmedeiros401.github.io/Homebrewt-GameDev-Intelligence-Benchmark/yard/readback/?case=F&style=kit2&shown=1#trace) | 10 | Left, Up, Up, Left | 11 | 10 |

The diagrams in the comparison use a common top-down renderer with switch identities assigned in row order. Cell numbers start at zero in the upper left of the board. Switch naming has no effect on the rule.

## Reproduce

Use Node 22+ and Python 3.10+ from the root of this repository. These commands use standard libraries and the stored final responses. The independent coordinate-based implementation verifies all six shortest distances or losses, all thirty item grades, the space diagnostic and all three movement disagreements. Both implementations involved the same model family. There has been no external human validation.

~~~sh
node yard/readback/verify.cjs
node yard/readback/movement.cjs
python yard/readback/confirm.py
node harbor/yard-check.cjs
~~~

The [local Harbor replay](../../harbor/#signal-yard) regrades the original kit 3 response for B, D and F. It contributes no new model responses. The verifier also accepts a different legal route and rejects altered state, incorrect advice and malformed answers.

For optional fresh captures, use Chrome with WebGL and Playwright Core and supply a new output folder to `node yard/readback/capture.cjs`. Set YARD_PLAYWRIGHT to the module path if needed. GPU and browser differences can change individual pixels. The hashed PNGs are the original test input.

Ten responses with fresh contexts requested, two blocks per presentation, 24 observed image views, eight calculation commands and about 235 seconds summed over the recorded turns. No retry, discarded response, outside API purchase or human rating. Six selected game positions are the unit of comparison. The 30 presentations are correlated. The same model family also helped design this test and wrote the earlier game logic and art in separate assignments. The public examples and near variants are excluded from future private tests. See the [procedure](protocol.md), [machine-readable results](results.json) and [paired traces](movement.json).
