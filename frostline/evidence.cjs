'use strict'
// Recompute evidence from recorded final answers. Never evaluate submitted code.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {digest,prepare,prompt,codePrompt,grade}=require('./trial.cjs')
const {board,choices}=require('./ice.js')
const {verify}=require('./controls.cjs')
const dir=__dirname
const read=name=>fs.readFileSync(path.join(dir,name),'utf8').replace(/\r\n/g,'\n')
const data=name=>JSON.parse(read(name))
const csv=rows=>rows.map(row=>row.map(cell=>String(cell??'')).join(',')).join('\n')+'\n'
const sum=a=>a.reduce((x,y)=>x+y,0)
const models={direct:'Astra · direct',compute:'Astra · tools allowed',phi:'Phi-4 Mini 3.8B',qwen:'Qwen2.5-Coder 7B',llama:'Mannix Llama 3.1 8B'}
function assemble(dev=false){
  require('./freeze.cjs')
  const {bank,order}=prepare(),totals=verify({bank,order})
  const records={},summaries=[],maps=[],cases=[],results=[['mode','map','valid','selected_fences','selected_patch_safe','saves_lost_by_selection','rejection_set_exact','full_pass','missed_bad','rejected_good','rejected_own_choice','shell_events']]
  const patches=[['map','fences','fresh_win','eligible_saves','lost_saves','all_pass','fresh_route','first_lost_save_path','old_winning_suffix','reachable_states_after_migration','first_lost_state_row_col_lit_spent']]
  const byID=new Map()
  let totalExposures=0
  for(const r of bank){
    const b=board(r.grid,r.edges),old=b.old()
    let lost=0
    for(const z of r.results){
      let ex=null,history,oldWin,size,k
      if(z.lost.length){
        ex=b.assess(z.pair,old).lost[0];k=b.key(ex)
        history=old.graph.to(ex);oldWin=old.graph.from(ex)
        const closure=b.game(z.pair).solve([ex])
        assert(!closure.can(ex))
        assert(closure.states.every(t=>!b.game(z.pair).won(t)))
        size=closure.states.length
      }
      if(z.fresh)lost+=z.lost.length
      patches.push([r.id,z.pair,+z.fresh,r.saves.length,z.lost.length,+(z.fresh&&!z.lost.length),z.path,history,oldWin,size,k?.replaceAll(',','/')])
    }
    totalExposures+=r.saves.length*r.candidates.length
    maps.push({id:r.id,grid:r.grid,edges:r.edges,saves:r.saves.length,candidates:r.candidates.length,bad:r.unsafe.length,losses:lost})
    byID.set(r.id,r)
  }
  totals.affected=maps.filter(x=>x.bad).length
  totals.exposures=totalExposures
  const orig=read('local.py')
  for(const [mode,name] of Object.entries(models)){
    const scores=[]
    for(const r of order){
      const file='records/'+mode+'-'+r.id+'.json'
      if(dev&&!fs.existsSync(path.join(dir,file)))continue
      const a=data(file)
      assert.equal(a.id,r.id);assert.equal(a.mode,mode)
      assert.equal(a.prompt,prompt(r,mode))
      if(mode==='direct'||mode==='compute'){
        assert.equal(a.model,'gpt-6.3-astra')
        assert.equal(a.requestedModel,a.model)
        assert(Date.parse(a.started)<=Date.parse(a.finished))
      }else{
        assert(orig.includes("'"+mode+"': (\""+a.model+'","'+a.digest+'")'))
        assert.deepEqual(a.schema.properties.ship.enum,r.candidates)
        assert.deepEqual(a.schema.properties.unsafe.items.enum,r.candidates)
        assert.equal(a.options.seed,1701+order.indexOf(r))
      }
      const s=grade(r,a.reply)
      s.id=r.id;s.commands=a.observedAdditionalEvents?.filter(x=>x==='command_execution').length
      s.conflict=s.unsafe?.includes(s.ship)||false
      scores.push(s)
      results.push([mode,r.id,+s.valid,s.ship,+s.shipOK,s.lostShip,+s.exact,+s.pass,s.missed?.length,s.over?.length,+s.conflict,s.commands])
    }
    records[mode]=scores
    const count=k=>scores.filter(s=>s[k]).length
    const lists=scores.filter(s=>s.unsafe)
    summaries.push({mode,name,total:scores.length,valid:count('valid'),safe:count('shipOK'),exact:count('exact'),pass:count('pass'),
      missed:sum(lists.map(s=>s.missed.length)),falseAlarm:sum(lists.map(s=>s.over.length)),inconsistent:count('conflict'),
      selectedLosses:sum(scores.map(s=>s.lostShip)),tools:sum(scores.map(s=>+(s.commands>0)))})
  }
  const examples=records.direct
  let x=examples.find(s=>s.valid&&!s.shipOK)
  const primary=x?{id:x.id,pair:x.ship,source:'Astra direct pick'}:(x=examples.find(s=>s.missed?.length))?
  {id:x.id,pair:x.missed[0],source:'Astra missed regression'}:{id:order[0].id,pair:order[0].unsafe[0],source:'Generated example'}
  for(const row of order){
    const picks={}
    for(const mode of Object.keys(models)){
      const rec=records[mode].find(s=>s.id===row.id)
      if(rec)picks[mode]={pair:rec.ship,pass:rec.pass,safe:rec.shipOK}
    }
    cases.push({id:row.id,picks})
  }
  const a=records.direct, b=records.compute
  const pairs={better:0,worse:0,both:0,neither:0}
  for(const d of a){
    const m=b.find(s=>s.id===d.id)
    if(m)pairs[m.pass?(d.pass?'both':'better'):(d.pass?'worse':'neither')]++
  }
  return {out:{'patches.csv':csv(patches),'results.csv':csv(results),'scores.json':JSON.stringify({totals,summaries,pairs,records},null,2)+'\n',
  'study.js':'window.STUDY='+JSON.stringify({totals,summaries,pairs,primary,cases,maps})+'\n'},totals,summaries,primary}
}
if(require.main===module){
  const dev=process.argv.includes('--preview')
  const {out,totals,summaries,primary}=assemble(dev)
  for(const [file,content] of Object.entries(out)){
    if(dev||process.argv.includes('--write'))fs.writeFileSync(path.join(dir,file),content)
    else assert.equal(digest(read(file)),digest(content),file+' has drifted')
  }
  console.log(totals,primary);console.table(summaries)
}
module.exports={assemble}
