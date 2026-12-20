# Post-run audit and errata

**No recorded model score changes.** We found a valid Beacon Quarry route that the original verifier rejects and a constraint in Clinic Lift that limits what the results can tell us. This audit preserves the original task, grader, records and scores.

From the repository root, run `node audit/recheck.cjs` with Node.js 22 or newer. The audit reads the existing data and prints the results. It makes no model requests and executes no submitted model code. The [original challenge](../challenge/README.md) and [pre-run fingerprints](../challenge/frozen.sha256) remain available.

## Beacon Quarry missed a legal return to the start

The [prompt](../challenge/tasks.json) permits revisits. The [original verifier](../challenge/engine.cjs) excluded the starting platform S from the middle of a route. These two answers use the same four platforms and satisfy the twelve-move limit.

| Tiles | Path | Moves | Original | Corrected |
|---|---|---:|---|---|
| ajkl | SRakPTGlUjE | 10 | Pass | Pass |
| ajkl | SRSRakPTGlUjE | 12 | Fail | Pass |

The second path returns to S after two moves, then follows the first path. The corrected check accepts both. We read the coordinates from the published task and separately enumerated all 1,365 four-platform sets. We checked sightlines, headroom and whether removing the gate leaves any route to the exit. For qualifying layouts we enumerated paths through the exit up to twelve moves, allowing revisits and stopping at the first arrival.

Two sets qualify. **aejl** supports one valid route and **ajkl** supports eleven. The old verifier rejected one of these twelve valid routes. This count describes the puzzle, not an estimated error rate on future model answers. The regression tests also reject overlong paths, missing switch activation, collisions, obstructed views, illegal jumps and a bypass.

Rechecking the four original submissions preserves Astra's pass. The other three submissions still fail the response format. They received no geometry score. No answers were rewritten or retried.

## Clinic Lift gave builders an incomplete choice of controllers

The discovery prompt allowed 16 possible four-bit tables. The next model call could choose only ten Boolean controllers. In condition A, the model received its own earlier prediction.

| Prediction | Occurrences | What a builder could do |
|---|---:|---|
| 0000 | 5 | Select an always-off gate. That would prevent a valid lift delivery. |
| 0010 | 3 | No offered controller implements this table. |
| 0001 | 1 | Select AND. This follows the note but violates the intended rule. |

The correct controller, 0110, was available. Every recorded A prediction was wrong, so no full A attempt could pass under the original rule. For three attempts the builder could not even implement the note exactly. A correct final build after an incorrect note cannot demonstrate successful transfer. The 27 [submissions](../results.csv) represent eight distinct controller, shaft and ramp combinations on one task.

Future versions should allow all 16 tables, record whether the builder followed the given note separately from whether the game works, and keep an independently supplied correct rule as a control. These changes would require a new protocol and fresh runs.
