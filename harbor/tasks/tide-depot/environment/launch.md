# Launch rules

A courier starts at x=0 with no cell, no power and no points. Every state is a JSON object. The initial state is {"x":0,"cell":false,"gate":false,"points":0}.

- left and right move one tile within 0 through 4. Entering tile 3 requires an open gate.
- take at tile 1 picks up the unique cell. It never reappears after use.
- use at tile 2 with the cell consumes it, opens the gate permanently and awards 25 points once.
- fall sends you to tile 0 and preserves inventory, gate and score.
- At tile 4 the game is terminal. Every action preserves the state there.
- An ineffective action preserves all values. The controls include wait, tide and save, which do nothing in this release.

Implement the function in step.cjs and keep its CommonJS export. Return a fresh object with only the required fields. The compiled table is the playable deliverable. Every key is the JSON encoding of [state,key], with state fields ordered as in the supplied compiler. Each value is the complete next state. The grader checks table behavior on reachable states. Extra rows for unreachable inputs are ignored. Code style and source purity are not scored.
