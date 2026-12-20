"""Confirm both claims with the separate coordinate-based implementation."""
from collections import deque
from pathlib import Path
import json
import sys

base = Path(__file__).resolve().parent.parent
sys.dont_write_bytecode = True
sys.path.insert(0, str(base / "yard"))
from crosscheck import graph

case = json.loads((base / "harbor/tasks/yard-readback/tests/positions.json").read_text(encoding="utf8"))["B"]
state = case["s"]
start = (divmod(state["p"],9), divmod(state["c"],9),
         bool(state["lights"] & 1), bool(state["lights"] & 2), state["badge"])
route = json.loads((base / "harbor/tasks/yard-readback/solution/reference.json").read_text(encoding="utf8"))["B"]["route"]
original = case["rows"]
assert "".join(original)[state["c"]] == "G"
slot = "".join(original).index("q")

for closed in (False, True):
    # A wall forbids entry into the gate. The crate is already on that
    # tile in the saved state, so leave the initial coordinates unchanged.
    rows = [r.replace("G", "#") for r in original] if closed else original
    edges, distance, _, goal = graph(rows, slot, [start])
    queue = deque([start])
    reached = {start}
    while queue:
        for after in edges[queue.popleft()]:
            if after not in reached:
                reached.add(after)
                queue.append(after)
    endings = [s for s in reached if s[1] == goal]
    assert (len(reached),len(endings),distance.get(start)) == ((220,0,None) if closed else (5312,4,20))
    step = start
    for d in route:
        step = edges[step]["URDL".index(d)]
    assert (step in endings) == (not closed)
    if closed:
        assert all(s[1] == start[1] for s in reached)
print("Coordinate check confirms the shortest delivery and the locked-gate impossibility from the same saved state.")
