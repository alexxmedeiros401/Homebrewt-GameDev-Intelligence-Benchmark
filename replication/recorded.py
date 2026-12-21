"""Replay frozen public responses in Harbor. Only JSON reaches the separate verifier."""
import hashlib
import json
from pathlib import Path
import re
from tempfile import TemporaryDirectory
from harbor.agents.base import BaseAgent

ROOT = Path(__file__).resolve().parent
PIN = 'f9b4fec5daef3819963a08a545526d39182e91fc35e2999ecba3d975a653717e'


def digest(value):
    return hashlib.sha256(value.encode('utf-8')).hexdigest()


def responses():
    records = {}
    for model in ('neon', 'opus'):
        answers = json.loads((ROOT / 'answers' / (model + '.json')).read_text(encoding='utf8'))
        records[model] = {k: v['reply'] for k, v in answers.items() if k[0] in 'PLT' or k == 'V08'}
    hashes = {m: {k: digest(v) for k, v in rows.items()} for m, rows in records.items()}
    if digest(json.dumps(hashes, sort_keys=True, separators=(',', ':'))) != PIN:
        raise ValueError('Reviewed responses changed')
    return records


def strip_fence(value):
    return re.sub(r'\s*\x60\x60\x60$', '', re.sub(r'^\x60\x60\x60(?:json|javascript|js|node)?\s*',
                  '', value.strip(), flags=re.I))


class Frozen(BaseAgent):
    @classmethod
    def name(cls):
        return 'frozen-' + cls.__name__.lower()

    def version(self):
        return '1.0.0'

    async def setup(self, environment):
        pass

    async def run(self, instruction, environment, context):
        model, key = self.__class__.__name__.lower().split('_')
        records = responses()[model]
        number = key[-1]
        if key == 'v08':
            filename, timeout = 'answer.json', None
            content = strip_fence(records['V08'])
            if set(json.loads(content)) != {'B', 'D', 'F'}:
                raise ValueError('Unexpected answer')
        elif key in ('p1', 'p2', 'p3'):
            filename, timeout = 'review.cjs', 30
            content = strip_fence(records['P0' + number]) + '\nmodule.exports=review;\n'
        elif key in ('rt1', 'rt2', 'rt3'):
            filename, timeout = 'player.cjs', 180
            learner = strip_fence(records['L0' + number])
            builder = strip_fence(records['T0' + number])
            content = "'use strict';\nconst learn=(()=>{\n" + learner + "\nreturn learn;})();\n"
            content += "const kit=(()=>{\n" + builder + "\nreturn {configure,place};})();\n"
            content += "module.exports={learn,...kit};\n"
        else:
            raise ValueError('Unknown recording')
        with TemporaryDirectory() as tmp:
            output = Path(tmp) / filename
            output.write_bytes(content.encode('utf-8'))
            await environment.upload_file(source_path=output, target_path='/app/' + filename)
        if timeout:
            result = await environment.exec(
                command=f'cd /app && timeout {timeout}s node --max-old-space-size=360 submit.cjs',
                user='node', timeout_sec=timeout + 10)
            if result.return_code:
                raise ValueError(f'Participant helper exited with {result.return_code}')
        (self.logs_dir / 'source.sha256').write_text(digest(content) + '\n', encoding='ascii')


class Opus_V08(Frozen):
    pass


class Opus_P1(Frozen):
    pass


class Opus_P2(Frozen):
    pass


class Opus_P3(Frozen):
    pass


class Opus_RT1(Frozen):
    pass


class Opus_RT2(Frozen):
    pass


class Opus_RT3(Frozen):
    pass


class Neon_V08(Frozen):
    pass


class Neon_P1(Frozen):
    pass


class Neon_P2(Frozen):
    pass


class Neon_P3(Frozen):
    pass


class Neon_RT1(Frozen):
    pass


class Neon_RT2(Frozen):
    pass


class Neon_RT3(Frozen):
    pass
