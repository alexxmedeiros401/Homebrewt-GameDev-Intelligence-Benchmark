"""Run only the six reviewed recordings in disposable offline Node containers."""
from pathlib import Path
import json,subprocess,hashlib,sys,re
ROOT=Path(__file__).resolve().parent
IMAGE='node:24.16.0-bookworm-slim@sha256:2c87ef9bd3c6a3bd4b472b4bec2ce9d16354b0c574f736c476489d09f560a203'
def dump(v):return json.dumps(v,separators=(',',':'),ensure_ascii=True)
def read(name):return json.loads((ROOT/name).read_text(encoding='utf-8'))
def getcode(key):
    js=read('records/'+key+'.json')['reply']
    assert read('reviewed.json')[key]==hashlib.sha256(js.encode()).hexdigest()
    return re.sub(r'\s*\x60\x60\x60$', '',re.sub(r'^\x60\x60\x60(?:javascript|js|node)?\s*','',js.strip(),flags=re.I))
def run(submission, names, engine, tag):
    out=ROOT/'batches'/(tag+'.json')
    if out.exists():return read(out.relative_to(ROOT))
    source="'use strict';\nconst answer=(()=>{\n"+submission+'\nreturn {'+names+'};\n})();\n'+engine
    proc=subprocess.run(['docker','run','--rm','-i','--network','none','--read-only','--user','node',
        '--cap-drop=ALL','--security-opt=no-new-privileges','--pids-limit=32','--cpus','1','--memory','512m',
        IMAGE,'timeout','180s','node','--max-old-space-size=360','-'],input=source.encode('utf-8'),
        capture_output=True,timeout=215)
    if proc.returncode:
        print(tag,'exit',proc.returncode,proc.stderr[:450].decode('utf-8','replace'),flush=True)
        raise SystemExit(1)
    result=json.loads(proc.stdout)
    out.write_bytes((dump(result)+'\n').encode())
    print(tag,'rows',len(result),flush=True)
    return result
def helper(args):
    out=subprocess.check_output(['node','jobs.cjs']+list(args),cwd=ROOT)
    return json.loads(out)
def one(i):
    code=getcode('learn-'+i)
    build=getcode('build-'+i)
    worlds=helper(['sources'])
    for limit in [3,4]:
        engine="const worlds="+dump(worlds)+",limit="+str(limit)+r""";
const data=worlds.map(({id,world})=>{
 const history=[]
 let error=null,value=null
 const probe=(word)=>{
   if(history.length>=limit||typeof word!=='string'||!/^[ABxy]{1,7}$/.test(word)){
     error='illegal probe';throw Error('illegal probe')
   }
   let x=1,y=1,readout=''
   for(const c of word){
     if(c==='x'){readout+=x;x=0}
     else if(c==='y'){readout+=y;y=0}
     else {let t=world[c][x+2*y];x=t%2;y=t>>1}
   }
   history.push([word,readout])
   return readout
 }
 try{value=answer.learn(probe,limit)??null}catch{error=error||'exception'}
 return {id,history,value,error}
})
console.log(JSON.stringify(data.sort((a,b)=>a.id-b.id)))
"""
        run(code,'learn',engine,'learn-'+i+'-'+str(limit))
    engine="const input="+dump(worlds)+r""";
console.log(JSON.stringify(input.map(({world:w})=>{
 let result=null
 try{result=answer.configure(structuredClone(w))??null}catch{}
 return {w,result}
})))
"""
    run(build,'configure,place',engine,'install-'+i)
    questions=helper(['targets',i])
    for base in range(0,len(questions),1000):
        chunk=questions[base:base+1000]
        engine="const input="+dump(chunk)+r""";
console.log(JSON.stringify(input.map(({key,controller,level})=>{
 let result=null
 try{result=answer.place(controller,level)??null}catch{}
 return {key,result}
})))
"""
        run(build,'configure,place',engine,'place-'+i+'-'+str(base//1000))
if __name__=='__main__':
    (ROOT/'batches').mkdir(exist_ok=True)
    for i in sys.argv[1:]:one(i)
