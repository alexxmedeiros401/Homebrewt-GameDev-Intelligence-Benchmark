'use strict';
// Run from any directory. Only the author-supplied reference programs run here.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {execFileSync} = require('node:child_process');
const task=path.join(__dirname,'tasks','tide-depot');
const {grade}=require(path.join(task,'tests','verify.cjs'));
const env=path.join(task,'environment');
const cwd=fs.mkdtempSync(path.join(os.tmpdir(),'tide-depot-'));
function run(...args) {
  return execFileSync(process.execPath,['engine.cjs',...args],{cwd,encoding:'utf8'});
}
try {
  fs.copyFileSync(path.join(env,'engine.cjs'),path.join(cwd,'engine.cjs'));
  fs.copyFileSync(path.join(env,'step.cjs'),path.join(cwd,'step.cjs'));
  for(const phase of ['launch','update']){
    const absent=grade(phase,{});
    assert.equal(absent.reward,0);
    if(phase==='launch'){
      run('build',phase);
      const idle=grade(phase,JSON.parse(fs.readFileSync(path.join(cwd,phase+'.json'))));
      assert.equal(idle.reward,0);
    }
    fs.copyFileSync(path.join(task,'steps',phase,'solution','step.cjs'),path.join(cwd,'step.cjs'));
    run('build',phase);
    const table=JSON.parse(fs.readFileSync(path.join(cwd,phase+'.json')));
    const oracle=grade(phase,table);
    assert.equal(oracle.reward,1);
    assert.equal(oracle.checks,phase==='launch'?88:696);
    assert.equal(oracle.legacyMatched,phase==='launch'?0:88);
    console.log(phase,oracle);
    const route=run('play',phase,'right','take','right','use','right','right');
    assert.match(route,/"x":4,"cell":false,"gate":true,"points":25/);
    function fault(test,change) {
      const copy=structuredClone(table);
      for(const id of Object.keys(copy)){
        const [s,key]=JSON.parse(id);
        if(test(s,key)) change(copy[id],s);
      }
      const bad=grade(phase,copy);
      assert.equal(bad.reward,0);
      assert(bad.firstFailure);
      return bad;
    }
    fault((s,k)=>s.x===2&&!s.gate&&k==='right',v=>v.x=3);
    fault((s,k)=>s.gate&&s.x===2&&k==='use',v=>v.points=50);
    fault(s=>s.x===4,v=>v.x=0);
    if(phase==='update'){
      const old=fault(s=>s.high===undefined,v=>delete v.anchor);
      assert.equal(old.matched,608);
      fault((s,k)=>s.x===2&&s.high&&s.gate&&k==='right',v=>v.x=3);
      fault((s,k)=>s.x!==4&&s.anchor===3&&s.high&&k==='fall',v=>v.anchor=2);
      fault((s,k)=>s.x!==4&&s.anchor===3&&s.high&&k==='fall',v=>v.x=3);
      fault((s,k)=>s.x===3&&s.high&&k==='save',v=>v.anchor=3);
      const lines=run('play',phase,'right','take','right','use','right','save','tide','fall','tide','fall');
      assert.match(lines,/fall {"x":2,.*"high":true,"anchor":3}/);
      assert.match(lines,/fall {"x":3,.*"high":false,"anchor":3}/);
    }
  }
  console.log('Passed both references. Rejected both empty tables, idle launch and 11 injected faults.');
} finally {
  for(const f of ['engine.cjs','step.cjs','launch.json','update.json']){
    fs.rmSync(path.join(cwd,f),{force:true});
  }
  fs.rmdirSync(cwd);
}
