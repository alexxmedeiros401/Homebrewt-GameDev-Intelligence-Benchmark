'use strict'
// Offline regrade. Participant source is always a string. The only executable
// code used here is our evaluator. Optional isolated re-execution is in execute.py.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const assert=require('node:assert/strict'),{isDeepStrictEqual:same}=require('node:util')
const F=require('../frostline/trial.cjs'),V=require('../yard/readback/grade.cjs')
const S=require('../yard/score.cjs'),{worlds,trace}=require('../relay/bench.cjs')
const hf=require('../harbor/tasks/frostline/tests/grade.cjs')
const hr=require('../harbor/tasks/relay-match/tests/grade.cjs')
const hv=require('../harbor/tasks/yard-readback/tests/grade.cjs')
const {order}=F.prepare(),positions=require('../yard/readback/cases.cjs').build()
const file=n=>path.resolve(__dirname,n)
const read=n=>fs.readFileSync(file(n),'utf8').replace(/\r\n/g,'\n')
const json=n=>JSON.parse(read(n))
const hash=v=>crypto.createHash('sha256').update(v).digest('hex')
const plan=json('manifest.json'),reviewed=json('reviewed.json')
const procedure=json('procedure.json')
assert.equal(hash(read('manifest.json')),'7d1c90c9f4c2f927f492ddc5f2df21fb690dd64f97268456fb14a7e39c991419')
const base=Object.fromEntries(plan.rows.map(t=>{
  const r=json('../'+t.source+'/records/'+t.name+'.json')
  assert.equal(hash(r.prompt),t.sha256)
  for(const [f,h] of t.images)assert.equal(hash(fs.readFileSync(file('../yard/readback/images/'+f.slice(10)))),h)
  return [t.id,r]
}))
base.Y02=json('../yard/records/release-2.json')
const expected={astra:'gpt-6.3-astra',neon:'gemini-4-neon-high',opus:'claude-opus-5-5'}
const clean=t=>t.trim().replace(/^\x60\x60\x60(?:json)?\s*/i,'').replace(/\s*\x60\x60\x60$/,'')
const traceFolder=process.env.HB_TRACES?path.resolve(process.env.HB_TRACES):file('traces')
function modelRecords(model){
  const prev=model==='astra',answers=prev?base:json('answers/'+model+'.json')
  if(!prev){
    const p=procedure.observations[model]
    const rows=Object.values(answers)
    assert.equal(p.responses,rows.length)
    for(const [field,count] of [['inputReads','promptReads'],['nativeViews','nativeImageViews'],['commands','commands'],['failedCommands','failedCommands']]){
      assert.equal(rows.reduce((n,r)=>n+r.events[field],0),p[count])
    }
    assert.deepEqual(procedure.exceptions.filter(t=>t.configuration===model).map(t=>t.packet),p.protocolDeviations)
  }
  assert.deepEqual(Object.keys(answers).sort(),Object.keys(base).sort())
  assert.equal(Object.keys(answers).length,45)
  const counts=[]
  const responses={}
  for(const [id,x] of Object.entries(answers)){
    const prompt=id==='Y02'?require('../yard/prompt.cjs').second(answers.Y01.reply):base[id].prompt
    const images=(plan.rows.find(t=>t.id===id)?.images||[]).map(([n])=>n.slice(10)).sort()
    let commands
    if(prev){
      assert.equal(prompt,x.prompt)
      assert.equal(x.model,expected.astra)
      commands=x.observedAdditionalEvents.filter(y=>y==='command_execution').length
      if(images.length)assert.deepEqual(x.observedViews.slice().sort(),images.map(s=>s.split('/')[1]))
    }else{
      const [provider,requested]=plan.models[model==='neon'?0:1]
      assert.equal(x.executed,expected[model])
      assert.equal(x.provider,provider)
      assert.equal(x.requested,requested)
      assert.equal(hash(prompt),x.promptSha256)
      assert.equal(hash(x.reply),x.replySha256)
      assert(x.transport.includes('round2/input/'+(id==='Y02'?model+'-':'')+id+'.txt'))
      const z=x.events
      assert.equal(z.inputReads,1)
      assert.deepEqual(z.images,images)
      assert(z.nativeViews>=images.length)
      // The provider checked its running computation once on Neon T03.
      assert.deepEqual(z.other.filter(k=>k!=='notification'),model==='neon'&&id==='T03'?['manage_task.status']:[])
      commands=z.commands
      assert(Number.isInteger(z.failedCommands)&&z.failedCommands>=0&&z.failedCommands<=commands)
    }
    assert(Number.isInteger(commands)&&commands>=0)
    const cap={D:0,C:5,P:5}[id[0]]??12
    if('PLTY'.includes(id[0]))assert.equal(hash(x.reply),reviewed[model][id])
    counts.push({id,commands,cap,over:commands>cap})
    responses[id]=x.reply
  }
  return {counts,responses}
}
// A decision at any prefix has to be identical in every compatible
// world. A table indexed by the undisclosed machine would fail this check.
function policy(rows,limit){
  assert.equal(rows.length,worlds.length)
  const moves=new Map(),leaves=new Set()
  let exact=0,illegal=0,conflicts=0
  const commit=(h,x)=>{if(moves.has(h)&&moves.get(h)!==x)conflicts++;else moves.set(h,x)}
  for(const [i,row] of rows.entries()){
    let prefix=''
    if(row.illegal||!Array.isArray(row.actions)||row.actions.length>limit||row.actions.some(s=>typeof s!=='string'||!/^[ABxy]{1,7}$/.test(s))){illegal++;continue}
    for(const s of row.actions){
      commit(prefix,s)
      prefix+=s+'='+trace(worlds[i],s)+'/'
    }
    commit(prefix,JSON.stringify([row.note?.A,row.note?.B]));leaves.add(prefix)
    if(same(row.note?.A,worlds[i].A)&&same(row.note?.B,worlds[i].B))exact++
  }
  return {exact,illegal,conflicts,leaves:leaves.size}
}
const decisions=[['configuration','packet','task','case','prompt_map','commands','limit','correct_choice','exact_list_or_read','working_advice','full_pass','over_budget']]
const programs=[['configuration','submitted','check','correct','total','trace','collection_note']]
function aggregate(model){
  const {counts,responses}=modelRecords(model)
  const events=Object.fromEntries(counts.map(x=>[x.id,x]))
  const totals={model:expected[model],review:{},readback:{},program:[],transfer:[],releases:[],overBudget:counts.filter(x=>x.over)}
  const tr=k=>json(path.join(traceFolder,model,k+'.json'))
  const add=(id,k,num,total,ref)=>{
    const status=model==='astra'?'historical':
      procedure.observations[model].protocolDeviations.some(x=>id.split('+').includes(x))?'scratch-file deviation':
      model==='neon'&&id.includes('T03')?'extra status query':'no flagged deviation'
    programs.push([model,id,k,num,total,'traces/'+model+'/'+ref+'.json',status])
  }
  for(const row of plan.rows){
    const {id,name}=row,{commands,cap,over}=events[id]
    const text=responses[id]
    if(/^[DC]/.test(id)){
      const [mode,side,i]=name.split('-'),map=order[Number(id.slice(1))-1]
      assert.equal(map.id,side+'-'+i)
      const a=F.grade(map,text)
      const r=totals.review[mode]??={total:0,safe:0,exact:0,pass:0,usedCalculation:0}
      r.total++;r.safe+=+a.shipOK;r.exact+=+a.exact;r.pass+=+a.pass;r.usedCalculation+=+(commands>0)
      decisions.push([model,id,'frostline',map.id,mode,commands,cap,+a.shipOK,+a.exact,'',+a.pass,+over])
    }
    if(id[0]==='V'){
      const [mode,cases]=name.split('-'),g=V.grade(cases,text,positions)
      const r=totals.readback[mode]??={total:0,read:0,decision:0,help:0,pass:0}
      if(cases==='BDF'&&g.format){
        const h=hv.grade(JSON.parse(clean(text)))
        assert.deepEqual(g.items.map(q=>q.pass),h.items.map(q=>q.pass))
        assert.equal(h.reward,g.items.filter(q=>q.pass).length/3)
      }
      for(const a of g.items){
        r.total++;r.read+=+a.read;r.decision+=+a.decision;r.help+=+a.help;r.pass+=+a.pass
        decisions.push([model,id,'yard',a.label,mode,commands,cap,+a.decision,+a.read,+a.help,+a.pass,+over])
      }
    }
  }
  for(let n=1;n<=3;n++){
    const p=tr('P'+n),f=hf.grade(p)
    if(model==='astra')assert.deepEqual(p,json('../harbor/frostline-validation.json').trials[n+1].submission)
    totals.program.push(f)
    add('P0'+n,'full_reviews',f.passed,72,'P'+n)
    const k='RT'+n+'-',a=tr(k+'3'),b=tr(k+'4')
    if(model==='astra')assert.deepEqual(a,json('../relay/matched/runs/match-'+n+'.json'))
    const three=policy(a.policies,3),four=policy(b.policies,4)
    const result=hr.grade(a)
    if(result.discovery!==undefined)assert.equal(result.discovery,three.exact)
    const swapped=structuredClone(a)
    for(let i=0;i<64;i+=2){
      const [u,v]=swapped.builds.slice(i,i+2)
      const original=u.fences;u.fences=v.fences;v.fences=original
    }
    const control=hr.grade(swapped)
    const {rows,...out}=result
    const procedureNote=model==='astra'?'historical':
      procedure.observations[model].protocolDeviations.includes('L0'+n)?'scratch-file deviation':
      model==='neon'&&n===3?'extra status query':'no flagged deviation'
    totals.transfer.push({procedureNote,three,four,...out,swappedFresh:control.fresh,swappedSafe:control.safe})
    add('L0'+n,'discovery_3',three.exact,576,k+'3')
    add('L0'+n,'discovery_4',four.exact,576,k+'4')
    add('L0'+n+'+T0'+n,'whole_updates',result.complete??0,64,k+'3')
  }
  for(let rev=1;rev<=2;rev++){
    const scores=[]
    for(let level=1;level<=5;level++){
      const ref='Y'+rev+'-'+level,t=tr(ref)
      assert.equal(t.revision,rev);assert.equal(t.level,level)
      if(model==='astra')assert.deepEqual(t,json('../yard/measurements/r'+rev+'-'+level+'.json'))
      const s=S.grade(t)
      scores.push(s)
      for(const [k,v,d] of [['steps',s.correct,s.transitions],['saves',s.migrations,s.saves],['visuals',s.visuals,s.frames],['whole_board',+s.pass,1]]){
        if(d)add('Y0'+rev,k+'_level_'+level,v,d,ref)
      }
    }
    const sum=k=>scores.reduce((a,b)=>a+Number(b[k]),0)
    const fields=['pass','gameplay','mapped','correct','transitions','migrations','saves','visuals','frames','loss']
    totals.releases.push({rev,...Object.fromEntries(fields.map(k=>[k,sum(k)])),scores})
  }
  return totals
}

