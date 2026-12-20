'use strict'
;(()=>{
 const $=id=>document.getElementById(id)
 let stage
 try{stage=yardStage(document.querySelector('canvas'))}catch{$('unsupported').hidden=false}
 const art=document.querySelector('canvas'),out=document.createElement('canvas')
 out.width=720;out.height=640;out.hidden=true;out.setAttribute('aria-label','Colored surfaces visible to the pixel test')
 art.after(out)
 const buffer=document.createElement('canvas')
 let maskOn=false,inspector
 function inspectCues(){
   if(!inspector)inspector=yardStage(buffer,true)
   const entries=inspector.draw(all[level].rows,state,KITS[id])
   inspector.view(side)
   const counts=inspector.counts(entries.length),idx=counts.indexOf(Math.min(...counts))
   const ctx=out.getContext('2d',{willReadFrequently:true})
   ctx.drawImage(buffer,0,0)
   const im=ctx.getImageData(0,0,720,640)
   const lookup=[0x0b1928,...entries.map(([k])=>parseInt(Port.palette[k].slice(1),16))]
   for(let i=0;i<im.data.length;i+=4){
     const color=lookup[im.data[i]]
     im.data[i]=color>>16;im.data[i+1]=(color>>8)&255;im.data[i+2]=color&255
   }
   ctx.putImageData(im,0,0)
   const [k,tile]=entries[idx]
   $('reading').textContent='Only exposed cue surfaces are colored. The smallest signal here is '+k.replace(/([A-Z])/g,' $1').toLowerCase()+' at tile '+tile+', with '+list(counts[idx])+' visible pixels at 720 × 640. This is a fresh measurement on your device.'
 }
 const choices=Object.keys(KITS).sort(),all=Port.cases(),model=ENTRIES[1]
 const root='https://github.com/alexxmedeiros401/Homebrewt-GameDev-Intelligence-Benchmark/blob/main/yard/spatial/records/'
 let id=choices[0],level=0,side=0,history=[],state,timer=null,mode='closed',basis,locked=false
 const list=n=>n.toLocaleString('en-US')
 const arrow={ArrowUp:'U',ArrowRight:'R',ArrowDown:'D',ArrowLeft:'L',w:'U',a:'L',s:'D',d:'R'}
 function halt(){clearInterval(timer);timer=null;$('watch').textContent='▶ Watch solution'}
 function closed(){
   const s=all[0]
   return s.frames.map(key=>Yard.decode(key,2)).find(x=>x.c===s.game.tiles.indexOf('G')&&[0,3].includes(x.lights)&&s.scan.from(x)!==null)
 }
 function current(){return TRIALS.find(t=>t.name===id)}
 function focus(){
   const {game,scan}=all[level],path=scan.from(state)
   locked=game.won(state)
   const onGate=game.tiles[state.c]==='G'
   const open=state.lights===1||state.lights===2
   const status=locked?['Delivered.','The accepted goal state has the crate in the bay and the stamp collected. Reset to try again or choose another depot.']:
    mode==='inspect'&&!history.length?['Recorded test position',basis]:
    onGate&&!open?['Closed around a crate',path===null?'Even if you open the gate, there is no way to finish from this position. Compare it with the Closed gate sample.':'The red gate must stay visible without drawing a bar through the orange crate. Light exactly one switch to open the gate and push the crate.']:
    path===null?['No route remains','This position cannot reach the delivery bay under the game rules. Undo a move or start again.']:
    onGate?['The gate is open','One switch is lit. The crate can pass if you push it into a free tile. Both lights on would close the gate.']:
    !state.badge?['Collect the stamp','Step onto yellow before delivery. Violet switches toggle when you enter them. Light exactly one to open the gate.']:
    ['Deliver the crate','The stamp is yours. Get behind the orange crate and push it onto the pink delivery bay.']
   $('label').textContent=status[0];$('focus').textContent=status[1]
   $('stamp').textContent=state.badge?'Stamp ✓':'No stamp'
   $('lamp').style.setProperty('--lamp',open?'#38f2a6':'#ff465d')
   $('gate').textContent=open?'Gate open':'Gate shut'
   $('undo').disabled=!history.length
   $('length').textContent=history.length
   $('watch').disabled=locked||path===null
   document.querySelectorAll('[data-m]').forEach(b=>b.disabled=locked)
 }
 function paint(){
   if(maskOn)inspectCues()
   else{stage?.draw(all[level].rows,state,KITS[id]);stage?.view(side)}
   $('rotate').textContent='View '+(side?'B':'A')+' ⇄'
   $('depot').value=level
   focus()
 }
 function load(kind,index=level){
   halt();mode=kind;history=[];level=index;side=0
   if(kind==='closed'){level=0;state=closed()}
   else if(kind==='sample'&&sample){
     level=sample.level-1;state=Yard.decode(sample.key,2);side=sample.view
   }
   else if(kind==='inspect'){
     const r=current(),x=Object.values(r.visual.firsts)[0]
     if(x){
       level=x.level-1;side=x.view;state=Yard.decode(x.id,2)
       const what=Object.keys(r.visual.firsts)[0]
       basis='Kit '+id+', tile '+x.tile+'. The '+what+' cue had '+x.pixels+' exposed pixels in view '+(side?'B':'A')+'. The required minimum was 36.'
     }else if(r.geometry.first){
       level=r.geometry.first[0]-1;state=Yard.decode(r.geometry.first[1],2)
       basis='Kit '+id+'. Intersecting objects here: '+r.geometry.first.slice(2).join(', ')+'.'
     }else{load('closed');return}
   }else state=model.initial(all[level].rows)
   paint()
 }
 function select(choice){
   id=choice
   const r=current(),g=r.geometry,v=r.visual
   const row=(msg,tag,pass)=>'<div class="row"><span>'+msg+'</span><b class="'+(pass?'pass':'fail')+'">'+tag+'</b></div>'
   const design=g.faults.length?'Check '+g.faults.map(f=>f[0]+' ('+f[1]+')').join(', ')+'. ':'All twelve shapes meet the dimensions. '
   const detail=design+(g.colliding?list(g.colliding)+' states have an overlap. ':'')+'Smallest exposed signal in the sampled views is '+list(v.low)+' pixels. The minimum is 36.'
   $('detail').innerHTML=row('Shape requirements',g.faults.length?list(g.faults.length)+' faults':'Pass',!g.faults.length)+row('No intersection',list(g.tested-g.colliding)+' / '+list(g.tested),!g.colliding)+row('All cues exposed',list(v.views-v.badViews)+' / '+list(v.views),v.pass)+'<p></p>'
   $('detail').querySelector('p').textContent=detail
   for(const btn of document.querySelectorAll('[data-id]'))btn.setAttribute('aria-pressed',String(btn.dataset.id===id))
   $('raw').href=root+'kit-'+id+'.json'
   $('inspect').hidden=!g.first&&!Object.keys(v.firsts).length
   paint()
 }
 function move(d,watch=false){
   if(!watch)halt()
   if(locked)return
   const {rows}=all[level]
   const next=model.move(rows,{...state},d)
   if(Yard.encode(next)===Yard.encode(state))return
   history.push(state);state=next;paint()
   if(locked)halt()
 }
 for(const r of TRIALS){
   const b=document.createElement('button')
   b.textContent='Kit '+r.name;b.dataset.id=r.name
   if(!choices.includes(r.name)){b.disabled=true;b.textContent+=' ×'}
   else b.onclick=()=>select(r.name)
   $('kits').append(b)
 }
 $('watch').onclick=()=>{
   if(timer!==null){halt();return}
   const path=all[level].scan.from(state)
   if(!path)return
   let n=0;$('watch').textContent='Ⅱ Pause'
   timer=setInterval(()=>{move(path[n++],true);if(n>=path.length)halt()},380)
 }
 $('closed').onclick=()=>load('closed')
 $('fresh').onclick=()=>load('fresh')
 $('inspect').onclick=()=>load('inspect')
 $('depot').onchange=e=>load('fresh',Number(e.target.value))
 $('rotate').onclick=()=>{side=1-side;paint()}
 $('mask').disabled=!stage
 $('mask').onclick=()=>{
   maskOn=!maskOn;art.hidden=maskOn;out.hidden=$('reading').hidden=!maskOn
   $('mask').setAttribute('aria-pressed',String(maskOn))
   $('mask').textContent=maskOn?'Show game':'Show cue test'
   paint()
 }
 $('reset').onclick=()=>load(mode)
 $('undo').onclick=()=>{halt();if(history.length)state=history.pop();paint()}
 const input=d=>move(side?'DLUR'['URDL'.indexOf(d)]:d)
 for(const b of document.querySelectorAll('[data-m]'))b.onclick=()=>input(b.dataset.m)
 addEventListener('keydown',e=>{
   if(e.altKey||e.ctrlKey||e.metaKey||e.target.tagName==='SELECT')return
   if(arrow[e.key]){e.preventDefault();input(arrow[e.key])}
 })
 const params=new URLSearchParams(location.search)
 const sample=typeof STUDY==='object'&&STUDY.cases.find(q=>q.label===params.get('case'))
 if(choices.includes(params.get('kit')))id=params.get('kit')
 load('closed');select(id)
 if(params.has('inspect')&&!$('inspect').hidden)load('inspect')
 if(params.has('fresh'))load('fresh')
 if(sample)load('sample')
})()
