"""Offline Harbor adapter. Replay a single recorded JS function. No model is called."""
import hashlib
import json
from pathlib import Path
from tempfile import TemporaryDirectory
from harbor.agents.base import BaseAgent

ROOT = Path(__file__).resolve().parent
# Only the reviewed bytes pinned below can be replayed in the participant container.
REVIEWED = [
    "e006ee533ff5bf1822a929cfa38e5444872aa8381b741c7f4f2a30d194a92c78",
    "1bc146fdb6aeb42ec6a44c1c336f10dd46f199b746c824891ba2fb2590bfe647",
    "68f428127a327ea06b3dc6b9b18f8cf4796e28504ee2ffe136fa7d36b4e5ee26",
]

class RecordedReview(BaseAgent):
    attempt_number = 1
    @staticmethod
    def name():
        return "recorded-review"

    def version(self):
        return "1.0.0"

    async def setup(self, environment):
        pass

    def __init__(self, logs_dir, model_name=None, **kwargs):
        super().__init__(logs_dir=logs_dir, model_name=model_name)
        self.attempt = self.attempt_number
        if not 1 <= self.attempt <= len(REVIEWED):
            raise ValueError("Unknown attempt")

    async def run(self, instruction, environment, context):
        p = ROOT.parent / "frostline" / "records" / f"program-{self.attempt}.json"
        code = json.loads(p.read_text(encoding="utf-8"))["reply"]
        digest = hashlib.sha256(code.encode("utf-8")).hexdigest()
        if digest != REVIEWED[self.attempt-1]:
            raise ValueError("Recorded code changed")
        with TemporaryDirectory() as scratch:
            script = Path(scratch) / "review.cjs"
            script.write_bytes((code+"\nmodule.exports=review;\n").encode("utf-8"))
            await environment.upload_file(source_path=script, target_path="/app/review.cjs")
        result = await environment.exec(command="cd /app && timeout 30s node submit.cjs", user="node", timeout_sec=35)
        if result.return_code:
            raise ValueError(f"Submission failed ({result.return_code})")
        (self.logs_dir/"review-digest.txt").write_text(digest+"\n",encoding="utf-8")


class Attempt1(RecordedReview):
    attempt_number = 1


class Attempt2(RecordedReview):
    attempt_number = 2


class Attempt3(RecordedReview):
    attempt_number = 3
