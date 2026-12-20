'use strict'
// Optional, offline capture. Pass --controls or a previously collected kit ID.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {chromium}=require(process.env.YARD_PLAYWRIGHT||'playwright-core')
const A=require('./rules.js'),check=require('./checks.cjs')
const mode=process.argv[2]||'--controls',out=path.resolve(process.argv[3]||'.')
if(!['--controls','01','02','03'].includes(mode))throw Error('Specify --controls or 01, 02, 03')
const all=A.cases(),kits=mode==='--controls'?check.designs():{[mode]:A.parse(require('./records/kit-'+mode+'.json').reply)}
const schedule=all.map(({rows,frames})=>({rows,frames}))
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
   const ctx=await browser.newContext({offline:true,serviceWorkers:'block'})
   await ctx.route('**/*',route=>route.abort())
   const p=await ctx.newPage()
   await p.setContent('<canvas></canvas>')
   for(const f of ['../../frostline/assets/three.js','../levels.js','../engine.js','../test-plan.js','rules.js','render.js'])
     await p.addScriptTag({path:path.resolve(__dirname,f)})
   await p.evaluate(()=>{window.viewer=yardStage(document.querySelector('canvas'),true)})
   fs.mkdirSync(out,{recursive:true})
   for(const [name,kit] of Object.entries(kits)){
     const records=[]
     for(const batch of schedule){
       const r=await p.evaluate(({kit,rows,frames})=>{
         const results=[]
         for(const id of frames){
           const n=viewer.draw(rows,Yard.decode(id,2),kit).length
           for(const side of [0,1]){
             viewer.view(side)
             results.push(viewer.counts(n))
           }
         }
         return results
       },{kit,...batch})
       records.push(...r)
     }
     const report={name,chrome:browser.version(),records}
     const v=A.visual(all,records)
     fs.writeFileSync(path.join(out,name+'.json'),JSON.stringify(report)+'\n',{flag:'wx'})
     console.log(name,v)
     if(['ring','solid'].includes(name))assert.ok(v.pass)
     if(name==='buried')assert.deepEqual(v.misses,{worker:v.views})
   }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
