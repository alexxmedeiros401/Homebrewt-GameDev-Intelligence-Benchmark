'use strict';
const $=s=>document.getElementById(s), models=['Mannix Llama 3.1 8B','Phi-4 Mini 3.8B','Qwen2.5-Coder 7B'];
const labels={inferred:'A · Model note',given:'B · Rule given',fixed:'C · Controller given'};
const desc={rule:'All four switch settings',shaft:'Shaft fits the site and cabin',staff:'Staff can walk to the clinic',deliver:'Medicine can reach the clinic',required:'No delivery without the lift'};
const sets=records.flatMap((d,i)=>d.runs.flatMap(r=>Lab.modes.map(mode=>({i,r,...Lab.result(r,mode)}))));
const first=sets.findIndex(x=>x.i===0&&x.seed===91&&x.mode==='given');
const title=x=>models[x.i]+' · '+x.seed+' · '+labels[x.mode][0];
let cur,level,g,st,cut,fix,path,idx,timer=null,step;
const changed=(x)=>x.note!==null&&x.note!==Lab.spec;
const verdict=(pass)=>'<span class="'+(pass?'ok':'fail')+'">'+(pass?'Pass':'Fail')+'</span>';
function select(i){
  idx=i;cur=sets[i];$('select').value=i;$('filter').value=cur.i;
  cut=!cur.checks.required;fix=false;step=0;
  update();summary();trail();
}
function update(){
  level={...cur.level};
  if(fix)level.ramp=120;
  g=Lab.grade(level);
  $('which').textContent=fix?'Edited example · unscored':labels[cur.mode]+'  /  Seed '+cur.seed;
  $('numbers').textContent=level.power+'  ·  Shaft '+level.shaft+' cm  ·  Ramp '+level.ramp+' cm';
  $('checks').innerHTML=Object.entries(desc).map(([k,v])=>'<div class="row"><span>'+v+'</span>'+verdict(g.checks[k])+'</div>').join('');
  $('verdict').textContent=g.pass?'Build passes':'Build fails';$('verdict').className='v '+(g.pass?'ok':'fail');
  const reasons=[];
  if(!g.checks.required)reasons.push('A 200 cm trolley fits on this ramp. The courier can skip the lift in two moves.');
  if(!g.checks.staff)reasons.push('The ramp is too narrow for staff. They need 90 cm.');
  if(!g.checks.rule)reasons.push('The controller returns '+g.table+' instead of 0110 for inputs 00, 01, 10 and 11.');
  if(!g.checks.shaft)reasons.push('A safe shaft must be 220 to 250 cm wide.');
  if(!g.checks.deliver)reasons.push('No delivery route exists.');
  if(g.pass)reasons.push('Staff can walk up the ramp, but the trolley needs the lift. Cutting power blocks every delivery route.');
  if(changed(cur))reasons.push('The discovery note was '+cur.note+'. The full attempt fails even if the build works.');
  $('why').textContent=reasons.join(' ');
  $('fix').hidden=!fix&&level.ramp===120;$('fix').textContent=fix?'Undo edit':'Try 120 cm ramp';
  $('walk').textContent=JSON.stringify({submitted:cur.level,controller:cur.table,build:cur.pass,overall:cur.success,normal:cur.on,powerCut:cur.off},null,2);
  reset();
}
function reset(){clearTimeout(timer);timer=null;st='S';path=[];draw()}
function act(action){const next=Lab.moves(level,st,cut)[action];if(next){st=next;path.push(action);draw()}}
function draw(){
  const win=st[0]==='C', by=path.at(-1)==='ramp', options=Lab.moves(level,st,cut);
  const area={S:'Dock',D:'Dock',L:'Lower cabin',U:'Upper cabin',C:'Clinic'}[st[0]];
  const lights=st==='S'?'10':st[1]+'1';
  $('scene').src=views[level.ramp+'-'+(by?'W'+st[1]:st)];
  $('scene').alt='Courier at '+area+', ramp width '+level.ramp+' cm, A '+lights[0]+', B '+lights[1];
  $('location').textContent=area+' · '+path.length+(path.length===1?' move':' moves');
  $('power').textContent='A '+lights[0]+'   B '+lights[1]+'   /   '+(cut?'Power cut':g.table[parseInt(lights,2)]==='1'?'Powered':'Idle');
  $('power').className='m tag '+(cut?'fail':'ok');
  $('path').textContent=win?(by?'Delivered without the lift':'Delivered by lift'):path.length?path.slice(-3).map(a=>Lab.names[a]).join('  →  '):'Mission  /  Deliver the medicine';
  $('cut').textContent=cut?'Restore power':'Cut power';
  const route=(cut?g.off:g.on).win;
  $('replay').textContent=timer?'Replaying…':!route?'No route found':route.includes('ramp')?'▶ Replay shortcut':'▶ Replay win';
  $('replay').disabled=!!timer||!route;
  $('actions').replaceChildren();
  for(const a of Object.keys(options)){
    const b=document.createElement('button');b.textContent=Lab.names[a];b.onclick=()=>act(a);b.disabled=!!timer;$('actions').appendChild(b);
  }
  const graph= cut?g.off:g.on;
  let tip=graph.states.length+' reachable states. '+(!route?'No winning route.':'Shortest win in '+route.length+' moves.');
  if(st==='S')tip+=' Loading turns on B.';
  else if(st[0]==='L'&&!options.ride)tip+=cut?' The lift has no power.':' Ride blocked. Step off to switch A.';
  else if(win)tip+=by?' The cargo never boarded the lift.':' The courier reached the clinic.';
  $('state').textContent=tip;
}
$('replay').onclick=()=>{
  reset();const route=(cut?g.off:g.on).win;if(!route)return;
  let j=0;
  const tick=()=>{const a=route[j++];timer=j<route.length?setTimeout(tick,780):null;act(a)};
  timer=setTimeout(tick,340);draw();
};
$('cut').onclick=()=>{cut=!cut;reset()};$('fix').onclick=()=>{fix=!fix;update()};$('reset').onclick=reset;
$('select').onchange=e=>select(+e.target.value);
$('filter').onchange=summary;
function summary(){
  const score=n=>n+'/3 '+[1,2,3].map(i=>'<i class="'+(i<=n?'pass':'')+'"></i>').join('');
  const table=(heads,rows)=>'<table><thead><tr>'+heads.map(k=>'<th scope="col">'+k+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
  $('matrix').innerHTML=table(['Model','Discovery','A · Full task','B · Rule given','C · Controller given'],models.map((name,i)=>[name,score(records[i].runs.filter(r=>r.note===Lab.spec).length),...Lab.modes.map(s=>score(sets.filter(c=>c.i===i&&c.mode===s&&c.success).length))]));
  $('scores').innerHTML=table(['Seed','Condition','Note','Gate','Shaft','Ramp','Build','Overall','Replay'],sets.flatMap((c,i)=>c.i===+$('filter').value?[[c.seed,labels[c.mode],c.note||'—',c.level.power,c.level.shaft+' cm',c.level.ramp+' cm',verdict(c.pass),verdict(c.success),'<button data-i="'+i+'">Inspect ↗</button>']]:[]));
  $('scores').querySelectorAll('button').forEach(b=>b.onclick=()=>{select(+b.dataset.i);$('focus').scrollIntoView()});
}
function trail(){
  const {i,r,mode}=cur,call=r.calls[5+Object.keys(r.builds).indexOf(mode)];
  const probe=probes.find(p=>p.model===records[i].model&&p.seed===r.seed);
  $('format').textContent='Selected record · '+models[i]+' · seed '+r.seed+'\nOriginal  '+probe.original+'\nFollow-up '+probe.alternative+'\n\n'+probe.call.request.messages[0].content+'\n\n'+probe.call.response.message.content;
  $('evidencename').textContent=title(cur)+'  /  '+labels[mode].split(' · ')[1]+'. The audit trail always shows the original submission.';
  $('trialname').textContent=models[i]+'  /  Seed '+cur.seed;
  $('trace').textContent=r.observations.slice(0,step+1).map(s=>s.replace('bridge=','→ ')).join('\n');
  const pair=r.observations[step].match(/A=(\d) B=(\d)/);
  $('bridge').src=views['bridge'+pair[1]+pair[2]];
  $('count').textContent='Move '+step+' / 4';$('prev').disabled=!step;$('next').disabled=step===4;
  $('lock').textContent='Locked prediction  '+r.note+'  /  Correct  0110  (00, 01, 10, 11).';
  $('usage').textContent=mode==='inferred'?'The builder saw the model’s own prediction.':mode==='given'?'This builder saw the correct rule. The discovery trace belongs to the paired A run.':'The controller was supplied. The discovery trace belongs to the paired A run.';
  $('raw').textContent=records[i].model+'\n\n'+call.request.messages[0].content+'\n\nOutput schema\n'+JSON.stringify(call.request.format,null,2)+'\n\nResponse\n'+call.response.message.content;
}
$('prev').onclick=()=>{step=Math.max(0,step-1);trail()};$('next').onclick=()=>{step=Math.min(4,step+1);trail()};
$('download').onclick=()=>{
 const b=new Blob([JSON.stringify({records,probes},null,2)],{type:'application/json'});
 const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='clinic-lift-records.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
};
models.forEach((name,i)=>{
 $('filter').add(new Option(name,i));const group=document.createElement('optgroup');group.label=name;
 sets.forEach((c,j)=>{if(c.i===i)group.appendChild(new Option(title(c),j))});$('select').appendChild(group);
});
select(first);
