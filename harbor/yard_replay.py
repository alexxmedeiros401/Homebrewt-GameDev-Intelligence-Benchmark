"""Regrade a frozen answer as data, with an optional labelled counterfactual."""
import hashlib
import json
from pathlib import Path
from tempfile import TemporaryDirectory
from harbor.agents.base import BaseAgent

BASE = Path(__file__).resolve().parent.parent / "yard" / "readback" / "records"
LOCKS = {
    "kit3": "626281cc8ee3eae38bf581a6796f3286ac7ac287929e7911fcb93cc943b0ee9c",
    "kit1": "fdc7837e1d00d434e51b1bf88d59c6c456dbacd20282d84f23a8e0b5a917f3d7",
}


def answer(kit):
    raw = json.loads((BASE / f"{kit}-BDF.json").read_text(encoding="utf8"))["reply"]
    if hashlib.sha256(raw.encode("utf8")).hexdigest() != LOCKS[kit]:
        raise ValueError("Recorded answer changed")
    return raw


class Recorded(BaseAgent):
    """Submit the original final JSON verbatim. The model is never invoked."""

    change_b = False

    @staticmethod
    def name():
        return "signal-yard-recorded"

    def version(self):
        return "1.0.0"

    async def setup(self, environment):
        pass

    async def run(self, instruction, environment, context):
        result = answer("kit3")
        if self.change_b:
            original = json.loads(result)
            alternate = json.loads(answer("kit1"))
            for key in ("map", "p", "c"):
                if original["B"][key] != alternate["B"][key]:
                    raise ValueError("Mismatched board")
            for key in ("win", "route"):
                original["B"][key] = alternate["B"][key]
            result = json.dumps(original, separators=(",", ":"))
        with TemporaryDirectory() as tmp:
            p = Path(tmp) / "answer.json"
            p.write_bytes(result.encode("utf8"))
            await environment.upload_file(source_path=p, target_path="/app/answer.json")


class RouteControl(Recorded):
    """Deliberate diagnostic. Use B's working advice from a different rendering."""

    change_b = True

    @staticmethod
    def name():
        return "signal-yard-route-control"
