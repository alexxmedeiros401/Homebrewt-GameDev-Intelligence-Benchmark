"""Optional fresh execution of reviewed source. No model API or host imports of submissions."""
from pathlib import Path
import argparse, hashlib, html, json, re, subprocess, sys
ROOT = Path(__file__).resolve().parent
NODE = 'node:24.16.0-bookworm-slim@sha256:2c87ef9bd3c6a3bd4b472b4bec2ce9d16354b0c574f736c476489d09f560a203'
YARD = 'hb-yard-eval-7d1240c:local'
BASE = ['docker','run','--rm','--pull=never','-i','--network=none','--read-only',
        '--user=node','--cap-drop=ALL','--security-opt=no-new-privileges','--cpus=1']
def txt(name):
    return (ROOT / name).read_text(encoding='utf-8')
def read(name):
    return json.loads(txt(name))
def dump(x):
    return json.dumps(x,ensure_ascii=False,separators=(',',':'))
def hashtext(x):
    return hashlib.sha256(x.encode('utf-8')).hexdigest()
def source(model, key):
    if model=='astra':
        family, name={'P':('frostline','program'),'L':('relay','learn'),
                      'T':('relay','build'),'Y':('yard','release')}[key[0]]
        item=read('../'+family+'/records/'+name+'-'+key[-1]+'.json')
    else:
        item=read('answers/'+model+'.json')[key]
    s=item['reply']
    if hashtext(s)!=read('reviewed.json')[model][key]:
        raise ValueError('Unreviewed source '+model+' '+key)
    return re.sub(r'\s*\x60\x60\x60$','',re.sub(r'^\x60\x60\x60(?:js|javascript|node)?\s*','',s.strip(),flags=re.I))
def sandbox(cmd, body, deadline):
    p=subprocess.run(BASE+cmd, input=body.encode(),capture_output=True,timeout=deadline+25)
    if p.returncode:
        raise RuntimeError('Container exited '+str(p.returncode)+' '+p.stderr[:700].decode('utf-8','replace'))
    if len(p.stdout)>5000000:
        raise ValueError('Unbounded output')
    return p.stdout.decode('utf-8')
def node(body, seconds):
    args=['--memory=512m','--pids-limit=32',NODE,'timeout',str(seconds)+'s','node','--max-old-space-size=360','-']
    return json.loads(sandbox(args,"'use strict';\n"+body,seconds))
def module(src, names):
    return '(()=>{\n'+src+'\nreturn {'+names+'};\n})()'
def frost(model, n):
    maps=read('../harbor/tasks/frostline/environment/maps.json')
    run="const {review}="+module(source(model,'P0'+n),'review')+";\n"
    run+="const maps="+dump(maps)+";\n"
    run+="console.log(JSON.stringify(maps.map(({grid,edges,candidates})=>review({grid,edges,candidates}))))"
    return node(run,30)
def relay(model, n, visits):
    # Keep student functions inside separate closures. The three-visit trace and
    # the 64 builds are the packaged test. Four visits are a discovery control.
    bench=txt('../relay/bench.cjs').split('module.exports=')[0]
    levels=read('../harbor/tasks/relay-match/environment/levels.json')
    learn=source(model,'L0'+n)
    body='const {learn}='+module(learn,'learn')+';\n'
    body+='const {worlds,trace}='+module(bench,'worlds,trace')+';\n'
    submit=txt('../harbor/tasks/relay-match/environment/submit.cjs')
    policies=submit[submit.index('const policies='):submit.index('const builds=')]
    body+=policies.replace('>=3','>='+str(visits)).replace('probe,3','probe,'+str(visits))
    if visits==4:
        body+='console.log(JSON.stringify({policies}))'
    else:
        build=source(model,'T0'+n)
        body+='const {configure,place}='+module(build,'configure,place')+';\n'
        body+='const levels='+dump(levels)+';\n'
        body+=submit[submit.index('const builds='):submit.index("require('node:fs')")]
        body+='console.log(JSON.stringify({policies,builds}))'
    return node(body,180)
def yard(model, rev, level, board_snapshot=False):
    # A new non-root, offline Docker container is the execution boundary.
    # Chromium sees only a read-only image, private memory and a tmpfs.
    c=source(model,'Y0'+str(rev))
    if '</script' in c.lower():
        raise ValueError('Unexpected markup')
    head="""<!doctype html><meta charset=utf-8><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'"><body><script>"""
    body='\n'.join(txt('../yard/'+t)+'\n;' for t in ['engine.js','levels.js','test-plan.js','capture.js'])
    names='initial,move,draw'+(',migrate,choose' if rev==2 else '')
    body+='\nconst player='+module("'use strict';\n"+c,names)+';\n'
    if board_snapshot:
        if level!=1:
            raise ValueError('Only the shared example is illustrated')
        body+="""
const board=LEVELS[0]
const slot=player.choose ? player.choose(Object.freeze([...board.rows]),Object.freeze([...board.slots])) : null
const rows=Object.freeze(slot===null ? board.rows : Yard.install(board.rows,slot))
const canvas=document.createElement('canvas')
canvas.width=576
canvas.height=448
const state=Object.freeze(player.initial(rows))
player.draw(canvas.getContext('2d',{willReadFrequently:true}),rows,state)
const ret={slot,encoded:Yard.encode(state),png:canvas.toDataURL('image/png').split(',')[1]}
"""
    else:
        body+='const ret=capture(player,'+str(level-1)+','+str(rev)+');\n'
    body+='document.body.textContent=JSON.stringify(ret);\n'
    # The offline container is the outer sandbox. No privileged Docker capabilities.
    shell='cat > /tmp/level.html && exec timeout 30s chromium-headless-shell --no-sandbox --disable-gpu --no-first-run --disable-background-networking --dump-dom file:///tmp/level.html'
    args=['--memory=768m','--pids-limit=128','--tmpfs=/tmp:rw,nosuid,nodev,noexec,size=160m','--shm-size=96m',YARD,'sh','-c',shell]
    result=sandbox(args,head+body+'</script>',30)
    raw=html.unescape(result.split('<body>',1)[1].split('</body>',1)[0])
    return json.loads(raw)
def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('model',choices=['astra','neon','opus'])
    p.add_argument('out',type=Path)
    p.add_argument('jobs',nargs='+',choices=['P1','P2','P3','RT1','RT2','RT3','Y1','Y2'])
    a=p.parse_args()
    out=a.out/a.model
    out.mkdir(parents=True,exist_ok=True)
    def save(name, result):
        f=out/(name+'.json')
        payload=(dump(result)+'\n').encode()
        with f.open('xb') as fp:
            fp.write(payload)
        print(a.model, name, len(payload), hashlib.sha256(payload).hexdigest()[:12],flush=True)
    for j in a.jobs:
        n=j[-1]
        if j.startswith('P'):
            save(j,frost(a.model,n))
        elif j.startswith('RT'):
            for v in [3,4]:
                save(j+'-'+str(v),relay(a.model,n,v))
        else:
            for level in range(1,6):
                save(j+'-'+str(level),yard(a.model,int(n),level))
if __name__=='__main__':
    main()
