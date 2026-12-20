'use strict'
require('./lock.cjs')
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict')
const {build}=require('./cases.cjs')
const {controls,score}=require('./grade.cjs')
const {plan}=require('./brief.cjs')
const cases=build(),read=name=>fs.readFileSync(path.join(__dirname,name),'utf8').replace(/\r\n/g,'\n')
const rows=[],blocks=[]
controls()
let last=0
for(const {id,mode,prompt} of plan()){
 const r=JSON.parse(read('records/'+mode+'-'+id+'.json'))
 assert.equal(r.id,id);assert.equal(r.prompt,prompt);assert.equal(r.mode,mode)
 assert.equal(r.model,'gpt-6.3-astra');assert.equal(r.requestedModel,r.model)
 const a=Date.parse(r.started),b=Date.parse(r.finished)
 assert(last<=a&&b>a)
 last=b
 const shell=r.observedAdditionalEvents.filter(v=>v==='command_execution').length
 const views=r.observedViews.length
 const consistent=shell<=12&&r.observedAdditionalEvents.filter(v=>v==='dynamic_tool').length===views&&r.observedAdditionalEvents.length===shell+views&&
   (mode==='image'?[...id].every(c=>r.observedViews.includes(c+'.png'))&&r.observedViews.every(s=>[...id].map(t=>t+'.png').includes(s)):views===0)
 blocks.push({id,mode,shell,views,consistent,seconds:+((b-a)/1000).toFixed(3)})
 rows.push(...score(id,r.reply,cases).map(item=>({block:id,mode,...item})))
}
function report(mode){
 const r=rows.filter(v=>v.mode===mode)
 const sum=k=>r.filter(m=>m[k]).length
 return {mode,decisions:sum('verdict'),falseShip:r.filter(v=>v.chosen==='ship'&&v.expected==='hold').length,falseHold:r.filter(v=>v.chosen==='hold'&&v.expected==='ship').length,missing:r.filter(v=>v.chosen==='missing').length,exactBoards:sum('exact'),counts:sum('counts'),freshRoutes:sum('win'),all:sum('pass'),cases:r.length}
}
function pair(k){
 const totals={both:0,imageOnly:0,textOnly:0,neither:0}
 for(const m of cases){
   const ok=mode=>rows.find(r=>r.name===m.name&&r.mode===mode)[k]
   totals[ok('image')?(ok('text')?'both':'imageOnly'):(ok('text')?'textOnly':'neither')]++
 }
 return totals
}
const aggregate=['image','text'].map(report),paired={decisions:pair('verdict'),complete:pair('pass')}
const results={aggregate,paired,blocks,rows}
const keys=Object.keys(rows[0])
const csv=[keys.join(','),...rows.map(row=>keys.map(k=>row[k]).join(','))].join('\n')+'\n'
for(const [file,value] of [['scores.json',JSON.stringify(results,null,2)+'\n'],['results.csv',csv]]){
 if(process.argv.includes('--write'))fs.writeFileSync(path.join(__dirname,file),value)
 else assert.equal(read(file),value)
}
console.table(aggregate)
console.table(paired)
console.table(blocks)
if(!blocks.every(b=>b.consistent))console.warn('A block needs separate reporting. Check observed events.')
