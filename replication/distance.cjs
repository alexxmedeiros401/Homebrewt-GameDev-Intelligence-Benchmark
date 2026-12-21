'use strict'
// Exploratory paired diagnostic. Primary pass criteria stay unchanged.
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict')
const Yard = require('../yard/engine.js'), Plan = require('../yard/test-plan.js')
const levels = require('../yard/levels.js'), scores = require('./scores.json')
const {plan} = require('../yard/cold-check.cjs')
const models = ['astra','neon','opus']
function restartInput(model) {
  assert(models.includes(model))
  return levels.map((l,i) => plan(i,scores[model].releases[1].scores[i].chosen))
}
function diagnostic() {
  const columns = ['board','index','worker','crate','lights','launch','astra','neon','opus']
  const rows = [columns], byLevel = []
  let witness = null
  const groups = models.map(m=>restartInput(m))
  for (const [i,l] of levels.entries()) {
    const old = Yard.game(l.rows), original = old.scan()
    const games = groups.map((g,j)=>{
      const packet = g[i], trace = require('./traces/'+models[j]+'/Y2-'+(i+1)+'.json')
      const {game,scan,migrants} = Plan.task(l,packet.slot)
      assert.equal(trace.tested,packet.slot)
      assert.deepEqual(migrants.map(Yard.encode),trace.migrations)
      return {packet,trace,game,scan,migrants}
    })
    for (let j=0;j<original.saves.length;j++) {
      const s = original.saves[j], key=Yard.encode(s)
      const prefix = original.paths[original.index.get(key)]
      assert.deepEqual([...prefix].reduce((u,d)=>old.step(u,d),old.start),s)
      const before=original.from(s)
      const routes=games.map(({packet,trace,game,scan,migrants})=>{
        const route=packet.routes[j]
        assert.equal(typeof route,'string')
        let state=migrants[j]
        for(const d of route) {
          const at=scan.index.get(Yard.encode(state))
          state=game.step(state,d)
          assert.equal(trace.actions[at][Yard.dirs.indexOf(d)],Yard.encode(state))
        }
        assert(game.won(state))
        assert(route.length>=before.length)
        return route
      })
      const lengths=routes.map(r=>r.length)
      rows.push([i+1,j,s.p,s.c,s.lights,before.length,...lengths])
      const gap=Math.max(...lengths)-Math.min(...lengths)
      // Largest gap, first in canonical board / save order on ties.
      if(!witness||gap>witness.gap) witness={gap,level:i+1,index:j,state:s,prefix,before,
        paths:Object.fromEntries(models.map((m,k)=>[m,{slot:games[k].packet.slot,route:routes[k]}]))}
    }
    byLevel.push(tally(rows.slice(1).filter(r=>r[0]===i+1)))
  }
  return {csv:rows.map(r=>r.join(',')).join('\n')+'\n',
          summary:{models,witness,byLevel,combined:tally(rows.slice(1))}}
}
function tally(rows) {
  assert(rows.every(r=>r[7]===r[8]))
  const totals=Object.fromEntries(['launch',...models].map((name,j)=>[name,rows.reduce((n,r)=>n+r[5+j],0)]))
  return {count:rows.length,totals,astraShorter:rows.filter(r=>r[6]<r[7]).length,
    otherShorter:rows.filter(r=>r[6]>r[7]).length,equal:rows.filter(r=>r[6]===r[7]).length,
    maxGap:Math.max(...rows.map(r=>Math.abs(r[6]-r[7])))}
}
if(require.main===module){
  if(process.argv[2]==='--input'){
    process.stdout.write(JSON.stringify(restartInput(process.argv[3])))
  }else{
    const {csv,summary}=diagnostic()
    const output={'distance.csv':csv,'distance.json':JSON.stringify(summary,null,2)+'\n'}
    for (const [file,body] of Object.entries(output)) {
      const dst=path.join(__dirname,file)
      if(process.argv.includes('--write'))fs.writeFileSync(dst,body)
      else assert.equal(fs.readFileSync(dst,'utf8').replace(/\r\n/g,'\n'),body)
    }
    for (const m of models){
      const r = require('./restarts/'+m+'.json')
      assert.equal(r.browser,'Chromium 156.0.8078.159')
      assert.equal(r.processes,2)
      assert.equal(r.model,m)
      assert.deepEqual(r.replies,['Y01','Y02'].map(k=>require('./reviewed.json')[m][k]))
      assert.deepEqual(r.results,restartInput(m).map(p=>p.expected))
      assert.equal(r.results.reduce((n,t)=>n+t.actions,0),summary.combined.totals[m])
      assert.equal(r.results.reduce((n,t)=>n+t.delivered,0),4694)
    }
    console.log('Rechecked restart reports, saved states and deliveries.',summary.combined)
  }
}
module.exports={restartInput,diagnostic}
