'use strict'
require('./freeze.cjs')
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {worlds,trace,build,canon,fixed}=require('./bench.cjs')
const prompts=require('./prompt.cjs')
const {plan}=require('./worlds.cjs')
const {read,order,jobs}=require('./jobs.cjs')
const {grade,note}=require('./grade.cjs')
const {digest}=require('../frostline/trial.cjs')
const {board}=require('./polar.js')
const readText=f=>fs.readFileSync(path.join(__dirname,f),'utf8').replace(/\r\n/g,'\n')
const pins=JSON.parse(readText('reviewed.json'))
const get=f=>JSON.parse(readText(f))
function scripts(group){
  // Secondary analysis. Measure every fixed schedule this particular
  // adaptive policy actually used. No claim about unobserved schedules.
  const paths=[...new Set(group.map(k=>k.history.map(y=>y[0]).join('/')))].sort()
  return paths.map(path=>{
    const words=path.split('/')
    const outcomes=worlds.map(w=>words.map(q=>trace(w,q)).join('/'))
    const counts=new Map()
    for(const out of outcomes)counts.set(out,(counts.get(out)||0)+1)
    return {path,distinct:counts.size,singletons:[...counts.values()].filter(n=>n===1).length}
  }).sort((a,b)=>b.distinct-a.distinct)
}
function evaluate(write=false){
 const rows=plan(true),summary=[],demo=[]
 assert.equal(rows.length,576)
 assert.equal(new Set(worlds.map(w=>fixed.map(q=>trace(w,q)).join('/'))).size,576)
 const csv=[['pair','limit','world','map','visits','compatible','prediction','truth','exact','controller_given_truth','layout_given_controller','build_given_truth','end_to_end','own_fences','supplied_fences','installed_fences']]
 for(let k=1;k<=3;k++){
   for(const mode of ['learn','build']){
     const key=mode+'-'+k,r=get('records/'+key+'.json')
     assert.equal(r.prompt,prompts[mode])
     assert.equal(r.mode,mode)
     assert.equal(r.id,String(k))
     assert.equal(r.model,'gpt-6.3-astra')
     assert.equal(digest(r.reply),pins[key])
     assert(r.observedAdditionalEvents.filter(q=>q==='command_execution').length<=12)
   }
   const {learning,installs,cases}=jobs(k,rows)
   assert.deepEqual(installs.map(o=>o.w),order.map(x=>x.world))
   const places=[]
   for(let base=0;base<cases.length;base+=1000)places.push(...read('place-'+k+'-'+base/1000))
   assert.deepEqual(places.map(p=>p.key),cases.map(q=>q.key))
   for(const [j,batch] of learning.entries()){
     assert.deepEqual(batch.map(q=>q.id),rows.map(r=>r.id))
     const {scores,...result}=grade(rows,batch,installs,places,j+3)
     const paths=scripts(batch)
     summary.push({pair:k,...result,secondary:{n:paths.length,best:paths[0],worst:paths.at(-1),scripts:paths}})
     console.log('Pair',k,'budget',j+3,'| discovery',result.exact,'transfer',result.transfer,'layout',result.placement,'chain',result.chain,'| best observed fixed schedule',paths[0].distinct)
     const stream=[]
     for(const s of scores){
       const {id}=s, r=rows[id], {map,world,gold,ok}=r
       const raw=batch[id]
       csv.push([k,j+3,id,map.id,s.probes,s.count,s.predicted,canon(world),+s.exact,+s.supplied.correct,+s.installed.layout,+s.supplied.working,+s.pass,s.own.pair,s.supplied.pair,s.installed.pair])
       if(s.pass){
          const b=board(map.grid,map.edges,gold),g=b.game(s.own.pair)
          assert(g.won(g.replay(b.initial,g.solve().from(b.initial))))
       }
       if(j===0)stream.push([raw.history,s.predicted,s.own.pair,s.own.program,s.pass])
     }
     if(j===0)demo.push({fixed:paths[0],n:paths.length,result,stream})
   }
 }
 const evidence={'summary.json':JSON.stringify(summary,null,2)+'\n','scores.csv':csv.map(a=>a.join(',')).join('\n')+'\n',
   'data.js':'window.RELAY='+JSON.stringify({keys:worlds.map(canon),levels:rows.map(r=>r.map.id),demo})+'\n'}
 for(const [name,text] of Object.entries(evidence)){
   if(write)fs.writeFileSync(path.join(__dirname,name),text)
   else assert.equal(digest(readText(name)),digest(text),name+' has drifted')
 }
 console.log('All records and both movement checkers agree.')
}
if(require.main===module)evaluate(process.argv.includes('--write'))
module.exports={scripts,evaluate}
