'use strict'
// Check the page with trusted reference logic and data. Never run the
// participant's source in CI. The interactive comparison runs in the browser.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const Yard=require('../yard/engine.js')
const {examine,play,routes}=require('./proof.js')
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
for(const key of ['neon','opus']){
 const record=require('../replication/answers/'+key+'.json').V08
 const reply=JSON.parse(record.reply.trim().replace(/^\x60\x60\x60json\s*/,'').replace(/\s*\x60\x60\x60$/,''))
 assert.deepEqual(reply.B,{...q.expected,win:true,route:routes[key]})
 assert.equal(record.promptSha256,require('node:crypto').createHash('sha256').update(raw.prompt).digest('hex'))
 const moves=play(Yard,rows,s,routes[key],(_,a,d)=>g.step(a,d))
 assert.equal(moves.findIndex(g.won),key==='neon'?20:26)
 assert.equal(moves.findIndex(t=>t.c!==s.c),key==='neon'?4:20)
 assert.equal(moves.findIndex(t=>t.badge),9)
}
assert.equal(routes.neon,open.route)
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
const scores=require('../replication/scores.json')
const {fixture,build:comparison}=require('./compare.js')
const distances=require('../replication/distance.json'),w=distances.witness
const moves=comparison(Yard,require('../yard/levels.js'))
assert.deepEqual(moves.saved,w.state)
assert.equal(moves.before.length,w.before.length)
assert.equal(fixture.prefix,w.prefix)
assert.equal(fixture.level,w.level)
for(const m of ['astra','neon','opus']){
 const code=m==='astra'?'longer':'quick'
 assert.equal(fixture[code],w.paths[m].slot)
 assert.equal(moves[code].route.length,w.paths[m].route.length)
}
const z=distances.combined
assert.deepEqual([z.equal,z.otherShorter,z.astraShorter,w.gap],[3024,1492,178,16])
for(const x of [z.equal,z.otherShorter,z.astraShorter])assert(html.includes('<strong>'+x.toLocaleString('en-US')+'</strong>'))
const labels=['astra','neon','opus']
assert.deepEqual(Array.from(html.matchAll(/<meter min="0" max="30" value="(\d+)">/g),q=>Number(q[1])),
 labels.map(k=>Object.values(scores[k].readback).reduce((n,x)=>n+x.pass,0)))
for(const tag of labels){
  const r=scores[tag].releases[1],example=r.scores[0]
  assert.deepEqual([r.saves,r.migrations,r.loss,r.pass],[4694,4694,0,5])
  assert.deepEqual([example.oldDistance,example.distance,example.saves,example.loss,example.chosen],[14,22,1419,0,10])
  for(const rev of [1,2])assert(html.includes('../replication/frames/'+tag+'-'+rev+'.png'))
}
for(const [,ref] of html.matchAll(/(?:src|href)="([^"]+)"/g)){
 if(ref.startsWith('#'))assert(html.includes('id="'+ref.slice(1)+'"'))
 else if(!/^(data:|https:)/.test(ref)){
   let local=path.resolve(__dirname,ref.split(/[?#]/)[0])
   if(fs.statSync(local).isDirectory())local=path.join(local,'index.html')
   assert(fs.statSync(local).isFile(),ref)
 }
}
console.log('Signal Yard B | Original 5,312 reachable states, 20 moves. Gate locked 220 states, no delivery. Corrupted movement and a broken route rejected.')
