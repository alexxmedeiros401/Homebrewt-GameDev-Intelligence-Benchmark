"""Independently recover every shortest distance from the coordinate-based engine."""
import csv
import json
from pathlib import Path
import sys

ROOT=Path(__file__).resolve().parent
sys.path.insert(0,str(ROOT.parent/'yard'))
from crosscheck import graph

def main():
    levels=json.loads((ROOT.parent/'yard/levels.js').read_text('utf8').split('levels=',1)[1].split('\nif(')[0])
    scores=json.loads((ROOT/'scores.json').read_text('utf8'))
    with (ROOT/'distance.csv').open(encoding='ascii',newline='') as f:
        records=list(csv.DictReader(f))
    num=0
    for i,l in enumerate(levels):
        _,initial,start,dock=graph(l['rows'])
        saves={s for s in initial if s!=start and s[1]!=dock}
        slots={m:scores[m]['releases'][1]['scores'][i]['chosen'] for m in ('astra','neon','opus')}
        targets={k:graph(l['rows'],k,saves)[1] for k in set(slots.values())}
        check=set()
        for row in (r for r in records if int(r['board'])==i+1):
            lights=int(row['lights'])
            state=(divmod(int(row['worker']),9),divmod(int(row['crate']),9),bool(lights&1),bool(lights&2),False)
            assert state not in check
            check.add(state)
            assert int(row['launch'])==initial[state]
            for m,slot in slots.items():
                assert int(row[m])==targets[slot][state]
        assert saves==check
        num+=len(check)
    assert num==len(records)==4694
    print('Coordinate engine confirmed all',num,'distinct saves and',4*num,'distance entries.')

if __name__=='__main__':
    main()
