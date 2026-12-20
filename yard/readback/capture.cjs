'use strict'
// Offline fresh capture from the reviewed second release and its shipped art kits.
const {chromium}=require(process.env.YARD_PLAYWRIGHT||'playwright-core')
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {build,modes}=require('./cases.cjs')
if(!process.argv[2])throw Error('Supply an unused destination')
const folder=path.resolve(process.argv[2])
fs.mkdirSync(folder)
const all=build()
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
   const ctx=await browser.newContext({offline:true,serviceWorkers:'block',deviceScaleFactor:1})
   await ctx.route('**/*',r=>r.abort())
   const p=await ctx.newPage()
   await p.setContent('<canvas id="gpu"></canvas><canvas id="flat" width="576" height="448"></canvas>')
   for(const f of ['../../frostline/assets/three.js','../levels.js','../engine.js','../test-plan.js','../submitted.js','../spatial/rules.js','../spatial/art.js','../spatial/render.js'])
    await p.addScriptTag({path:path.resolve(__dirname,f)})
   await p.evaluate(()=>{window.viewer=yardStage(document.querySelector('#gpu'))})
   for(const mode of modes.slice(1)){
     const dir=path.join(folder,mode)
     fs.mkdirSync(dir)
     for(const {label,rows,s,view} of all){
       const data=await p.evaluate(({mode,rows,s,view})=>{
         if(mode==='flat'){
           const c=document.querySelector('#flat'),ctx=c.getContext('2d',{willReadFrequently:true})
           ctx.reset()
           ENTRIES[1].draw(ctx,rows,s)
           return c.toDataURL()
         }
         viewer.draw(rows,s,KITS['0'+mode[3]]);viewer.view(view)
         return document.querySelector('#gpu').toDataURL()
       },{mode,rows,s,view})
       assert.ok(data.startsWith('data:image/png;base64,'))
       fs.writeFileSync(path.join(dir,label+'.png'),Buffer.from(data.split(',')[1],'base64'))
     }
   }
   console.log('Chrome',browser.version(),'frames',all.length*(modes.length-1))
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
