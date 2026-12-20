# Frostline | Release review

Frostline is a single-player ice puzzle. A player can save at rest and resume the same run after a game update. Resetting loses the run and is not a solution.

Each grid string is a row. Cells use zero-based row-major indices i = row * width + column. Up decreases row. # is solid, the outer boundary is solid. Begin at S with no lights on and both brakes ready. Each move glides in a cardinal direction until stopped. Stop on the last cell before a wall, boundary or installed fence. Fences are bidirectional and block only their listed edge. A blocked move changes nothing. Entering S always stops you. Entering x or y stops you the first time that particular brake is hit and spends it. Spent brakes are ordinary ice forever. A, B and active C light persistently when crossed or landed on, but never stop you. All other cells are ordinary ice. You win and the run ends as soon as you are at S with all active beacons lit.

Release 1: no fences. Only A and B are active. C behaves like ordinary ice. An eligible save is ANY distinct nonterminal rest state reachable from the original start that still has a path to win in Release 1. Exclude the exact initial state even if revisited. A state is the player's position, lit beacons and spent brakes. No mid-slide saves. No step limit.

Release 2 activates C and installs exactly two fences. Each fence ID indexes the edges array from 0. Pair "03" installs edges[0] and edges[3]. On migration a save keeps position, A/B progress and spent brakes exactly. C begins unlit even if previously crossed. The new fences apply to future motion only. A migrated save must be able to win in Release 2 without reset. The winning route may change.

Reject a patch if even one eligible save can no longer win. Approve it if EVERY eligible save can still win. Every listed candidate already has a verified Release 2 win from a fresh start. At least one candidate on each map is safe. There may be no bad patches.

The 72 cases in /app/maps.json contain grid, edges and candidates. Submit /app/review.json as a JSON array of 72 objects in the input order, with one object for each level. The key ship must name a safe candidate and unsafe must be a list of all unsafe candidates. Use the supplied two-digit strings exactly. List order and duplicate rejections are ignored. The submission must be at most 1 MiB. Your score is 1 only if every map passes both tests.

You may implement your solution as /app/review.cjs exporting a synchronous function via module.exports that takes one input object and returns one output object. Run node submit.cjs from /app to produce the answer file. Only the resulting JSON is graded.
