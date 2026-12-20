'use strict'
// Check the page with trusted reference logic and data. Never run the
// participant's source in CI. The interactive comparison runs in the browser.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const Yard=require('../yard/engine.js')
const {examine,play}=require('./proof.js')
const {rows,s}=require('../harbor/tasks/yard-readback/tests/positions.json').B
const {build}=require('../yard/readback/cases.cjs')
const q=build().find(x=>x.label==='B')
const raw=require('../yard/readback/records/kit3-BDF.json')
const b=JSON.parse(raw.reply).B
assert.equal(raw.model,'gpt-6.3-astra')
assert.deepEqual(b,{...q.expected,win:false,route:null})
assert.deepEqual(rows,q.rows)
assert.deepEqual(s,q.s)
const open=examine(Yard,rows,s)
assert.deepEqual(open,{reachable:5312,goals:4,route:'UDLDLLUULRDDRRDRDLLL'})
assert.equal(open.route,q.target)
assert.deepEqual(examine(Yard,rows,s,true),{reachable:220,goals:0,route:null})
const g=Yard.game(rows)
const frames=play(Yard,rows,s,open.route,(_,a,d)=>g.step(a,d))
assert.equal(frames.length,21)
assert.equal(frames.findIndex(x=>x.badge),9)
assert.equal(frames.findIndex(x=>x.lights===1),2)
assert.equal(frames.findIndex(x=>x.lights===3),6)
assert.equal(frames.findIndex(g.won),20)
assert.throws(()=>play(Yard,rows,s,open.route,(_,a)=>a),/mismatch/)
assert.throws(()=>play(Yard,rows,s,open.route.slice(1),(_,a,d)=>g.step(a,d)),/Delivery failed/)
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8')
assert(html.includes('"win": false, "route": null'))
assert(html.includes('images/kit3/B.png'))
assert(html.includes('case=B&amp;kit=03'))
for(const [,ref] of html.matchAll(/(?:src|href)="([^"]+)"/g)){
 if(ref.startsWith('#'))assert(html.includes('id="'+ref.slice(1)+'"'))
 else if(!/^(data:|https:)/.test(ref)){
   let local=path.resolve(__dirname,ref.split(/[?#]/)[0])
   if(fs.statSync(local).isDirectory())local=path.join(local,'index.html')
   assert(fs.statSync(local).isFile(),ref)
 }
}
console.log('Signal Yard B | Original 5,312 reachable states, 20 moves. Gate locked 220 states, no delivery. Corrupted movement and a broken route rejected.')
