"""Optional. Capture the opening frame inside the same offline container as the score."""
from pathlib import Path
from base64 import b64decode
from execute import read, yard
import argparse

def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('out', type=Path)
    p.add_argument('models', nargs='+', choices=['astra', 'neon', 'opus'])
    p.add_argument('--first-only', action='store_true')
    p.add_argument('--second-only', action='store_true')
    a = p.parse_args()
    a.out.mkdir(parents=True, exist_ok=True)
    for model in a.models:
        for rev in [1, 2]:
            if (a.first_only and rev == 2) or (a.second_only and rev == 1):
                continue
            data = yard(model, rev, 1, True)
            record = read(f'traces/{model}/Y{rev}-1.json')
            if data['encoded'] != record['start'] or data['slot'] != record['chosen']:
                raise ValueError('Changed initial position or stamp')
            image = b64decode(data['png'], validate=True)
            if not image.startswith(b'\x89PNG\r\n\x1a\n') or len(image) > 2000000:
                raise ValueError('Unexpected capture')
            with (a.out / f'{model}-{rev}.png').open('xb') as handle:
                handle.write(image)
            print(model, rev, data['slot'], len(image))

if __name__ == '__main__':
    main()
