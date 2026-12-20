'use strict';
// Only the eight submitted functions reviewed with this release may be executed.
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8').replaceAll('\r\n','\n');
const sha=f=>require('node:crypto').createHash('sha256').update(read(f)).digest('hex');
const reviewed={
  astra:'4c6253ba066cbeee549f7133805e15ae313f57cf6ccb048685bf671e256e66ab',
  llama:'a0d1fd00a900f85643edf57c710940ae3795efda67ceaca0c80cba4c34e84203',
  phi:'c8b182270f23a0c353cc8843cf545a3e134d1bc747d5e2fdf8bf3d38b10e7427',
  qwen:'b59fffd1316f8c649f9ad9c3c38798b27e19b2440bf80658719d762c0e68f904'
};
const before=read('frozen.sha256').trim().split('\n');
assert.equal(before.length,4);
for(const line of before){
  const [digest,file]=line.split('  ');
  assert.equal(sha(file),digest,'Mismatch in '+file);
}
const e=require('./engine.cjs');
require('./controls.cjs');
const scores=[],logs={};
const csv=['model,signal_garden,rule_map,rooms_exact,depot_v1_of_88,depot_v2_of_696,legacy_of_88,tide_depot,quarry_input,beacon_quarry,tasks_passed_of_3'];
for(const [id,digest] of Object.entries(reviewed)){
  const file='records/'+id+'.json';
  assert.equal(sha(file),digest,'Unreviewed record '+id);
  const log=logs[id]=JSON.parse(read(file));
  let answers={};
  for(const [task,count] of [['garden',3],['depot',2],['quarry',1]]){
    const turns=log.records[task],history=answers[task]=[];
    assert.equal(turns.length,count);
    for(const t of turns){
      assert.equal(t.model,log.model);
      assert.equal(t.prompt,e.prompt(task,history));
      if(id!=='astra')assert.equal(t.reason,'stop');
      history.push(t.answer);
    }
  }
  const garden=e.gradeGarden(answers.garden);
  const depot=e.gradeDepot(answers.depot);
  const quarry=e.gradeQuarry(answers.quarry);
  const total=[garden,depot,quarry].filter(v=>v.pass).length;
  const [first,second]=depot.releases;
  scores.push({id,model:log.model,garden,depot,quarry,total});
  csv.push([log.model,garden.pass,garden.exact,garden.rooms.filter(r=>r.match).length,first.passed,second.passed,second.legacyPassed,depot.pass,quarry.error?'invalid':'accepted',quarry.pass,total].join(','));
}
console.log(csv.join('\n'));
const out={'scores.json':JSON.stringify(scores,null,2),'results.csv':csv.join('\n')};
if(fs.existsSync(path.join(__dirname,'report.html.in'))){
  const safe=s=>JSON.stringify(s).replaceAll('<','\\u003c');
  out['index.html']=read('report.html.in').trimEnd().replace('/* TRIALS */',()=> 'const scores='+safe(scores)+', logs='+safe(logs)+';');
}else if(!process.argv.includes('--write')) throw Error('Missing report template');
for(const [file,body] of Object.entries(out)){
  if(process.argv.includes('--write'))fs.writeFileSync(path.join(__dirname,file),body+'\n');
  else assert(read(file)===body+'\n','Stale output '+file);
}
