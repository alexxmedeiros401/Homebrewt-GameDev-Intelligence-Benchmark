'use strict';
(()=>{
 const $=id=>document.getElementById(id)
 const {maps,cases,primary,totals,summaries,pairs}=STUDY
 const {choices,square,lit,spent,dirs,board}=Frost
 const url=new URL(location.href), reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const sound=$('sound'),toggle=$('toggle'),view=$('view'),scrub=$('scrub'),watch=$('watch')
 const stage=url.searchParams.get('flat')==='1'||!globalThis.IceLib?schematic(view):frostStage(view)
 const git='https://github.com/alexxmedeiros401/Homebrewt-GameDev-Intelligence-Benchmark/blob/main/frostline/records/'
 const listNames={direct:'Astra · direct',compute:'Astra · tools allowed',phi:'Phi-4 Mini',qwen:'Qwen2.5-Coder',llama:'Mannix Llama'}
 const plural=(n,s)=>n+' '+s+(n===1?'':'s')
 const el=(tag,text,cl)=>{const d=document.createElement(tag);if(cl)d.className=cl;if(text!==undefined)d.textContent=text;return d}
 function set(id,text){$(id).textContent=text}
 function jump(id){$(id).scrollIntoView({block:'start',behavior:reduced?'instant':'smooth'})}
 function info(level){
   const b=board(level.grid,level.edges), prior=b.old()
   const patches=choices.map(pair=>{
     const v=b.assess(pair,prior)
     return {pair,fresh:v.fresh,lost:v.lost}
   })
   return {level,b,prior,patches}
 }
 let active,focus,part=0,chapter,s,motion=0,frame,playing=false,manual=false,chain=false,cursor=0,trace=[],heading='U',ac=null
 const chapters=Array.from(document.querySelectorAll('.chapter'))
 function beep(f,d=.08){
   if(!ac||ac.state!=='running')return
   const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain()
   o.type='sine';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*1.15,t+d)
   g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.053,t+.009);g.gain.exponentialRampToValueAtTime(.0001,t+d)
   o.connect(g);g.connect(ac.destination);o.start();o.stop(t+d+.02)
 }
 sound.onclick=async()=>{
    if(!ac){try{ac=new AudioContext()}catch{sound.textContent='Unavailable';return}}
    if(sound.getAttribute('aria-pressed')==='true'){await ac.suspend();sound.setAttribute('aria-pressed','false');sound.textContent='Sound off'}
    else{await ac.resume();sound.setAttribute('aria-pressed','true');sound.textContent='Sound on';beep(620)}
 }
 function draw(temp=s,xy=null,hop=0,dir=heading,move=false){
   frame={board:active.b,rails:chapter.rails,s:temp,xy,hop,dir,moving:move,trace,zone:part===1&&chapter.rails!==null?active.zone:null}
   window.frostMetrics=stage.render(frame)
 }
 new ResizeObserver(()=>{if(frame){stage.resize();stage.render(frame)}}).observe(view)
 function status(message='',error=false){
    $('notice').hidden=!message;$('notice').className=error?'error':''
    set('notice',message)
 }
 function lights(){
   const a=$('lights')
   a.replaceChildren(...['A','B','C'].map((l,i)=>{
     const on=lit(s)&(1<<i),off=chapter.rails===null&&i===2
     const node=el('span',on?'✓':l,off?'off':on?'on':'')
     node.title=l+(off?' inactive':on?' lit':' required')
     node.setAttribute('aria-label',node.title)
     return node
   }))
 }
 function transport(){
   const total=chapter.route.length
   scrub.disabled=manual||!total
   scrub.max=total;scrub.value=Math.min(cursor,total)
   toggle.disabled=!total&&!manual
   toggle.textContent=playing?'Ⅱ':'▶';toggle.setAttribute('aria-label',playing?'Pause replay':'Play current chapter')
   set('time',manual?plural(cursor,'move'):cursor+' / '+total+' moves')
   set('drive',manual?'Exit':'Drive');$('drive').setAttribute('aria-pressed',String(manual))
   const was=view.classList.contains('manual');view.classList.toggle('manual',manual);$('pad').hidden=!manual
   if(was!==manual&&frame){stage.resize();stage.render(frame)}
   set('watch',playing?'Ⅱ   Pause replay':manual?'▶   Return to proof':chain?'▶   Resume proof':'▶   Watch the proof')
   set('pair',chapter.rails===null?'Original':'Patch '+chapter.rails)
   lights()
 }
 function still(){
   const game=active.b.game(chapter.rails)
   const trapped=!game.canWin(s)
   const locked=trapped&&[...dirs].every(d=>game.move(s,d)===s)
   if(game.won(s))status(part===0?'Fresh win':part===3?'Original win':'Save recovered')
   else if(trapped)status(locked?'Trapped · no legal moves':'No route to base',true)
   else if(manual)status('Slide to the beacons')
   else status()
   draw();transport()
   $('view').dataset.position=active.b.key(s)
   $('view').dataset.patch=chapter.rails??'old'
   $('view').dataset.zone=frame.zone?.join(',')||''
   $('view').dataset.result=game.won(s)?'won':trapped?'lost':'live'
 }
 function pause(keep=false){
   motion++;playing=false
   if(!keep)chain=false
   if(chapter)still()
 }
 function switchPart(i,driver=false,linked=false){
   motion++;playing=false;manual=driver;chain=linked
   part=i;chapter=active.timeline[i];cursor=0;heading='U';s=chapter.start;trace=[square(s)]
   if(i===1&&driver){s=active.save;chapter={rails:active.pair,route:'',start:s};trace=[square(s)]}
   chapters.forEach((c,num)=>c.setAttribute('aria-pressed',String(num===i)))
   set('detail',driver?'Arrow keys, WASD or swipe. Restart restores this chapter.':chapter.text)
   still()
 }
 function finishChapter(){
   if(part===1){
     chapter={...chapter,rails:active.pair}
     beep(184,.25)
   }else beep(751,.18)
   set('detail',chapter.final)
   still()
 }
 function seek(n){
   switchPart(part)
   for(let i=0;i<n;i++){
     const cells=[]
     heading=chapter.route[cursor++]
     s=active.b.game(chapter.rails).move(s,heading,cells)
     trace.push(...cells.map(square))
   }
   if(cursor===chapter.route.length)finishChapter()
   else still()
 }
 function step(d,end){
   const token=motion,b=active.b,cells=[],from=s,to=b.game(chapter.rails).move(s,d,cells)
   if(to===s){
     still()
     if(view.dataset.result==='live')status('Blocked in that direction',true)
     beep(145);return false
   }
   const seq=[from,...cells],path=seq.map(t=>stage.at(square(t)))
   let first=null
   const duration=reduced?95:245+cells.length*53
   heading=d;beep(309,.05)
   const animate=now=>{
     if(token!==motion)return
     first??=now
     const u=Math.min(1,(now-first)/duration),p=u*u*(3-2*u)*cells.length
     const i=Math.min(cells.length-1,Math.floor(p)),f=p-i
     const xy=path[i].map((q,k)=>q+(path[i+1][k]-q)*f)
     if(u<1){
       draw(seq[Math.round(p)],xy,.032*Math.sin(PI*u),d,true)
       requestAnimationFrame(animate)
     }else{
       cursor++;s=to;trace=[...trace,...cells.map(square)]
       if(lit(to)!==lit(from))beep(640,.14)
       else if(spent(to)!==spent(from))beep(192,.1)
       end()
     }
   }
   const PI=Math.PI
   requestAnimationFrame(animate)
   return true
 }
 function replay(all=false){
   if(manual||cursor===chapter.route.length)switchPart(part)
   playing=true;chain=all;transport()
   const token=++motion
   const advance=()=>{
     if(token!==motion)return
     if(cursor>=chapter.route.length){
       playing=all&&part<2
       if(!playing)chain=false
       finishChapter()
       if(playing)setTimeout(()=>{
         if(token!==motion)return
         switchPart(part+1,false,true);replay(true)
       },part===1?2050:1120)
       return
     }
     step(chapter.route[cursor],()=>{still();setTimeout(advance,57)})
   }
   setTimeout(advance,all?365:65)
 }
 watch.onclick=()=>{
   if(playing){pause(true);return}
   if(!chain||manual)switchPart(0)
   else if(cursor===chapter.route.length&&part<2)switchPart(part+1)
   replay(true)
 }
 toggle.onclick=()=>playing?pause(true):replay(chain)
 scrub.oninput=()=>seek(+scrub.value)
 $('reset').onclick=()=>switchPart(part,manual)
 $('drive').onclick=()=>switchPart(part,!manual)
 chapters.forEach((el,i)=>el.onclick=()=>{switchPart(i);replay()})
 $('oldWin').onclick=()=>{switchPart(3);jump('play');replay()}
 $('back').onclick=()=>{switchPart(1);seek(chapter.route.length);jump('play')}
 $('help').onclick=()=>{pause(true);$('rules').showModal()}
 $('choose').onclick=()=>jump('options')
 const manualMove=d=>{
   if(playing||$('rules').open)return
   if(!manual){
     if(part===1&&cursor===chapter.route.length)switchPart(1,true)
     else {manual=true;chain=false;transport()}
   }
   if(active.b.game(chapter.rails).won(s))return
   playing=true
   if(!step(d,()=>{playing=false;still()})){playing=false;transport()}
 }
 document.querySelectorAll('[data-move]').forEach(btn=>btn.onclick=()=>manualMove(btn.dataset.move))
 document.addEventListener('keydown',e=>{
   if(e.target.matches('input,select,textarea')||e.altKey||e.ctrlKey||e.metaKey||$('rules').open)return
   const k={ArrowLeft:'L',ArrowRight:'R',ArrowUp:'U',ArrowDown:'D',a:'L',d:'R',w:'U',s:'D'}[e.key]
   if(k&&view.getBoundingClientRect().bottom>0){e.preventDefault();manualMove(k)}
 })
 let touch
 view.addEventListener('pointerdown',e=>{if(manual&&!e.target.closest('button'))touch=[e.clientX,e.clientY]})
 view.addEventListener('pointerup',e=>{
   if(!touch||!manual)return
   const dx=e.clientX-touch[0],dy=e.clientY-touch[1];touch=null
   if(Math.hypot(dx,dy)>15)manualMove(Math.abs(dx)>Math.abs(dy)?dx>0?'R':'L':dy>0?'D':'U')
 })
 view.addEventListener('pointercancel',()=>touch=null)
 function loadExample(level,pair,sync=false){
   let {b,prior,patches}=info(level)
   const selected=patches.find(v=>v.pair===pair&&v.fresh&&v.lost.length)
   if(!selected)return false
   const safe=patches.filter(v=>v.fresh&&!v.lost.length)
   const distance=p=>[...p.pair].filter(n=>!pair.includes(n)).length
   safe.sort((a,z)=>distance(a)-distance(z)||a.pair.localeCompare(z.pair))
   const fixed=safe[0].pair
   const save=selected.lost[0],old=prior.graph,oldPath=old.to(save),suffix=old.from(save)
   const newPath=b.game(pair).solve().from(b.initial)
   const fixPath=b.game(fixed).solve([save]).from(save)
   const closure=b.game(pair).solve([save]).states,states=closure.length
   const zone=[...new Set(closure.map(square))]
   const locked=states===1,spot=level.id==='7-45'&&pair==='89',flag=level.id==='8-193'&&pair==='08'
   const selectedBy=cases.find(p=>p.id===level.id)?.picks||{}
   const names=Object.keys(selectedBy).filter(k=>selectedBy[k].pair===pair).map(k=>listNames[k])
   const name=names.length?names[0]:'Generated example'
   const isPrimary=level.id===primary.id&&pair===primary.pair
   const source=spot?'Mannix Llama 3.1 8B':isPrimary?primary.source:name
   const n=selected.lost.length,t=prior.saves.length
   set('caseKind',flag?'GPT-6.3 ASTRA   /   REVIEW':spot?'Model decision  /  7-45':source)
   set('storyTitle',flag?'Seven moves to win. Four saves lost.':locked?'No way out.':plural(n,'save')+' lost.')
   set('storyText',flag?'Astra chose safe patch 02. Without tools, it missed a flaw in patch 08. A returning player can move between just two squares.':spot?'Llama chose a patch that works for a new player. Move left once before installing it and a fence seals the only exit.':(names.length?name+' selected patch '+pair+'. ':'Patch '+pair+' passes a fresh run. ')+n+' of '+t+' previously winnable saves can no longer finish.')
   set('level','Map '+level.id)
   set('a',plural(newPath.length,'move')+' to win')
   set('b',locked?'No legal moves':plural(zone.length,'tile')+', no win')
   set('c','All '+t+' saves preserved')
   set('compare',flag?'With computation allowed, Astra caught patch 08. Moving one fence preserves all 21 saves.':spot?'Mannix Llama 3.1 8B selected 89. GPT-6.3 Astra selected 08. Only one fence location changes.':source+' · '+level.id+' · Fences '+pair+' lose '+n+' of '+t+' saves. Fences '+fixed+' preserve all of them.')
   const standard=spot&&(primary.id!=='7-45'||primary.pair!=='89')
   $('swap').hidden=spot&&!standard
   set('swap',standard?'See protocol example →':'See Llama vs Astra →')
   $('swap').onclick=()=>{const id=standard?primary.id:'7-45',k=standard?primary.pair:'89';loadExample(maps.find(m=>m.id===id),k,true);jump('play')}
   set('checkpoint','Play '+oldPath+' before updating. Saved row, column, beacon mask and spent brakes (zero-based): '+b.key(save)+'. The rover is marked @ below.')
   const l=level.grid.map(s=>s.split(''));l[Math.floor(square(save)/b.W)][square(save)%b.W]='@'
   set('readout',l.map(q=>q.join('')).join('\n'))
   set('paths','U, R, D and L mean up, right, down and left. Original finish from save: '+suffix+'. With fences '+pair+' a fresh win is '+newPath+'. The old save reaches '+plural(states,'state')+' including itself and no finish. With fences '+fixed+' it wins via '+fixPath+'.')
   const timeline=[
     {rails:pair,start:b.initial,route:newPath,text:'Watch the rover light three beacons and return to base.',final:'This patch works on a new game. Now try the save.'},
     {rails:null,start:b.initial,route:oldPath,text:'Play the original, save, then install patch '+pair+'.',final:locked?'Three rocks and a fence leave no legal move.':'Only the orange '+(zone.length===1?'tile is':'tiles are')+' reachable. No route can win.'},
     {rails:fixed,start:save,route:fixPath,text:'Load the identical save with fences '+fixed+'.',final:'Patch '+fixed+' preserves all '+t+' saves, including this one.'},
     {rails:null,start:save,route:suffix,text:'The original only requires A and B.',final:'The original save was winnable before the update.'}
   ]
   if(locked&&!spot)timeline[1].final='There is no legal move from this checkpoint.'
   active={level,pair,fixed,b,prior,patches,save,timeline,zone}
   switchPart(0);showMap(level.id,pair)
   if(sync&&location.protocol.startsWith('http')){
      const dest=new URL(location.href)
      dest.searchParams.set('level',level.id);dest.searchParams.set('patch',pair);dest.hash=''
      history.replaceState(null,'',dest)
   }
   return true
 }
 function detail(opt){
   const {level,patches}=focus
   $('options').value=opt.pair
   for(const child of $('matrix').children)child.setAttribute('aria-pressed',String(child.dataset.pair===opt.pair))
   const bad=opt.lost.length
   $('apply').disabled=!(opt.fresh&&bad)
   set('mapNote','Map '+level.id+' · '+level.candidates+' fresh wins, '+level.bad+' with a lost save. Patch '+opt.pair+(!opt.fresh?' cannot win from a fresh start.':bad?' wins fresh and loses '+bad+' of '+level.saves+' saves.':' wins fresh and preserves all '+level.saves+' saves.'))
 }
 function showMap(id,preferred){
   const level=maps.find(m=>m.id===id)
   focus=info(level);$('maps').value=id
   const opts=$('options'),pane=$('matrix')
   opts.replaceChildren();pane.replaceChildren()
   focus.patches.forEach(p=>{
     opts.add(new Option(p.pair,p.pair))
     const btn=el('button',p.pair+(!p.fresh?' –':p.lost.length?' ×':' ✓'),!p.fresh?'':p.lost.length?'fail':'ok')
     btn.dataset.pair=p.pair;btn.onclick=()=>detail(p)
     btn.setAttribute('aria-label','Fences '+p.pair+(!p.fresh?', no fresh win':p.lost.length?', lost '+p.lost.length+' saves':', safe'))
     pane.append(btn)
   })
   detail(focus.patches.find(p=>p.pair===preferred)||focus.patches.find(p=>p.fresh&&p.lost.length)||focus.patches.find(p=>p.fresh))
   const out=$('decisions'),d=cases.find(c=>c.id===id)
   out.replaceChildren()
   if(!d){set('decisions','This map was outside the 12 paired review cases.');return}
   for(const [mode,x] of Object.entries(d.picks)){
     const a=el('a',listNames[mode]+' picked '+(x.pair||'invalid')+' ↗')
     a.href=git+mode+'-'+id+'.json';out.append(a)
   }
 }
 for(const {id} of maps)$('maps').add(new Option(id,id))
 $('maps').onchange=()=>showMap($('maps').value)
 $('options').onchange=()=>detail(focus.patches.find(p=>p.pair===$('options').value))
 $('apply').onclick=()=>{loadExample(focus.level,$('options').value,true);jump('play')}
 $('verify').onclick=async()=>{
   const verify=$('verify')
   verify.disabled=true
   try{
     let n=0,m=0,a=0,b=0,c=0,i=0
     for(const map of maps){
       const {prior,patches}=info(map)
       const fresh=patches.filter(p=>p.fresh),lost=fresh.filter(p=>p.lost.length)
       const lossCount=lost.reduce((s,x)=>s+x.lost.length,0)
       if(map.saves!==prior.saves.length||map.candidates!==fresh.length||map.bad!==lost.length||lossCount!==map.losses)throw Error('Mismatch on map '+map.id)
       n+=patches.length;m+=fresh.length;a+=lost.length;b+=prior.saves.length;c+=lossCount
       if(++i%3===0){set('verified',i+' / '+maps.length+' maps checked');await new Promise(r=>setTimeout(r,1))}
     }
     if(n!==totals.patches||m!==totals.fresh||a!==totals.unsafe||b!==totals.saves||c!==totals.lost)throw Error('Counts do not match')
     set('verified','Recomputed '+n.toLocaleString('en-US')+' edits on this device. All 72 map totals match. '+m+' fresh wins, '+a+' with a broken save.')
   }catch(err){set('verified','Verification stopped. '+err.message)}
   finally{verify.disabled=false}
 }
 for(const row of summaries){
   const tr=el('tr')
   for(const text of [row.name,row.safe+'/'+row.total,row.exact+'/'+row.total,row.pass+'/'+row.total,row.missed,row.falseAlarm])tr.append(el('td',text))
   $('responses').append(tr)
 }
 set('interpret','Astra passed in both conditions on '+plural(pairs.both,'map')+'. On the other '+pairs.better+' maps it passed only when allowed to compute. Its direct answers missed one unsafe patch and rejected six safe ones.')
 const requested=maps.find(m=>m.id===url.searchParams.get('level'))
 if(!requested||!loadExample(requested,url.searchParams.get('patch')))loadExample(maps.find(m=>m.id===primary.id),primary.pair)
})()