function validate(models=['astra','opus','neon']){
 const data=Object.fromEntries(models.map(m=>[m,aggregate(m)]))
 const csv=rows=>rows.map(r=>r.join(',')).join('\n')+'\n'
 assert.equal(decisions.length,1+models.length*54)
 assert.equal(programs.length,1+models.length*47)
 for(const m of models){
   const a=data[m]
   assert.equal(Object.keys(a.readback).length,5)
   assert(Object.values(a.readback).every(r=>r.total===6))
   assert(a.review.direct.total===12&&a.review.compute.total===12)
   assert(a.transfer.every(r=>![r.three,r.four].some(t=>t.conflicts)))
   const k=a.releases[1]
   console.log([m,'reviews',a.review.direct.pass,a.review.compute.pass,'readback',Object.values(a.readback).reduce((x,q)=>x+q.pass,0),'programs',a.program.map(x=>x.passed),'transfer',a.transfer.map(s=>[s.three.exact,s.four.exact,s.complete]),'releases',a.releases.map(x=>[x.pass,x.gameplay,x.mapped]),'saves',k.migrations,k.saves,'lost',k.loss,'over cap',a.overBudget])
 }
 if(models.length===3){
   const artifacts={'scores.json':JSON.stringify(data,null,2)+'\n','decisions.csv':csv(decisions),'programs.csv':csv(programs)}
   for(const [f,body] of Object.entries(artifacts)){
     if(process.argv.includes('--write')&&!process.env.HB_TRACES)fs.writeFileSync(file(f),body)
     else assert.equal(hash(read(f)),hash(body),'Regrade mismatch '+f)
   }
 }
 return data
}
if(require.main===module)validate()
module.exports={validate}
