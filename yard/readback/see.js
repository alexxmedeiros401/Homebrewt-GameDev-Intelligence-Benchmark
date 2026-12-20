'use strict'
;(()=>{
 const $=id=>document.getElementById(id)
 const dict={text:'Text',flat:'2D',kit1:'3D · 1',kit2:'3D · 2',kit3:'3D · 3'}
 const params=new URLSearchParams(location.search)
 let label=[...'ABCDEF'].includes(params.get('case'))?params.get('case'):'B'
 let mode=Object.hasOwn(dict,params.get('style'))?params.get('style'):'kit3'
 let hint=null,shown=params.has('shown')||!params.has('case'),marker=0
 const gpu=document.createElement('canvas')
 const rules=$('instructions').textContent
 let viewer,playhead=0,clock=null
 function clearReplay(){
   clearInterval(clock);clock=null;playhead=0
   $('win').hidden=$('screen-status').hidden=true
 }
 function startReplay(){
   const q=STUDY.cases.find(x=>x.label===label)
   if(!q.target||!shown)return
   if(clock!==null){clearInterval(clock);clock=null;$('watch').textContent='Resume';return}
   if(playhead>=q.target.length)playhead=0
   const rows=Yard.install(LEVELS[q.level-1].rows,Port.slots[q.level-1])
   const c=$('win'),ctx=c.getContext('2d')
   if(mode.startsWith('kit')&&!viewer){try{viewer=yardStage(gpu)}catch{viewer=null}}
   const is3D=mode.startsWith('kit')&&!!viewer
   c.width=is3D?720:576;c.height=is3D?640:448
   $('pic').hidden=$('exact').hidden=true;c.hidden=false
   const paint=()=>{
     let s=Yard.decode(q.key,2)
     for(const d of q.target.slice(0,playhead))s=ENTRIES[1].move(rows,s,d)
     if(is3D){
       viewer.draw(rows,s,KITS['0'+mode[3]]);viewer.view(q.view)
       ctx.drawImage(gpu,0,0,c.width,c.height)
     }else ENTRIES[1].draw(ctx,rows,s)
     const done=playhead===q.target.length
     $('count').textContent=playhead+' / '+q.target.length
     $('screen-status').hidden=false
     const won=rows.join('')[s.c]==='D'&&s.badge
     $('screen-status').textContent=(is3D?'':'2D · ')+(won?'Delivered':playhead===0?'Starting position':names[q.target[playhead-1]])
     if(done){clearInterval(clock);clock=null;$('watch').textContent='Replay win'}
   }
   paint()
   $('watch').textContent='Pause'
   clock=setInterval(()=>{playhead++;paint()},400)
 }
 const names={U:'Up',R:'Right',L:'Left',D:'Down'},part={'#':'wall','.':'floor','q':'stamp','D':'bay','G':'gate','x':'lit switch','o':'unlit switch'}
 const choices=[['cases',[...'ABCDEF']],['styles',['flat','kit1','kit2','kit3','text']]]
 for(const [parent,values] of choices)for(const val of values){
   const b=document.createElement('button');b.type='button';b.dataset.pick=val
   b.textContent=parent==='cases'?val:dict[val]
   b.onclick=()=>{
     if(parent==='cases'){label=val;shown=false;hint=null}
     else mode=val
     marker=0;refresh()
   }
   $(parent).append(b)
 }
 const trace=()=>REPLAYS.find(q=>q.mode===mode&&q.label===label)
 function walk(){
   const r=trace()
   $('trace').hidden=!shown||r?.status!=='diverge'
   if($('trace').hidden)return
   const n=r.actions.length
   marker=Math.max(0,Math.min(marker,n))
   document.querySelectorAll('.twins canvas').forEach((canvas,i)=>{
     const ctx=canvas.getContext('2d'),s=r.traces[i][marker]
     ctx.reset();ENTRIES[1].draw(ctx,r.rows[i],s)
     if(marker===n){
       ctx.lineWidth=4;ctx.strokeStyle=i?'#ff956c':'#d9ff88'
       const ad=r.positions[1]===r.positions[0]?r.crates[1]:r.positions[1]
       ctx.strokeRect(ad%9*64+3,(ad/9|0)*64+3,58,58)
     }
     $(i?'rpos':'lpos').textContent=' · Worker '+s.p
   })
   $('actions').textContent=[...r.actions].map((a,i)=>(i<marker?'✓ ':'')+names[a]).join(' → ')
   $('step').disabled=marker===n
   $('step').textContent=marker===n?'Complete':'Move '+names[r.actions[marker]]
   $('explain').textContent=marker===n?'The same controls put the worker on tile '+r.positions[0]+' in the game and tile '+r.positions[1]+' on the submitted map. The colored outlines mark the disputed square.':'Input '+marker+' of '+n+'. Each tap plays the same command on both boards.'
 }
 function refresh(){
   clearReplay()
   const q=STUDY.cases.find(c=>c.label===label),r=STUDY.items.find(s=>s.label===label&&s.mode===mode)
   const possible=q.target!==null
   const intro=shown&&label==='B'&&mode==='kit3'
   $('challenge').textContent=intro?'Astra said the player was stuck.':shown?(possible?'This player can finish.':'This player is stuck.'):'Is there a route to the bay?'
   $('instructions').textContent=intro?'Watch the worker step off the switch and back onto it. The gate opens. The worker pushes the crate through, collects the stamp and delivers the crate to the pink bay.':rules
   $('guess').hidden=shown
   $('playback').hidden=!shown||!possible
   $('watch').textContent='▶ Watch '+(q.target?.length||0)+' moves'
   $('count').textContent='0 / '+(q.target?.length||0)
   for(const b of document.querySelectorAll('[data-pick]'))b.setAttribute('aria-pressed',String([label,mode].includes(b.dataset.pick)))
   $('which').textContent='POSITION '+label+'   /   '+dict[mode].toUpperCase()+(mode.startsWith('kit')?'   /   VIEW '+(q.view?'B':'A'):'')
   $('pic').hidden=mode==='text';$('exact').hidden=mode!=='text'
   if(mode!=='text'){
     $('pic').src='images/'+mode+'/'+label+'.png';$('pic').alt='Exact '+dict[mode]+' image of freight puzzle '+label
   }else{
     $('exact').textContent=q.expected.map.join('\n')+'\n\nWorker '+q.expected.p+'\nCrate '+q.expected.c+'\n\n# wall  . floor\nD bay    G gate\no off    x on  \nq stamp'
   }
   $('more').hidden=!shown;$('legend').hidden=shown;$('reveal').hidden=shown
   $('yes').setAttribute('aria-pressed',String(hint===true))
   $('no').setAttribute('aria-pressed',String(hint===false))
   $('feedback').textContent=!shown?'Your guess stays on this device. You can also reveal the answer without guessing.':(hint===null?'':hint===possible?'Correct. ':'Try this on the board. ')+(possible?'There is a route in '+q.target.length+' moves.':'There is no route to the bay.')
   if(shown){
     const stat=(k,msg,ok)=>'<div class="row"><span>'+k+'</span><b class="'+(ok?'pass':'fail')+'">'+msg+'</b></div>'
     $('outcome').innerHTML=stat('Board and actors',r.read?'Exact':'Mismatch',r.read)+stat('Model verdict',r.reported===null?'Missing':r.reported?'Can win':'Stuck',r.decision)+stat('Advice as submitted',r.help?'Pass':'Fail',r.help)
     const err=[]
     if(!r.worker)err.push('worker position')
     if(!r.crate)err.push('crate position')
     for(const [i,a,b] of r.changes)err.push('tile '+i+' ('+(part[a]||a)+' read as '+(part[b]||b)+')')
     const extra=trace()?.status==='diverge'?' Step through the movement comparison below.':''
     $('why').textContent=r.read?'The map matches every tile and both actor positions.'+(mode==='text'?' The text control supplies this information.':''):('The mismatch covers '+(err.join(', ')||'the map format')+'.'+extra)
     if(r.whitespaceOnly)$('why').textContent+=' A space broke the route format. Removing that space gives a winning route. This is a formatting issue.'
     if(r.reported===false&&possible)$('why').textContent+=' The agent said no route exists. The game accepts a '+q.target.length+'-move win. Calculation tools were available. The record shows image views only.'
     $('path').textContent=possible?'Reference route · '+q.target:'Reference · No winning route'
     $('record').href='https://github.com/alexxmedeiros401/Homebrewt-GameDev-Intelligence-Benchmark/blob/main/yard/readback/records/'+mode+'-'+r.id+'.json'
     $('play').href='../spatial/?case='+label+'&kit=0'+(mode.startsWith('kit')?mode[3]:'1')
     $('shortcut').textContent=label==='D'&&mode==='flat'?'See the missed win ↑':'See the wall mismatch ↓'
   }
   walk()
 }
 for(const [btn,val] of [['yes',true],['no',false],['reveal',null]])$(btn).onclick=()=>{hint=val;shown=true;refresh()}
 $('begin').onclick=()=>{marker=0;walk()}
 $('step').onclick=()=>{marker++;walk()}
 $('watch').onclick=startReplay
 $('again').onclick=refresh
 $('shortcut').onclick=()=>{
   const proof=label==='D'&&mode==='flat'
   label=proof?'B':'D';mode=proof?'kit3':'flat'
   shown=true;hint=null;marker=0;refresh()
   ;(proof?$('scene'):$('trace')).scrollIntoView({block:'start'})
 }
 for(const r of STUDY.sums){
   const line=document.createElement('tr')
   for(const v of [dict[r.mode],r.read,r.decision,r.help,r.pass]){
     const td=document.createElement('td');td.textContent=v;line.append(td)
   }
   $('summary').append(line)
 }
 refresh()
})()
