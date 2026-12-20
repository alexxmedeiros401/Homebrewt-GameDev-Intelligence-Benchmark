'use strict'
// Verify inert recorded data. Never import the code in a model submission.
require('../freeze.cjs')
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const {board}=require('../polar.js'), {build,canon,worlds}=require('../bench.cjs')
const {digest}=require('../../frostline/trial.cjs')
const {inputs,study,audit}=require('./design.cjs')
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8').replace(/\r\n/g,'\n')
const data=name=>JSON.parse(read(name))
const harbor='../../harbor/'
const task=harbor+'tasks/relay-match/'
const {grade}=require(task+'tests/grade.cjs')
function verify(write=false){
 for(const line of read('frozen.sha256').trim().split('\n')){
   const [sha,name]=line.split('  ')
   assert.equal(digest(read(name)),sha,name+' changed')
 }
 for(const d of ['environment','tests'])assert.deepEqual(data(task+d+'/levels.json'),inputs())
 assert.equal(read(task+'tests/alt.cjs'),read('../alt.cjs'))
 for(const n of ['polar.js','strategy.cjs','bench.cjs'])assert.equal(read(task+'solution/'+n),read('../'+n))
 assert(read(harbor+'relay_replay.py').includes(digest(read('../reviewed.json'))))
 const {trials}=data('harbor-validation.json')
 const levels=study()
 const prior=audit(require('../worlds.cjs').plan())
 assert.deepEqual(prior,{levels:72,universal:72})
 assert.deepEqual(trials.map(t=>t.run),['match-oracle','match-empty','match-1','match-2','match-3'])
 const orig=data('runs/match-oracle.json')
 const csv=[['pair','level','world','other','fences','saves','fresh','safe','swapped','swapped_fresh','swapped_saves_lost','example_prefix','example_prior_win','example_reachable_states']]
 const raw=[],summary=[]
 for(const [j,t] of trials.entries()){
   assert.equal(t.verifier,'separate')
   assert.equal(t.taskDigest,trials[0].taskDigest)
   assert(read(harbor+'dataset.toml').includes(t.taskDigest))
   const file='runs/'+t.run+'.json'
   assert.equal(t.submissionHash,digest(read(file)))
   const r=data(file)
   assert.deepEqual(grade(r),t.result)
   if(j===0)assert.equal(t.result.reward,1)
   if(j===1){assert.equal(t.result.reward,0);continue}
   if(j>=2){
     const k=j-1
     assert.equal(t.agent,'relay_replay:Pair'+k)
     const first=data('../batches/learn-'+k+'-3.json')
     const identical=first.every(({history,value},i)=>JSON.stringify(history.map(o=>o[0]))===JSON.stringify(r.policies[i].actions)&&canon(value)===canon(r.policies[i].note))
     console.log('Pair',k,'source actions and guesses match previous replay',identical)
     const inverted=structuredClone(r),out=[]
     for(let n=0;n<levels.length;n++){
       const left=r.builds[n*2],right=r.builds[n*2+1]
       inverted.builds[n*2].fences=right.fences
       inverted.builds[n*2+1].fences=left.fences
     }
     const swap=grade(inverted)
     for(let h=0;h<64;h++){
       const level=levels[h>>1],d=h%2,id=level.ids[d],item=r.builds[h]
       const b=board(level.grid,level.edges,build(worlds[id])),p=b.old()
       const c=inverted.builds[h].fences
       const {fresh,lost}=b.assess(c,p),first=lost[0]
       const path=first===undefined?'':p.graph.to(first)
       const route=first===undefined?'':p.graph.from(first)
       const region=first===undefined?null:b.game(c).solve([first])
       if(region){
         assert.equal(p.v1.replay(b.initial,path),first)
         assert(p.v1.won(p.v1.replay(first,route)))
         assert(!region.states.some(b.game(c).won))
       }
       assert.equal(swap.rows[h].lost,lost.length)
       assert.equal(swap.rows[h].starts,fresh)
       const safe=level.safe[d].includes(item.fences)
       assert.equal(t.result.rows[h].pass,safe&&t.result.rows[h].installed)
       csv.push([k,level.id,id,level.ids[1-d],item.fences,level.saves,+t.result.rows[h].starts,+safe,c,+fresh,lost.length,path,route,region?.states.length??''])
       out.push(item.fences)
     }
     summary.push({pair:k,sourceReplayIdentical:identical,discovery:t.result.discovery,controller:t.result.controllers,complete:t.result.complete,swappedFresh:swap.fresh,swappedSafe:swap.safe})
     raw.push(out)
   }
 }
 const errors=[
   x=>{x.policies[0].actions[0]='x'},
   x=>{x.policies[0].actions.push('x')},
   x=>{x.policies[0].actions[0]='A'.repeat(8)},
   x=>{x.policies[0].note.A=[0,1,2,3].reverse()},
   x=>{x.builds[0].controller.red.reverse()},
   x=>{x.builds[0].fences=x.builds[1].fences},
   x=>{x.builds[0].fences='55'},
   x=>{x.builds.pop()}
 ]
 for(const error of errors){const a=structuredClone(orig);error(a);assert.equal(grade(a).reward,0)}
 const positive=structuredClone(orig),idx=levels.findIndex(r=>r.safe[0].length>1)
 positive.builds[2*idx].fences=levels[idx].safe[0].find(v=>v!==positive.builds[2*idx].fences)
 assert.equal(grade(positive).reward,1)
 const reports={
   'results.csv':csv.map(row=>row.join(',')).join('\n')+'\n',
   'levels.js':'window.MATCHED='+JSON.stringify({levels:levels.map(({safe,...map})=>map),picks:raw})+'\n',
   'scores.json':JSON.stringify({prior,maps:levels.length,saves:levels.reduce((s,t)=>s+t.saves,0),safeChoices:levels.flatMap(t=>t.safe.flat()).length,summary},null,2)+'\n'
 }
 for(const [name,body] of Object.entries(reports)){
   if(write)fs.writeFileSync(path.join(__dirname,name),body)
   else assert.equal(digest(read(name)),digest(body),name+' changed')
 }
 console.table(summary)
 console.log('Matched update replays passed. All 8 injected failures rejected and a valid alternative accepted.')
}
if(require.main===module)verify(process.argv.includes('--write'))
module.exports={verify}
