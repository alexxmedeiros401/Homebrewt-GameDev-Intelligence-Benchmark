'use strict'
;(()=>{
const $=id=>document.getElementById(id),pad=i=>String(i).padStart(2,'0')
const ctx=$('board').getContext('2d')
const {aggregate,scores}=REPORT
let model,level,rev,plan,rows,state,memory=[],timer=null,stepCount=0
let contrast=false
function stop(){
 if(timer!==null){clearInterval(timer);timer=null}
 $('watch').textContent='Watch delivery'
}
function render(msg,warning=false){
 model.draw(ctx,rows,state)
 $('movement').textContent=pad(stepCount)+' MOVES'
 $('version').textContent=contrast?'Control · 47':'Release '+rev
 $('headline').textContent=(contrast?'Injected fault':rev===1?'01  /  Launch':'02  /  Updated')+'  •  Depot '+pad(+$('depot').value+1)
 const over=plan.won(state)
 $('job').textContent=over?'Cargo delivered.':rev===1||state.badge?'Deliver the crate.':'Get the stamp first.'
 $('desc').textContent=rev===1?'Step on a button to flip it. Exactly one light must be on to open the gate. Push the orange crate to the pink bay.':'Pick up the yellow inspection stamp before pushing cargo onto the pink bay. The same gate rule applies.'
 const active=state.lights===1||state.lights===2
 for(const [i,k] of ['a','b'].entries()){
   const light=!!(state.lights&(1<<i))
   $(k).classList.toggle('lit',light);$(k).textContent=k.toUpperCase()+(light?' · on':' · off')
 }
 $('gate').textContent=active?'Gate open':'Gate closed';$('gate').classList.toggle('lit',active)
 $('stamp').hidden=rev===1;$('stamp').textContent=state.badge?'Stamp held':'Stamp needed'
 $('upgrade').hidden=rev===2;$('launch').hidden=rev===1
 $('upgrade').disabled=over
 $('contrast').hidden=+$('depot').value!==0
 $('contrast').textContent=contrast?'Restore Astra’s choice':'Try a bad stamp location'
 $('contrast').classList.toggle('restore',contrast)
 $('watch').disabled=contrast&&!plan.scan([state]).from(state)&&!over
 $('undo').disabled=memory.length===0
 $('note').textContent=rev===1?'Try a saved game. Load a checkpoint, then install release 2. The positions and lights should stay put.':'Release 2 adds a stamp chosen by the model. The watch button uses a path found by the verifier.'
 if(contrast)$('note').textContent='We moved the stamp to 47. A new player wins in 20 moves, but 208 old saves fail. Restart for a fresh run or restore the model’s tile 10.'
 document.querySelectorAll('[data-move]').forEach(b=>b.disabled=over)
 $('response').textContent=msg||''
 $('response').classList.toggle('warn',warning)
 if(over){stop();$('watch').textContent='Watch again'}
 $('board').dataset.state=String(Yard.encode(state))
 $('board').dataset.win=String(over)
 $('board').dataset.rev=String(rev)
}
function load(next,old,notice,alternate=false){
 stop();rev=next;model=ENTRIES[rev-1];contrast=alternate
 const n=+$('depot').value
 level=LEVELS[n]
 rows=rev===1?level.rows:Yard.install(level.rows,contrast?47:scores[n+5].tested)
 plan=Yard.game(rows)
 state=old?model.migrate(rows,{...old}):model.initial(rows)
 memory=[];stepCount=0
 render(notice||(rev===1?'Move with arrows, WASD or the buttons.':'Find the stamp before delivery.'),contrast)
}
function checkpoint(){
 const old=Yard.game(level.rows),q=old.scan()
 const path=q.from(old.start)
 const prefix=path.slice(0,Math.max(2,Math.floor(path.length*.48)))
 load(1)
 for(const d of prefix)state=model.move(rows,state,d)
 stepCount=prefix.length
 render('Saved after '+prefix.length+' moves. Install the update to continue.')
}
function move(d,watching=false){
 if(!watching)stop()
 if(plan.won(state))return
 const next=model.move(rows,{...state},d)
 if(Yard.encode(state)===Yard.encode(next)){render('Blocked. Try a different direction.',true);return}
 memory.push({...state});state=next;stepCount++
 const win=plan.won(state),recover=win||plan.scan([state]).from(state)!==null
 const msg=win?'Delivered in '+stepCount+' moves.':!recover?'No winning route from here. Undo a move.':watching?'Following a verified route.':''
 render(msg,!recover)
}
function watch(){
 if(timer!==null){stop();return}
 if(plan.won(state))load(rev,null,null,contrast)
 let path=plan.scan([state]).from(state)
 if(path===null){render('No route left. Undo or restart first.',true);return}
 let i=0
 $('watch').textContent='Pause'
 timer=setInterval(()=>{
   if(i>=path.length){stop();return}
   move(path[i++],true)
   if(i===path.length&&timer!==null)stop()
 },330)
}
for(const b of document.querySelectorAll('[data-move]'))b.onclick=()=>move(b.dataset.move)
$('depot').onchange=()=>load(1)
$('watch').onclick=watch
$('again').onclick=()=>load(rev,null,null,contrast)
$('launch').onclick=()=>load(1)
$('checkpoint').onclick=checkpoint
$('contrast').onclick=()=>{
 let prior=ENTRIES[0].initial(LEVELS[0].rows)
 for(const d of 'RDDRDLLULD')prior=ENTRIES[0].move(LEVELS[0].rows,prior,d)
 load(2,prior,contrast?'Same save, original stamp. Watch the 14-move rescue.':'Old save loaded. The crate blocks access to the stamp.',!contrast)
}
$('upgrade').onclick=()=>{
 const snap=JSON.parse(JSON.stringify(state))
 load(2,snap,'Save loaded. Both positions and lights carried over.')
}
$('undo').onclick=()=>{stop();if(memory.length){state=memory.pop();stepCount--;render('Move undone.')}}
$('help').onclick=()=>{stop();$('rules').showModal()}
document.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||$('rules').open||e.target.tagName==='SELECT')return
 const d=({arrowup:'U',arrowright:'R',arrowdown:'D',arrowleft:'L',w:'U',a:'L',s:'D',d:'R'})[e.key.toLowerCase()]
 if(d){e.preventDefault();if(!e.repeat)move(d)}
})
const fmt=n=>n.toLocaleString('en-US')
const first=aggregate[0],second=aggregate[1]
$('outcome').textContent='Full contract including visual cues  ·  Release 1 passed '+first.both+'/5 levels. Release 2 passed '+second.both+'/5.'
for(const s of scores.filter(r=>r.rev===2)){
 const row=document.createElement('tr')
 const cells=[pad(s.level),s.oldDistance+' → '+s.distance+' moves',fmt(s.saves-s.loss)+' / '+fmt(s.saves),fmt(s.correct)+' / '+fmt(s.transitions),fmt(s.visuals)+' / '+fmt(s.frames)]
 const ok=[true,s.choiceOK,!s.loss,s.correct===s.transitions,s.mapped]
 cells.forEach((v,i)=>{const td=document.createElement('td');td.textContent=v;td.dataset.label=document.querySelectorAll('thead th')[i].textContent;if(!ok[i])td.className='warn';row.appendChild(td)})
 $('graded').appendChild(row)
}
const error=scores.find(s=>s.firstVisual)
if(error){
 const {level,rev,tested,firstVisual}=error
 const map=LEVELS[level-1],grid=rev===1?map.rows:Yard.install(map.rows,tested)
 $('example').hidden=false
 ENTRIES[rev-1].draw($('mismatch').getContext('2d'),grid,firstVisual.state)
 const [color,tile,needed,n]=firstVisual.miss[0]
 $('focus').textContent='Release '+rev+' · Depot '+pad(level)
 $('fault').textContent='Tile '+tile+' has '+n+' pixels of #'+color+'. The visual contract requires '+(needed?'at least 48 here.':'at most four here.')+' This is the model’s unmodified drawing.'
}
load(1)
})()
