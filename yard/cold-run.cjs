'use strict'
// Optional browser test on the two reviewed Signal Yard responses only.
// Provide a new isolated workspace. No default Chrome profile is ever opened.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {chromium}=require(process.env.YARD_PLAYWRIGHT||'playwright-core')
const {plan,passive}=require('./cold-check.cjs')
const {hash}=require('./controls.cjs')
const {codes}=require('./verify.cjs')
const Y=require('./engine.js')
const replies=require('./reviewed.json')
for(const r of [1,2])assert.equal(hash(require('./records/release-'+r+'.json').reply),replies[r-1])
assert(process.argv[2],'Provide an unused folder for a temporary Chrome profile and the report')
const runDir=path.resolve(process.argv[2])
fs.mkdirSync(runDir)
const profile=path.join(runDir,'profile')
fs.mkdirSync(profile)
const all=Array.from({length:5},(_,k)=>plan(k))
const report={engine:'Chrome',version:null,opened:0,origins:5,replies,results:[],control:null}
async function launch(rev){
 const context=await chromium.launchPersistentContext(profile,{headless:true,channel:'chrome',offline:true,serviceWorkers:'block',permissions:[],args:['--disable-background-networking','--disable-sync','--no-first-run']})
 report.opened++
 const version=context.browser()?.version()||await context.pages()[0].evaluate(()=>navigator.userAgent.match(/(?:Headless)?Chrome\/([\d.]+)/)[1])
 if(report.version)assert.equal(report.version,version)
 report.version=version
 const doc='<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src '+String.fromCharCode(39)+'none'+String.fromCharCode(39)+'; script-src '+String.fromCharCode(39)+'unsafe-inline'+String.fromCharCode(39)+'"><title>Signal Yard '+rev+'</title>'
 await context.route('**/*',r=>/^https:\/\/depot[1-5]\.invalid\/$/.test(r.request().url())?r.fulfill({contentType:'text/html',body:doc}):r.abort())
 try{
   for(const [k,job] of all.entries()){
     const p=await context.newPage()
     try{
       await p.goto('https://depot'+(k+1)+'.invalid/')
       const code="'use strict';window.player=(()=>{\n"+codes(rev)+"\nreturn {initial,move,draw"+(rev===2?',migrate,choose':'')+"};})();"
       await p.addScriptTag({content:code})
       if(rev===1){
         const raw=await p.evaluate(({rows,prefixes,level})=>{
           if(localStorage.getItem('yard')!==null)throw Error('Not a clean profile')
           const states=prefixes.map(prefix=>{
             const {p,c,lights}=[...prefix].reduce((s,d)=>player.move(rows,s,d),player.initial(rows))
             return {p,c,lights}
           })
           const result=JSON.stringify({version:1,level,states})
           localStorage.setItem('yard',result)
           return result
         },{rows:job.l.rows,prefixes:job.prefixes,level:k+1})
         assert.equal(hash(raw),job.expected.before)
       }else{
         // Read old storage before new defaults or game inputs can be written.
         const raw=await p.evaluate(()=>localStorage.getItem('yard'))
         assert.equal(hash(raw),job.expected.before)
         const chosen=await p.evaluate(({rows,slots})=>player.choose(rows,slots),job.l)
         assert.equal(chosen,job.slot)
         for(const item of k===0?[job,plan(0,47)]:[job]){
           const {rows,routes,slot}=item
           const out=await p.evaluate(({rows,routes,level})=>{
             const {version,level:saved,states}=JSON.parse(localStorage.getItem('yard'))
             if(version!==1||saved!==level||states.length!==routes.length)throw Error('Bad saved version')
             const initial=states.map(s=>player.migrate(rows,s))
             let actions=0,delivered=0
             const final=initial.map((s,i)=>{
               if(routes[i]===null)return null
               let state={...s}
               for(const d of routes[i]){actions++;state=player.move(rows,state,d)}
               if(state.c===rows.join('').indexOf('D'))delivered++
               return state
             })
             return {initial,final,actions,delivered}
           },{rows,routes,level:k+1})
           const result={level:k+1,slot,bytes:Buffer.byteLength(raw),before:hash(raw),after:hash(JSON.stringify(out.initial.map(Y.encode))),final:hash(JSON.stringify(out.final.map(s=>s===null?null:Y.encode(s)))),count:out.initial.length,delivered:out.delivered,actions:out.actions}
           assert.deepEqual(result,item.expected)
           if(slot===47)report.control=result
           else report.results.push(result)
         }
       }
     }finally{await p.close()}
   }
 }finally{await context.close()}
}
async function main(){
 await launch(1)
 await launch(2)
 const file=path.join(runDir,'restart.json')
 fs.writeFileSync(file,JSON.stringify(report,null,2)+'\n',{flag:'wx'})
 passive(file)
 console.log('Ran two processes on Chrome',report.version)
}
main().catch(e=>{console.error(e);process.exitCode=1})
