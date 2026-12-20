'use strict'
const {chromium}=require(process.env.SCREEN_PLAYWRIGHT||'playwright-core')
const {build}=require('./cases.cjs')
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const out=process.argv[2]
assert(out,'Give an empty destination for the twelve screenshots')
fs.mkdirSync(out,{recursive:true})
async function run(){
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
   const p=await b.newPage({viewport:{width:896,height:768},deviceScaleFactor:1,offline:true,permissions:[],serviceWorkers:'block'})
   await p.route('**/*',a=>a.abort())
   await p.setContent('<!doctype html><style>body{margin:0;background:radial-gradient(#14526a,#0b3548)}main{width:896px;height:768px}canvas{display:block}</style><main><canvas></canvas></main>')
   for(const f of ['assets/three.js','ice.js','scene.js'])await p.addScriptTag({path:path.join(__dirname,'..',f)})
   await p.evaluate(()=>{window.stage=frostStage(document.querySelector('main'))})
   for(const m of build()){
     const info=await p.evaluate(async m=>{
       const board=Frost.board(m.grid,m.edges)
       const info=stage.render({board,rails:m.pair,s:board.initial})
       await new Promise(requestAnimationFrame)
       return info
     },m)
     assert.equal(info.renderer,'three-r180')
     const file=path.resolve(out,m.name+'.png')
     assert(!fs.existsSync(file))
     await p.screenshot({path:file})
   }
   console.log('Renders complete',b.version())
 }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
