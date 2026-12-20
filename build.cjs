/* Package the replay and the per-submission CSV deterministically. No external dependencies. */
'use strict';
const fs=require('node:fs'), path=require('node:path'), Lab=require('./lab.js');
const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8').replaceAll('\r\n','\n').trim();
const data=file=>JSON.parse(read(file));
const inline=obj=>JSON.stringify(obj).replaceAll('<','\\u003c');
const logs=['runs.json','phi.json','qwen.json'].map(data);
const html=read('web/page.html')
  .replace('__LIB__',()=>read('lab.js'))
  .replace('__DATA__',()=>inline(logs)+';\nconst probes='+inline(data('probe.json')))
  .replace('__IMAGES__',()=>inline(data('web/views.json')))
  .replace('__SCRIPT__',()=>read('web/view.js'));
const rows=[['model','seed','condition','predicted_bits','power','shaft_cm','ramp_cm','correct_gate','shaft_fits','staff_pass','can_deliver','lift_required','build_pass','overall_pass','shortest_win','win_without_power']];
for(const log of logs)for(const r of log.runs)for(const mode of Lab.modes){
  const v=Lab.result(r,mode),c=v.checks;
  rows.push([log.model,r.seed,mode,v.note?'bits '+v.note:'n/a',v.level.power,
    v.level.shaft,v.level.ramp,c.rule,c.shaft,c.staff,c.deliver,c.required,v.pass,v.success,
    v.on.win?.join(' > ')||'none',v.off.win?.join(' > ')||'none']);
}
const csv=rows.map(row=>row.map(cell=>'"'+String(cell).replaceAll('"','""')+'"').join(',')).join('\n');
for (const [file,content] of Object.entries({'index.html':html,'results.csv':csv})) {
  if(process.argv.includes('--check')){
    if(read(file)!==content) throw new Error('Stale '+file+'. Run node build.cjs.');
    console.log('Verified '+file);
  } else fs.writeFileSync(path.join(__dirname,file),content+'\n');
}
