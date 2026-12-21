"""Optional replay across two offline Chromium processes. No live account or profile."""
import argparse
import json
import subprocess
from pathlib import Path

from execute import ROOT, YARD, dump, hashtext, module, read, sandbox, source

# These host-created HTML strings are data for the child browser. No participant
# code is run by Python or by the Node process launching the two browsers.
WRAPPER = r"""
const fs=require('node:fs'),{execFileSync}=require('node:child_process')
const read=JSON.parse(fs.readFileSync(0,'utf8'))
const browser='chromium-headless-shell',target='/tmp/save-check.html'
const args=['--no-sandbox','--disable-gpu','--disable-background-networking','--disable-sync',
  '--user-data-dir=/tmp/clean-profile','--no-first-run','--dump-dom','file://'+target]
function run(html) {
  fs.writeFileSync(target,html)
  const dom=execFileSync(browser,args,{encoding:'utf8',timeout:30000,maxBuffer:5000000,stdio:['ignore','pipe','ignore']})
  const body=dom.split('<body>')[1].split('</body>')[0]
  return JSON.parse(body)
}
const version=execFileSync(browser,['--version'],{encoding:'utf8'}).trim()
const one=run(read[0])
const two=run(read[1])
console.log(JSON.stringify({version,one,two}))
"""

FIRST = r"""
const results=jobs.map(({level,rows,prefixes})=>{
  const key='board-'+level
  if(localStorage.getItem(key)!==null)throw Error('Profile already used')
  const states=prefixes.map(prefix=>{
    const {p,c,lights}=[...prefix].reduce((s,d)=>player.move(rows,s,d),player.initial(rows))
    return {p,c,lights}
  })
  const raw=JSON.stringify({version:1,level,states})
  localStorage.setItem(key,raw)
  return raw
})
"""

SECOND = r"""
const encode=s=>s.p+63*(s.c+63*(s.lights+4*(+!!s.badge)))
const results=jobs.map(({l,level,rows,routes})=>{
  const raw=localStorage.getItem('board-'+level)
  if(raw===null)throw Error('No stored game')
  const save=JSON.parse(raw)
  if(save.version!==1||save.level!==level||save.states.length!==routes.length)throw Error('Invalid save')
  const chosen=player.choose(l.rows,l.slots)
  const initial=save.states.map(s=>player.migrate(rows,s))
  let actions=0,delivered=0
  const final=initial.map((s,i)=>{
    let t={...s}
    for(const d of routes[i]) {t=player.move(rows,t,d);actions++}
    if(t.c===rows.join('').indexOf('D'))delivered++
    return encode(t)
  })
  return {level,raw,chosen,initial:initial.map(encode),final,delivered,actions}
})
"""


def run(model):
    plans=json.loads(subprocess.check_output(['node',str(ROOT/'distance.cjs'),'--input',model]))
    pages=[]
    for rev in [1,2]:
        before=rev==1
        jobs=[{'level':i+1,'rows':j['l']['rows'],'prefixes':j['prefixes']} if before else
              {'level':i+1,'l':j['l'],'rows':j['rows'],'routes':j['routes']} for i,j in enumerate(plans)]
        code=source(model,'Y0'+str(rev))
        names='initial,move' if before else 'move,choose,migrate'
        js="'use strict';\nconst player="+module(code,names)+';\nconst jobs='+dump(jobs)+';\n'
        js+=FIRST if before else SECOND
        js+='document.body.textContent=JSON.stringify(results);'
        if '</script' in js.lower():
            raise ValueError('Unexpected markup')
        head="""<!doctype html><meta charset=utf-8><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'"><body><script>"""
        pages.append(head+js+'</script>')
    args=['--memory=768m','--pids-limit=128','--tmpfs=/tmp:rw,nosuid,nodev,noexec,size=220m',
          '--shm-size=96m',YARD,'node','-e',WRAPPER]
    data=json.loads(sandbox(args,dump(pages),65))
    report={'browser':data['version'],'processes':2,'model':model,
            'replies':[read('reviewed.json')[model][k] for k in ['Y01','Y02']],'results':[]}
    if len(data['one'])!=5 or len(data['two'])!=5:
        raise ValueError('Missing board')
    for plan,raw,r in zip(plans,data['one'],data['two']):
        if r['raw']!=raw:
            raise ValueError('Save bytes changed')
        result={'level':r['level'],'slot':r['chosen'],'bytes':len(raw.encode('utf8')),
                'before':hashtext(raw),'after':hashtext(dump(r['initial'])),'final':hashtext(dump(r['final'])),
                'count':len(r['initial']),'delivered':r['delivered'],'actions':r['actions']}
        if result!=plan['expected']:
            raise ValueError('Replay mismatch '+dump(result))
        report['results'].append(result)
    print(model,data['version'],sum(q['delivered'] for q in report['results']),
          sum(q['actions'] for q in report['results']),flush=True)
    return report


if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('out',type=Path)
    p.add_argument('models',nargs='+',choices=['astra','opus','neon'])
    a=p.parse_args()
    a.out.mkdir(parents=True,exist_ok=True)
    for name in a.models:
        value=run(name)
        with (a.out/(name+'.json')).open('x',encoding='utf8',newline='\n') as f:
            f.write(json.dumps(value,indent=2)+'\n')
