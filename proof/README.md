# A missed win, checked two ways

[Open the interactive demonstration](https://alexxmedeiros401.github.io/Homebrewt-GameDev-Intelligence-Benchmark/proof/) · [Original response](../yard/readback/records/kit3-BDF.json) · [Exact input](../yard/readback/images/kit3/B.png) · [Harbor replay](../harbor/#signal-yard)

**What did the agent see?** GPT-6.3 Astra in Codex received three screenshots and explicit rules in the original session. For B it returned the correct map and both actors, with a negative verdict and no route. The broader [study](../yard/readback/) includes six positions viewed in five formats.

**Where does the winning route come from?** The reference solver finds a shortest route from the saved state. The web page applies those commands to movement code the model wrote in a separate game-development assignment. It compares the worker, crate, switch states and stamp after every move. A browser without WebGL uses the earlier 2D art. The initial screenshot is identical in either case.

**How do we know the switch matters?** We changed one rule for a follow-up check. The closed gate under the crate can never open. Both searches start from the same position and exhaust the reachable state space. A state records the two actors, two switch bits and stamp status. Counts include the starting position and terminal states. A winning state ends play.

| Game rules | Reachable states | Delivery states | Shortest win |
|---|---:|---:|---|
| Original | 5,312 | 4 | 20 moves |
| Gate permanently closed | 220 | 0 | Impossible |

The second row is a constructed control. No model was asked to solve it. It shows that gate access is necessary from this specific position. It cannot establish why the original response was wrong or how often the error would recur.

## Reproduce

Run from the repository root with Node 22+ and Python 3.10+. No model, Docker or network access is required for these checks.

~~~sh
node proof/verify.cjs
python proof/check.py
node harbor/yard-check.cjs
~~~

[JavaScript](verify.cjs) checks the answer, original rules, a faulty movement function, an incomplete route and both search results. [Python](check.py) uses a separate grid implementation and blocks gate entry with a wall. It starts its count at the exact saved position and confirms that the crate cannot move in any of the 220 states. The [Harbor check](../harbor/yard-check.cjs) regrades all three items and compares the four saved execution reports. These commands use the model answers as data. Interactive playback runs the previously reviewed movement and drawing code in the browser.

These are public examples. They and close variants are excluded from future private testing.
