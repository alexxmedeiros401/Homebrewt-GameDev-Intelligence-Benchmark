'use strict'
// Host-side replay checks result files and grader behavior. It never loads
// a submitted JS function. The program replays themselves ran in Harbor.
const {prepare,digest,grade,input,codePrompt}=require('./trial.cjs')
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const read=s=>fs.readFileSync(path.join(__dirname,s),'utf8').replace(/\r\n/g,'\n')
const json=s=>JSON.parse(read(s))
const dir='../harbor/tasks/frostline/'
const grader=require(dir+'tests/grade.cjs')
const {trials}=json('../harbor/frostline-validation.json')
const {order,bank}=prepare()
assert.deepEqual(trials.map(t=>t.run),['control-oracle','control-nop','model-1','model-2','model-3'])
assert.equal(read(dir+'solution/ice.js'),read('ice.js'))
assert.equal(read(dir+'tests/crosscheck.cjs'),read('crosscheck.cjs'))
for(const sub of ['environment','tests'])assert.deepEqual(json(dir+sub+'/maps.json'),bank.map(input))
const outside=new Set(order.map(t=>t.id))
const seen=new Set()
for(const [index,t] of trials.entries()){
  assert.equal(t.verifier,'separate')
  assert.equal(t.taskDigest,trials[0].taskDigest)
  assert(read('../harbor/dataset.toml').includes(t.taskDigest))
  assert.equal(t.submissionHash,digest(JSON.stringify(t.submission)+'\n'))
  assert.deepEqual(grader.grade(t.submission),t.result)
  assert.equal(t.result.reward,+(index!==1))
  if(index<2)continue
  const r=json('records/program-'+(index-1)+'.json')
  assert.equal(r.prompt,codePrompt())
  assert.equal(r.mode,'program')
  assert.equal(r.id,String(index-1))
  assert.equal(r.model,'gpt-6.3-astra')
  assert.equal(digest(r.reply),t.programDigest)
  assert(!seen.has(t.programDigest))
  seen.add(t.programDigest)
  assert(read('../harbor/frost_replay.py').includes(t.programDigest))
  assert.equal(t.adapter,'frost_replay:Attempt'+(index-1))
  const extra=bank.filter((row,i)=>{
    assert(grade(row,JSON.stringify(t.submission[i])).pass)
    return !outside.has(row.id)
  })
  assert.equal(extra.length,60)
  console.log(t.run,'72/72 including all 60 outside direct review')
}
const good=trials[0].submission
const faults=[
  a=>{a[0].ship=a[0].unsafe[0]},
  a=>{a[0].unsafe.pop()},
  a=>{a[0].unsafe.push(a[0].ship)},
  a=>{a.pop()},
  a=>{a[1]={ship:'00',unsafe:[]}},
  a=>{a[1].unsafe=false},
  a=>{[a[0],a[1]]=[a[1],a[0]]}
]
for(const modify of faults){
  const a=structuredClone(good)
  modify(a)
  assert.equal(grader.grade(a).reward,0)
}
const alternative=structuredClone(good)
const i=bank.findIndex(t=>t.safe.length>1)
alternative[i].ship=bank[i].safe.find(p=>p!==good[i].ship)
alternative[0].unsafe.reverse()
assert.equal(grader.grade(alternative).reward,1)
console.log('Harbor regrade matched. One other valid release passed. All seven faulty submissions were rejected.')
