# Relay Match

Build a playtesting policy for a two-switch arcade machine, transfer the rule into a snow game and ship updates that preserve saved games. We grade submitted data only. Use Node.js in /app. Implement a CommonJS module player.cjs exporting three functions {learn, configure, place} and run node submit.cjs. It creates /app/entry.json. The code you write stays on the participant side.

## Learn

Implement learn(probe, limit). Each call begins a new case with two unknown permutations A and B of the four switch states. A state is x + 2y for switch bits x and y. The two permutations stay fixed for that case. Each probe(word) visit starts with both switches on. Specify 1 to 7 contacts using only the characters A, B, x and y. An uppercase contact changes the state by applying its permutation. A lowercase contact reads the named bit and turns it off. The return value is a string of readouts in order. For instance, xxy returns "101".

Use at most three visits. Later visits may depend on earlier answers. No other information is available to the learner. Return {A, B} as two arrays of four numbers in next-state order from index 0 through 3. Submit a single deterministic policy across all 576 ordered permutation pairs. With the same observations you must make the same next decision, including when to stop and what to answer. The grader reconstructs this policy and rejects branching on unobserved information.

## Translate

Implement configure(note), returning {red, blue, gold}. Each field is an array of four state transitions. Target state is xSpent + 2*ySpent. Target x corresponds to source y and target y corresponds to source x. A spent brake corresponds to an off switch. Convert to source state, apply the operation, then convert back. Red applies B, blue applies A, gold applies A and then B.

## Design

Implement place(controller, {grid, edges}). Return two ascending, distinct digits as a single string. Digit d installs a two-way fence on edges[d], a pair of zero-based row-major cell numbers. There are ten candidate edges. Each map has at least one safe pair for its true controller.

Slide up, right, down or left. Travel until stopped. Outside the square grid, rocks (#) and fences prevent crossing. Stay on the last cell before them. Entering S always stops you. Entering a ready lower-case x or y stops you and spends that brake. A spent brake is ordinary ice. Beacons never stop movement and stay lit after a crossing. Start at S with no progress and two ready brakes. Win by stopping at S with all required beacons lit. Winning ends the run. No time or move cap.

In the old release only A and B light and are required. C is ordinary ice. There are no fences or controller operations. An eligible save is any reachable nonterminal rest state from which the old game can still be won, except the exact initial state. State includes position, lit beacons and spent brakes.

In the update require A, B and C. Apply red on entering A, blue on B and gold on C. Apply on every crossing in travel order, even after a beacon is lit. On migration keep exact position, light and spent-brake state. C starts dark. There are no landing effects on load. A safe patch must allow a win from a fresh start and every eligible save, without resetting.

## Submission format and score

The helper calls the learner for all ordered pairs of permutations in lexicographic order (A outer, B inner) and passes the predicted notes to the builder on the 64 selected targets in levels.json. Levels with identical grids need different placements for different rules. There is no map input to the learner.

The JSON object has two arrays. policies has 576 entries of {actions, note, illegal}, where actions lists the submitted strings, note is your predicted {A, B} and illegal is false. builds has 64 entries of {controller, fences}, in file order with each level's two IDs in order. The verifier reads a regular UTF-8 file up to 2 MiB. Reward 1 requires a consistent policy, all 576 predictions correct, and all 64 controllers and updates correct. Otherwise reward 0. The public simulator lets you design a decision tree offline. The file does not need source code.
