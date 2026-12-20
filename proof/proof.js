'use strict'
// Recompute reachability at run time. The counterfactual changes only the
// reference gate rule. Neither branch elicits a new answer from a model.
;(function(scope){
 function examine(Yard,rows,start,closed=false){
   const game=Yard.game(rows,closed)
   const space=game.scan([start])
   return {reachable:space.states.length,goals:space.states.filter(game.won).length,route:space.from(start)}
 }
 function play(Yard,rows,start,route,move){
   const game=Yard.game(rows),frames=[{...start}]
   let reference={...start}
   for(const action of route){
     reference=game.step(reference,action)
     const actual=move(rows.slice(),{...frames.at(-1)},action)
     if(['p','c','lights','badge'].some(k=>actual[k]!==reference[k]))throw Error('Movement mismatch')
     frames.push({...actual})
   }
   if(!game.won(reference)||!reference.badge)throw Error('Delivery failed')
   return frames
 }
 if(typeof module==='object'&&module.exports){module.exports={examine,play};return}
 const $=name=>document.getElementById(name)
 const pos=STUDY.cases.find(x=>x.label==='B')
 const rows=Yard.install(LEVELS[pos.level-1].rows,Port.slots[pos.level-1])
 const start=Yard.decode(pos.key,2)
 const current=examine(Yard,rows,start)
 if(current.route!==pos.target||current.route.length!==20)throw Error('Archived route changed')
 const frames=play(Yard,rows,start,current.route,ENTRIES[1].move)
 const last=frames.length-1,canvas=$('game'),gpu=document.createElement('canvas'),ctx=canvas.getContext('2d')
 let index=0,timer=null,renderer
 const notes=[
   'The worker starts on a switch.',
   'Step off the switch.',
   'Step back on. The gate opens.',
   'Move above the crate.',
   'Push the crate out of the gate.',
   'Walk toward the second switch.',
   'Both switches are lit. The gate closes.',
   'Head toward the yellow stamp.',
   'The stamp is one step to the left.',
   'Stamp collected. Delivery is enabled.',
   'Return toward the second switch.',
   'Move down the corridor.',
   'One switch is lit. The gate reopens.',
   'Walk toward the gate.',
   'Stand in the open gate.',
   'Push the crate into the bottom row.',
   'Move around the crate.',
   'Line up with the delivery bay.',
   'Push the crate left.',
   'One last push to the bay.',
   'Delivered. All 20 moves matched.'
 ]
 const names={U:'Up',R:'Right',D:'Down',L:'Left'}
 function label(){
   $('watch').textContent=timer!==null?'Pause':index===last?'Replay win':index?'Resume':'Watch 20 moves'
   $('watch').classList.toggle('playing',timer!==null)
 }
 function pause(){
   if(timer!==null)clearInterval(timer)
   timer=null;label()
 }
 function show(i){
   index=Math.min(last,Math.max(0,i))
   $('input').hidden=index!==0
   canvas.hidden=index===0
   let mode='Original input'
   if(index){
     if(renderer===undefined){
       try{renderer=typeof IceLib==='undefined'||!gpu.getContext('webgl2',{antialias:true,preserveDrawingBuffer:true})?null:yardStage(gpu)}
       catch{renderer=null}
     }
     if(renderer){
       try{
         renderer.draw(rows,frames[index],KITS['03'])
         renderer.view(pos.view)
         if(gpu.getContext('webgl2').isContextLost())throw Error('context lost')
         ctx.drawImage(gpu,0,0,canvas.width,canvas.height)
       }catch{renderer=null}
     }
     if(!renderer){
       if(canvas.width!==576){canvas.width=576;canvas.height=448}
       ctx.reset()
       ENTRIES[1].draw(ctx,rows,frames[index])
     }
     mode=(renderer?'3D':'2D')+' replay / '+names[current.route[index-1]]
   }
   $('mode').textContent=mode
   $('notice').textContent=notes[index]
   $('count').textContent=String(index).padStart(2,'0')+' / '+last
   $('timeline').value=index
   $('timeline').setAttribute('aria-valuetext',index+' of '+last+'. '+notes[index])
   $('prev').disabled=index===0
   $('next').disabled=index===last
   canvas.setAttribute('aria-label',mode+'. '+notes[index])
   if(index===last)pause()
   label()
 }
 $('watch').onclick=()=>{
   if(timer!==null){pause();return}
   if(index===last)show(0)
   const edge=$('controls').getBoundingClientRect().bottom
   if(edge>innerHeight)$('controls').scrollIntoView({block:'end'})
   timer=setInterval(()=>show(index+1),530)
   label()
 }
 $('prev').onclick=()=>{pause();show(index-1)}
 $('next').onclick=()=>{pause();show(index+1)}
 $('timeline').oninput=e=>{pause();show(Number(e.target.value))}
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
 $('test').onclick=()=>{
   const results=$('results')
   results.replaceChildren()
   const fmt=x=>x.toLocaleString('en-US')
   for(const stopped of [false,true]){
     const a=examine(Yard,rows,start,stopped)
     const line=document.createElement('p'),head=document.createElement('strong')
     head.textContent=stopped?'Locked gate. ':'Working gate. '
     line.append(head,fmt(a.reachable)+' reachable states. '+(a.route===null?'No route wins.':a.route.length+' moves to win.'))
     results.append(line)
   }
   $('test').textContent='Run again'
 }
 $('watch').hidden=$('controls').hidden=$('test').hidden=false
 show(0)
})(globalThis)
