"""Second implementation. Track worker and cargo as pairs of coordinates.
Reverse edges from every winning state certify which old saves can finish.
"""
import json
from collections import deque
from pathlib import Path
from itertools import product

def graph(rows, slot=None, seeds=()):
    cells={(r,c):ch for r,line in enumerate(rows) for c,ch in enumerate(line) if ch!='#'}
    at=lambda ch:next(k for k,v in cells.items() if v==ch)
    ends=at('D')
    start=(at('S'),at('C'),False,False,False)
    stamp=divmod(slot,9) if slot is not None else None
    queue=deque([start]+list(seeds))
    pred={s:[] for s in queue}
    fresh={start:0}
    edges={}
    finished=[]
    while queue:
        state=queue.popleft()
        worker,box,a,b,seal=state
        def move(v):
            if box==ends:return state
            add=lambda p:tuple(x+y for x,y in zip(p,v))
            dest=add(worker)
            other=add(box) if dest==box else box
            for test in [dest,other] if other!=box else [dest]:
                if test not in cells or cells[test]=='G' and a==b:return state
            if other==ends and stamp and not seal:return state
            return dest,other,a!=(cells[dest]=='a'),b!=(cells[dest]=='b'),seal or dest==stamp
        if box==ends:finished.append(state)
        edges[state]=[move(v) for v in [(-1,0),(0,1),(1,0),(0,-1)]]
        for new in edges[state]:
            if new not in pred:pred[new]=[];queue.append(new)
            pred[new].append(state)
    dist={x:0 for x in finished}
    queue=deque(finished)
    while queue:
        state=queue.popleft()
        for x in pred[state]:
            if x not in dist:dist[x]=dist[state]+1;queue.append(x)
    return edges,dist,start,ends
def encode(s):
    w,c,a,b,q=s
    return 9*w[0]+w[1]+63*(9*c[0]+c[1]+63*(a+2*b+4*q))
def check():
    base=Path(__file__).resolve().parent
    data=(base/'levels.js').read_text(encoding='utf-8').split('levels=',1)[1].split('\nif(')[0]
    out=[]
    for level in json.loads(data):
        rows=level['rows']
        edges,dist,start,ends=graph(rows)
        saves=[s for s in dist if s[1]!=ends and s!=start]
        info={'old':dist[start],'eligible':sorted(map(encode,saves)),'checks':[]}
        for slot in [None]+level['slots']:
            e,d,a,_=graph(rows,slot,saves if slot is not None else ())
            full=[str(encode(k))+','+','.join(str(encode(v)) for v in e[k]) for k in sorted(e,key=encode)]
            import hashlib
            info['checks'].append({'slot':slot,'n':len(e),'hash':hashlib.sha256('\n'.join(full).encode()).hexdigest(),
                                   'fresh':d.get(a),'lost':sorted(encode(v) for v in saves if v not in d)})
        out.append(info)
    return out

if __name__=='__main__':
    print(json.dumps(check(),separators=(',',':')))
