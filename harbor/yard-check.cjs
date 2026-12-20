'use strict'
// Replay plain JSON without Docker or model access. Compare the port with the
// original item grader, the exact inputs and reports from four local trials.
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs')
const sha=x=>require('node:crypto').createHash('sha256').update(x).digest('hex')
const read=p=>fs.readFileSync(path.resolve(__dirname,p))
const root='tasks/yard-readback/',src='../yard/readback/'
const {grade}=require('./tasks/yard-readback/tests/grade.cjs')
const {grade:original}=require('../yard/readback/grade.cjs')
const board=require('./tasks/yard-readback/tests/positions.json')
const positions=require('../yard/readback/cases.cjs').build()
const validation=require('./yard-validation.json')
const task=read(root+'instruction.md').toString()
const record=mode=>JSON.parse(read(src+'records/'+mode+'-BDF.json'))
const answer=mode=>JSON.parse(record(mode).reply)
const stored=record('kit3')
assert.equal(validation.harbor,'0.30.0')
assert.match(validation.taskDigest,/^sha256:[a-f0-9]{64}$/)
assert.ok(read('dataset.toml').toString().includes('name = "homebrewt/yard-readback"\ndigest = "'+validation.taskDigest+'"'))
assert.deepEqual(read(root+'tests/engine.js'),read('../yard/engine.js'))
for(const line of stored.prompt.split('\n').slice(2)){
 if(line&&!line.startsWith('Return just one JSON'))assert(task.includes(line))
}
assert.deepEqual(Object.keys(board),[...'BDF'])
for(const id of 'BDF'){
 const {rows,s}=positions.find(x=>x.label===id)
 assert.deepEqual(board[id],{rows,s})
 assert.deepEqual(read(root+'environment/yard-pics/kit3/'+id+'.png'),read(src+'images/kit3/'+id+'.png'))
}
// Compare the same three items in all presentations, without adding trials.
function compare(raw){
 const actual=grade(JSON.parse(raw)),prior=original('BDF',raw,positions)
 assert.equal(actual.total,3)
 for(const [i,v] of actual.items.entries()){
   const a=prior.items[i]
   assert.deepEqual([v.id,v.read,v.decision,v.format,v.advice,v.pass],
     [a.label,a.read,a.decision,a.valid,a.help,a.pass])
 }
 assert.equal(actual.reward,prior.items.filter(q=>q.pass).length/3)
 return actual
}
for(const mode of ['text','flat','kit1','kit2','kit3'])compare(record(mode).reply)
const edited=answer('kit3'),other=answer('kit1')
for(const field of ['map','p','c'])assert.deepEqual(edited.B[field],other.B[field])
for(const field of ['win','route']){
 assert.notDeepEqual(edited.B[field],other.B[field])
 edited.B[field]=other.B[field]
}
const ideal=read(root+'solution/reference.json').toString()
const receipts=[
 ['reference','oracle',ideal,3],
 ['empty','nop','{}\n',0],
 ['recorded','yard_replay:Recorded',stored.reply,2],
 ['control','yard_replay:RouteControl',JSON.stringify(edited),3]
]
assert.equal(validation.trials.length,receipts.length)
for(const [i,[label,agent,raw,passed]] of receipts.entries()){
 const report=compare(raw)
 assert.equal(report.passed,passed)
 assert.deepEqual(validation.trials[i],{label,agent,mode:'separate',answerSha256:sha(raw),report})
}
const b=grade(answer('kit3')).items[0]
assert(b.read&&!b.decision&&!b.advice&&b.minimumMoves===20)
const exact=JSON.parse(ideal)
const change=x=>compare(JSON.stringify({...exact,B:{...exact.B,...x}})).items[0]
for(const patch of [{p:0},{c:0},{map:exact.B.map.map(r=>r.replace('#','.'))}]){
 const result=change(patch)
 assert(!result.read&&result.advice&&!result.pass)
}
for(const patch of [{win:false,route:null},{route:'R'},{route:' '+exact.B.route},{extra:1}]){
 const result=change(patch)
 assert(result.read&&!result.advice&&!result.pass)
}
for(const missing of [null,{},[],42,'',true])assert.equal(grade(missing).reward,0)
assert(change({route:exact.B.route+'U'}).pass)
assert.equal(grade({D:exact.D}).passed,1)
console.log('Signal Yard | 3 original images, 4 Harbor receipts. Recorded 2/3, diagnostic edit 3/3. Five presentations agree with the original item grader.')
