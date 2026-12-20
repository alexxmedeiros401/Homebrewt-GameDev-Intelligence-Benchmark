"""A separate coordinate-based check of the follow-up movement demonstrations."""
from pathlib import Path
import json,sys
from collections import deque
base=Path(__file__).resolve().parent
sys.path.insert(0,str(base.parent))
sys.dont_write_bytecode=True
from crosscheck import graph

def from_record(rows,states):
    slot=''.join(rows).find('q')
    fields=list(''.join(rows))
    def as_tuple(s):
        return divmod(s['p'],9),divmod(s['c'],9),bool(s['lights']&1),bool(s['lights']&2),bool(s['badge'])
    vals=list(map(as_tuple,states))
    # Use any ordinary floor cells for the artificial launch point. This
    # checker starts its search at the supplied position, never that launch.
    for token in 'SC':
        fields[fields.index('.')]=token
    grid=[''.join(fields[i:i+9]) for i in range(0,63,9)]
    edges,_,__,___=graph(grid,slot if slot>=0 else None,vals[:1])
    return edges,vals

def check(w):
    (left,x),(right,y)=[from_record(rows,states) for rows,states in zip(w['rows'],w['traces'])]
    for t,d in enumerate(w['actions']):
        assert left[x[t]]['URDL'.index(d)]==x[t+1]
        assert right[y[t]]['URDL'.index(d)]==y[t+1]
    assert x[-1][:2]!=y[-1][:2]
    reached={(x[0],y[0])}
    q=deque([(x[0],y[0],0)])
    while q:
        a,b,n=q.popleft()
        if a[:2]!=b[:2]:
            assert n==len(w['actions'])
            return n
        for c,d in zip(left[a],right[b]):
            if (c,d) in reached:continue
            reached.add((c,d))
            q.append((c,d,n+1))
    raise AssertionError("Movement disagreement not reproduced")

def verify_items():
    data=json.loads((base/'data.js').read_text(encoding='utf8').split('const STUDY=',1)[1])
    trials=json.loads((base/'results.json').read_text(encoding='utf8'))['trials']
    final={}
    levels=json.loads((base.parent/'levels.js').read_text(encoding='utf8').split('levels=',1)[1].split('\nif(')[0])
    slots=[s['chosen'] for s in json.loads((base.parent/'scores.json').read_text(encoding='utf8'))['scores'] if s['rev']==2]
    for case in data['cases']:
        i=case['level']-1
        rows=levels[i]['rows']
        k=case['key']
        p=k%63
        c=(k//63)%63
        lights=(k//3969)%4
        held=(k//15876)>0
        s=(divmod(p,9),divmod(c,9),bool(lights&1),bool(lights&2),held)
        edges,dist,_,end=graph(rows,slots[i],[s])
        tiles=list(''.join(rows).replace('C','.').replace('S','.'))
        if not held:tiles[slots[i]]='q'
        for ch,lit in [('a',s[2]),('b',s[3])]:tiles[tiles.index(ch)]='x' if lit else 'o'
        expected=dict(map=[''.join(tiles[j:j+9]) for j in range(0,63,9)],p=p,c=c)
        assert expected==case['expected']
        assert (s in dist)==(case['target'] is not None)
        if s in dist:
            u=s
            assert len(case['target'])==dist[s]
            for d in case['target']:u=edges[u]['URDL'.index(d)]
            assert u[1]==end
        final[case['label']]=(edges,s,end,s in dist,expected)
    assert len(final)==6 and len(trials)==30
    for t in trials:
        record=json.loads((base/'records'/(t['mode']+'-'+t['id']+'.json')).read_text(encoding='utf8'))
        a=json.loads(record['reply'])[t['label']]
        edges,s,end,can,expected=final[t['label']]
        exact=all(a[k]==v for k,v in expected.items())
        verdict=can==a['win']
        def works(route):
            if not verdict:return False
            if not can:return route is None
            if not route or len(route)>300 or set(route)-set('URDL'):return False
            u=s
            for d in route:u=edges[u]['URDL'.index(d)]
            return u[1]==end
        ok=works(a['route'])
        whitespace=not ok and bool(a['route']) and works(''.join(a['route'].split()))
        assert (exact,verdict,ok,whitespace,exact and ok)==tuple(t[f] for f in ['read','decision','help','whitespaceOnly','pass'])
    print('Second rules implementation confirms 6 positions, 30 item grades and the whitespace diagnostic.')

if __name__=='__main__':
    verify_items()
    for w in json.loads((base/'movement.json').read_text(encoding='utf8')):
        if w['status']=='diverge':print(w['mode'],w['label'],'shortest divergence',check(w))
