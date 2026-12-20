'use strict'
const A=require('./rules.js'),C=require('./checks.cjs')
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
require('./lock.cjs')
const prompt=require('./brief.cjs')
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8').replace(/\r\n/g,'\n')
function verify(){
 const all=A.cases(),checks=C.unit(all)
 const rev=require('../scores.json').scores.filter(s=>s.rev===2)
 assert.deepEqual(rev.map(s=>s.chosen),A.slots)
 const kits={},results=[],controls=[]
 function report(name,kit){
   const measurements=JSON.parse(read('pixels/'+name+'.json'))
   assert.equal(measurements.name,name)
   const geometry=A.fits(kit,all)
   const visual=A.visual(all,measurements.records)
   assert.equal(geometry.tested,19251);assert.equal(visual.views,1572)
   assert.equal(visual.observations,66628)
   return {name,geometry,visual,chrome:measurements.chrome,pass:geometry.pass&&visual.pass}
 }
 for(const [key,kit] of Object.entries(C.designs())){
   const r=report(key,kit)
   assert.ok(r.geometry.pass)
   if(key==='buried')assert.deepEqual(r.visual.misses,{worker:1572})
   else assert.ok(r.pass)
   controls.push(r)
 }
 const durations=[]
 let prev=0
 for(const id of ['01','02','03']){
   const r=JSON.parse(read('records/kit-'+id+'.json'))
   assert.equal(r.id,id);assert.equal(r.mode,'kit')
   assert.equal(r.prompt,prompt)
   assert.equal(r.model,'gpt-6.3-astra')
   const a=Date.parse(r.started),b=Date.parse(r.finished)
   assert.ok(b>=a&&a>=prev);prev=b
   durations.push(b-a)
   const protocol=r.observedAdditionalEvents.length===0
   try{kits[id]=A.parse(r.reply)}
   catch(e){results.push({name:id,protocol,rejected:e.message,pass:false});continue}
   const result=report(id,kits[id])
   results.push({...result,protocol,pass:result.pass&&protocol})
 }
 const file=(f,content)=>{
   if(process.argv.includes('--build'))fs.writeFileSync(path.join(__dirname,f),content)
   else assert.ok(read(f)===content,'Regenerate '+f+' after review')
 }
 file('scores.json',JSON.stringify({checks,durations,controls,results},null,2)+'\n')
 file('art.js',"'use strict'\n// Parsed numeric data, keys and hex colors. See records/ for raw submissions.\nconst KITS="+JSON.stringify(kits)+'\nconst TRIALS='+JSON.stringify(results)+'\n')
 return results
}
if(require.main===module)for(const r of verify()){
 console.log('Kit',r.name,'pass',r.pass,'geometry',r.geometry?.faults,r.geometry?.overlaps,'occluded views',r.visual?.badViews,'lowest',r.visual?.low,'signals',r.visual?.misses,r.rejected||'')
}
module.exports={verify}
