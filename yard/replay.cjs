'use strict'
// Optional execution after source review. No submitted code executes in
// the Node host, the static evidence check, or the CI workflow.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {hash}=require('./controls.cjs')
const {chromium}=require(process.env.YARD_PLAYWRIGHT||'playwright-core')
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8').replace(/\r\n/g,'\n')
const output=process.argv[2]
assert(output&&path.resolve(output)!==path.resolve(__dirname),'Provide a new output directory')
fs.mkdirSync(output,{recursive:true})
require('./freeze.cjs')
const locked=JSON.parse(read('reviewed.json'))
async function run(){
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
   for(const revision of [1,2]){
     const entry=JSON.parse(read('records/release-'+revision+'.json'))
     assert.equal(hash(entry.reply),locked[revision-1])
     const code=entry.reply.trim().replace(/^\x60\x60\x60(?:javascript|js|node)?\s*/i,'').replace(/\s*\x60\x60\x60$/,'')
     const preamble="'use strict';\nwindow.player=(()=>{\n"+code+"\nreturn {initial,move,draw"+(revision===2?',migrate,choose':'')+"};\n})();"
     const ctx=await b.newContext({offline:true,permissions:[],serviceWorkers:'block',viewport:{width:576,height:448},deviceScaleFactor:1})
     await ctx.route('**/*',r=>r.abort())
     for(let level=0;level<5;level++){
       const p=await ctx.newPage()
       let timer
       try{
         const dest=path.resolve(output,'r'+revision+'-'+(level+1)+'.json')
         assert(!fs.existsSync(dest),'Refusing to overwrite existing results')
         await p.setContent('<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src '+String.fromCharCode(39)+'none'+String.fromCharCode(39)+'; script-src '+String.fromCharCode(39)+'unsafe-inline'+String.fromCharCode(39)+'">')
         for(const name of ['engine.js','levels.js','test-plan.js','capture.js'])await p.addScriptTag({content:read(name)})
         const task=async()=>{
           await p.addScriptTag({content:preamble})
           return p.evaluate(([n,r])=>capture(player,n,r),[level,revision])
         }
         const timed=new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Case timeout')),30000)})
         const trial=await Promise.race([task(),timed])
         clearTimeout(timer)
         fs.writeFileSync(dest,JSON.stringify(trial)+'\n')
         console.log('Recorded',revision,level+1,trial.actions.length,'states',trial.frames.length,'frames')
       }finally{clearTimeout(timer);await p.close()}
     }
     await ctx.close()
   }
   console.log('Chrome',b.version())
 }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
