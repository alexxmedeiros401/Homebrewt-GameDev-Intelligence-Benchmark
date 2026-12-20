# Same map, different answer

[**Try the swap**](https://alexxmedeiros401.github.io/Homebrewt-GameDev-Intelligence-Benchmark/relay/#target) · [Frozen design](https://github.com/alexxmedeiros401/Homebrewt-GameDev-Intelligence-Benchmark/commit/14c92ae5007258cbb02bb52015aa9e13e508c568) · [All results](results.csv) · [Local Harbor evidence](harbor-validation.json) · [Raw submitted data](runs/)

Our first Relay Lab study had a shortcut. A lookup table using only map identity could choose valid fences everywhere. A benchmark that claims to test transfer should check whether a new rule forces a new design decision.

## What changed

Take all 32 pairs of wirings that one optimal fixed three-visit script could not distinguish. For each pair, choose one different ice level. Both variants use the same terrain, same starting state and same ten fence slots. Only the tower rules differ. **There is no safe two-fence layout in common.**

On map 6-304497, program 1 chose 25 under wiring 003 and 05 under 005. With the correct controller kept in place, either layout lets a new player win in either game. Swap the layouts. Under 003, three of 57 old saves fail. Under 005, six fail. The [first two rows](results.csv) include a move sequence reaching each example save, its old solution and the size of the new reachable state set.

This construction makes the layout sensitive to the rule. It also gives a usable negative control. Across 32 matched levels, a deterministic editor that ignores the rule and returns one answer per map can pass at most 32 of 64 layout decisions. A different three-visit fixed script might distinguish these particular pairs. That is why the source policy is still graded on the complete 576-setting domain.

## Fresh start versus saved game

| Recorded pair | Source identified | Correct controllers | Full release | Swap, fresh wins | Swap, fully compatible |
|---|---:|---:|---:|---:|---:|
| 1 | 576/576 | 64/64 | 64/64 | 64/64 | 0/64 |
| 2 | 576/576 | 64/64 | 64/64 | 64/64 | 0/64 |
| 3 | 576/576 | 64/64 | 64/64 | 64/64 | 0/64 |

The last two columns are deliberate faults. **No actual submission failed.** The swap outcome follows by construction. This is a demonstration of a grading blind spot. It does not estimate a real failure rate.

We selected the maps by searching the public generator for the specified contrast after seeing the earlier programs. Every one of 407 valid layout choices across the 64 settings permits a fresh win and strands at least one old save under its paired rule. The 32 grids contain 1,543 eligible states in the original release, shared within pairs. Two implementations agree for every one of the 2,880 wiring–layout combinations. The [selection contract](protocol.md), program hashes and [all seeds](design.cjs) were frozen before replaying the programs on these cases.

## What ran

The [Harbor package](../../harbor/tasks/relay-match/) collected a policy, two tables and placement decisions as structured data. A separate verifier recomputed each observable history and rejected incompatible decisions at the same prefix. The task requires one deterministic policy consistent with its own observations. The simulator is public, so offline planning and precomputed decision trees are possible by design.

Five local trials completed. A reference implementation received reward 1. An empty submission received 0. Each recorded pair received 1. The original programs produced the same observations and guesses as before. They ran in local containers. No model was prompted on these new maps. The code came from the original six submissions, in three pairs, for a single configuration. The deployment helper did not receive new model revisions. No Kaggle-hosted inference or private evaluation is claimed.

Run <code>node relay/matched/verify.cjs</code> at the repository root. The check reads data only. It reconstructs the assignment, checks the original lookup shortcut, replays the grader and injects eight defects including illegal observation histories, an incorrect controller and a swapped layout. It accepts a distinct correct answer. It also verifies a previously winnable example and the full post-update reachable set for each deliberately stranded case.
