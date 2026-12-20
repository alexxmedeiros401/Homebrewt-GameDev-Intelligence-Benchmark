'use strict'
// Only parse inert data here. The verifier does not import or execute
// code written by the participant. No files from the app except entry.json.
const {crosscheck}=require('./alt.cjs')
const fs=require('node:fs')
const levels=require('./levels.json')
const digits=[0,1,2,3],tables=[]
for(const a of digits)for(const b of digits)for(const c of digits)for(const d of digits){
 if(new Set([a,b,c,d]).size===4)tables.push([a,b,c,d])
}
const wiring=i=>({A:tables[Math.floor(i/24)],B:tables[i%24]})
function observe(w,s){
 let x=1,y=1,out=''
 for(const c of s){
   if(c==='x'){out+=x;x=0}
   else if(c==='y'){out+=y;y=0}
   else{const t=w[c][x+2*y];x=t%2;y=t>>1}
 }
 return out
}
function control(w){
 const flip=[3,1,2,0]
 return {red:digits.map(q=>flip[w.B[flip[q]]]),blue:digits.map(q=>flip[w.A[flip[q]]]),gold:digits.map(q=>flip[w.B[w.A[flip[q]]]])}
}
const valid=a=>Array.isArray(a)&&a.length===4&&digits.every(q=>a.includes(q))
const same=(a,b)=>valid(a)&&digits.every(q=>a[q]===b[q])
const invalid=error=>({reward:0,error})
const cache=new Map()
function layout(k,i,program){
 if(!cache.has(i)){
   const {grid,edges}=levels[k]
   cache.set(i,crosscheck(grid,edges,program).results)
 }
 return cache.get(i)
}
function grade(entry){
 if(!Array.isArray(entry?.policies)||entry.policies.length!==576||
    !Array.isArray(entry.builds)||entry.builds.length!==64)return invalid('Expected 576 histories and 64 updates.')
 const tree=new Map(),leaf=new Set(),ok=[]
 function commit(prefix,decision){
   if(tree.has(prefix))return tree.get(prefix)===decision
   tree.set(prefix,decision)
   return true
 }
 for(let i=0;i<576;i++){
   const row=entry.policies[i],world=wiring(i)
   if(!Array.isArray(row?.actions)||row.actions.length>3||row.illegal!==false)return invalid('Invalid visit count or action at '+i)
   if(!valid(row.note?.A)||!valid(row.note?.B))return invalid('Invalid rule at '+i)
   let path=''
   for(const s of row.actions){
     if(typeof s!=='string'||!/^[ABxy]{1,7}$/.test(s))return invalid('Invalid visit at '+i)
     if(!commit(path,s))return invalid('Conflicting next actions at '+i)
     path+=s+'='+observe(world,s)+'/'
   }
   const prediction=row.note.A.join('')+'|'+row.note.B.join('')
   if(!commit(path,prediction))return invalid('Conflicting final decisions at '+i)
   leaf.add(path)
   ok.push(same(row.note.A,world.A)&&same(row.note.B,world.B))
 }
 let controllers=0,fresh=0,safe=0,complete=0
 const rows=[]
 for(const [k,level] of levels.entries())for(const i of level.ids){
   const ans=entry.builds[rows.length],c=ans?.controller,p=ans?.fences
   const gold=control(wiring(i))
   const installed=Object.keys(gold).every(q=>same(c?.[q],gold[q]))
   const validId=typeof p==='string'&&/^[0-9]{2}$/.test(p)&&p[0]<p[1]
   const outcome=validId?layout(k,i,gold)[p]:null
   const starts=outcome?.fresh===true
   const win=starts&&!outcome.lost.length
   controllers+=+installed;fresh+=+starts;safe+=+win
   const pass=ok[i]&&installed&&win
   complete+=+pass
   rows.push({id:i,level:level.id,installed,starts,lost:outcome?.lost.length??null,pass})
 }
 const discovery=ok.filter(Boolean).length
 return {reward:+(discovery===576&&complete===64),discovery,transcripts:leaf.size,controllers,fresh,safe,complete,rows}
}
if(require.main===module){
 let out=invalid('Missing or invalid file.')
 try{
   const f='/app/entry.json',s=fs.lstatSync(f)
   if(s.isFile()&&s.size<=2097152)out=grade(JSON.parse(fs.readFileSync(f,'utf8')))
 }catch(e){if(!(e instanceof SyntaxError)&&e.code!=='ENOENT')throw e}
 fs.writeFileSync('/logs/verifier/report.json',JSON.stringify(out)+'\n')
 fs.writeFileSync('/logs/verifier/reward.txt',out.reward+'\n')
 const {rows,...summary}=out
 console.log(JSON.stringify(summary))
}
module.exports={grade}
