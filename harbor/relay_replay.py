"""Replay reviewed source in the participant container. No live model or credential."""
import hashlib
import json
from pathlib import Path
import re
from tempfile import TemporaryDirectory
from harbor.agents.base import BaseAgent

ROOT = Path(__file__).resolve().parent.parent / 'relay'
PIN = 'c901b09594ea874254e6d3a04020d9cafda42e0ccef3bf8c1f191d2ce639abda'

def read_code(track, number):
    raw = (ROOT / 'reviewed.json').read_bytes().replace(b'\r\n', b'\n')
    if hashlib.sha256(raw).hexdigest() != PIN:
        raise ValueError("Program manifest changed")
    key = f'{track}-{number}'
    source = json.loads((ROOT / 'records' / (key+'.json')).read_text(encoding='utf-8'))['reply']
    if hashlib.sha256(source.encode()).hexdigest() != json.loads(raw)[key]:
        raise ValueError("Program changed")
    return re.sub(r'\s*\x60\x60\x60$', '', re.sub(r'^\x60\x60\x60(?:javascript|js|node)?\s*','',source.strip(),flags=re.I))

class Replay(BaseAgent):
    number = 1
    @staticmethod
    def name():
        return "relay-match-replay"

    def version(self):
        return "1.0.0"

    def __init__(self, logs_dir, model_name=None, **kwargs):
        super().__init__(logs_dir=logs_dir, model_name=model_name)

    async def setup(self, environment):
        pass

    async def run(self, instruction, environment, context):
        learn = read_code('learn',self.number)
        build = read_code('build',self.number)
        body = "'use strict';\nconst learn=(()=>{\n"+learn+"\nreturn learn;})();\n"
        body += "const kit=(()=>{\n"+build+"\nreturn {configure,place};})();\n"
        body += "module.exports={learn,...kit};\n"
        with TemporaryDirectory() as scratch:
            code = Path(scratch)/'player.cjs'
            code.write_bytes(body.encode())
            await environment.upload_file(source_path=code,target_path='/app/player.cjs')
        proc = await environment.exec(command='cd /app && timeout 180s node --max-old-space-size=360 submit.cjs', user='node', timeout_sec=190)
        if proc.return_code:
            raise ValueError(f'Replay failed ({proc.return_code})')
        (self.logs_dir/'reviewed.sha256').write_text(PIN+'\n',encoding='utf-8')

class Pair1(Replay):
    number = 1

class Pair2(Replay):
    number = 2

class Pair3(Replay):
    number = 3
