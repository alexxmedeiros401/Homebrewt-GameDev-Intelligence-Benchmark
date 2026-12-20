'use strict'
// Replay the geometry/collision expectations and check the saved pixel measurements.
// Re-rendering is a separate browser test described in README.md.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const {trials}=require('./trials.json')
const {trials:runs}=require('../../harbor/frostline-validation.json')
const {prepare}=require('../trial.cjs')
const {bank}=prepare()
const release=runs[2].submission.map(r=>r.ship)
assert.equal(fs.readFileSync(path.join(__dirname,'cases.js'),'utf8').trim(),'window.RELEASES='+JSON.stringify(release))
const counts=bank.map(({grid})=>{
 let c=0
 for(let j=0;j<grid.length;j++)for(let i=0;i<grid.length;i++){
   if(grid[j][i]==='#')continue
   if(j&&grid[j-1][i]!=='#')c+=2
   if(i&&grid[j][i-1]!=='#')c+=2
 }
 return c
})
assert.equal(counts.reduce((n,v)=>n+v,0),8086)
assert.equal(trials.length,156)
for(const [i,[w,h]] of [[640,480],[320,320]].entries()){
 const batch=trials.slice(i*78,(i+1)*78)
 assert.deepEqual(batch.slice(0,72).map(r=>r.map),bank.map(r=>r.id))
 assert.deepEqual(batch.slice(72).map(r=>r.fault),['hide','rotate','shift','brake','tower','physics'])
 for(const r of batch){
   const n=bank.findIndex(b=>b.id===r.map)
   assert.equal(r.code,release[n])
   assert.equal(r.w,w);assert.equal(r.h,h);assert.equal(r.tested,counts[n])
   assert(r.min>=6)
   assert.deepEqual(Object.keys(r.signal),['fence0','fence1','x','y','tower'])
   assert.equal(r.pass,r.fault==='ok')
   assert.equal(r.pass,r.shape.every(Boolean)&&!r.errors&&Object.values(r.signal).every(v=>v>=r.min))
   assert.deepEqual(r.failed,({hide:['fence0'],brake:['x'],tower:['tower']})[r.fault]||[])
   assert.deepEqual(r.shape,[!['rotate','shift'].includes(r.fault),true])
   assert.equal(r.errors,r.fault==='physics'?4:0)
 }
}
console.log('Verified 144 stored reference measurements, 12 controls and 8,086 directed transitions per size.')
