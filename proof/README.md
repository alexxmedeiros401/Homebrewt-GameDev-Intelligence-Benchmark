# A missed win, checked two ways

[Open the interactive demonstration](https://alexxmedeiros401.github.io/Homebrewt-GameDev-Intelligence-Benchmark/proof/) · [Original response](../yard/readback/records/kit3-BDF.json) · [Exact input](../yard/readback/images/kit3/B.png) · [Harbor replay](../harbor/#signal-yard)

**What did the agent see?** GPT-6.3 Astra in Codex received three screenshots and explicit rules in the original session. For B it returned the correct map and both actors, with a negative verdict and no route. The broader [study](../yard/readback/) includes six positions viewed in five formats.

**Where do the routes come from?** In the [public replication](../replication/), Gemini Neon and Claude Opus 5.5 both solved position B in packet V08. Neon pushed the crate on move 4. Opus first collected the stamp on move 9 and pushed the crate on move 20. Their sequences take 20 and 26 moves. The checker verifies that the short one matches a shortest route. The page plays either sequence using movement code Astra wrote separately, checking both actors, the switches and the stamp against the reference engine on every step. Browsers without WebGL use the earlier 2D art.

The replay controls use only the two move strings. The verifier compares them with the [Neon](../replication/answers/neon.json) and [Opus](../replication/answers/opus.json) records, checks the images and compares the boards. All screenshot tests used public positions, with tools available under different provider settings. The six positions repeat across formats.

**How do we know the switch matters?** We changed one rule for a follow-up check. The closed gate under the crate can never open. Both searches start from the same position and exhaust the reachable state space. A state records the two actors, two switch bits and stamp status. Counts include the starting position and terminal states. A winning state ends play.

| Game rules | Reachable states | Delivery states | Shortest win |
|---|---:|---:|---|
| Original | 5,312 | 4 | 20 moves |
| Gate permanently closed | 220 | 0 | Impossible |

The second row is a constructed control. No model was asked to solve it. It shows that gate access is necessary from this specific position. It cannot establish why the original response was wrong or how often the error would recur.

**What did each model build?** [Toggle the update](https://alexxmedeiros401.github.io/Homebrewt-GameDev-Intelligence-Benchmark/proof/#builds) to see the six opening frames we captured from the separate two-release assignment. The [frame check](../replication/frames.cjs) compares the color counts for every tile to the original traces. Art quality was never scored.

**Do all passing updates feel the same to a returning player?** [Compare two designs](https://alexxmedeiros401.github.io/Homebrewt-GameDev-Intelligence-Benchmark/proof/#save) for a single board. We hold the renderer and restore point fixed and change the stamp location. The paths come from the evaluator and the positions come from the submitted programs. The [distance study](../replication/#what-a-pass-can-hide) reports both directions across all saves and explains why the 16-move difference is an extreme case. The challenge did not score extra moves from old saves.

## Reproduce

Run from the repository root with Node 24 and Python 3.10+. No model, Docker or network access is required for these checks.

~~~sh
node proof/verify.cjs
node replication/frames.cjs
node replication/distance.cjs
python replication/distances.py
python proof/check.py
node harbor/yard-check.cjs
~~~

[JavaScript](verify.cjs) checks the answer, original rules, a faulty movement function, an incomplete route and both search results. [Python](check.py) uses a separate grid implementation and blocks gate entry with a wall. It starts its count at the exact saved position and confirms that the crate cannot move in any of the 220 states. The [Harbor check](../harbor/yard-check.cjs) regrades all three items and compares the four saved execution reports. These commands use the model answers as data. Interactive playback runs the previously reviewed movement and drawing code in the browser.

These are public examples. They and close variants are excluded from future private testing.
