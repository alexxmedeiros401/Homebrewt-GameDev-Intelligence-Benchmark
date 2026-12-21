'use strict'
// Post-study example. Evaluate the two designs with one set of reference rules.
// The drawing code is held constant so only placement changes.
;(function(){
 const fixture={level:4,prefix:'DDLDDRRULDLURULLLUU',quick:12,longer:25}
 function build(Y,levels){
   const rows=levels[fixture.level-1].rows
   const first=Y.game(rows)
   const saved=[...fixture.prefix].reduce((s,d)=>first.step(s,d),first.start)
   const before=first.scan().from(saved)
   function run(slot){
     const installed=Y.install(rows,slot),g=Y.game(installed)
     const start={...saved,badge:false}
     const route=g.scan([start]).from(start)
     if(!route)throw Error('Save no longer winnable')
     const frames=[start]
     for(const d of route)frames.push(g.step(frames.at(-1),d))
     if(!g.won(frames.at(-1)))throw Error('Incomplete route')
     return {installed,route,frames}
   }
   return {saved,before,quick:run(fixture.quick),longer:run(fixture.longer)}
 }
 if(typeof module==='object'&&module.exports){module.exports={fixture,build};return}
 const data=build(Yard,LEVELS)
 const $=id=>document.getElementById(id)
 const play=$('comparePlay'),slider=$('elapsed'),last=data.longer.route.length
 const quick=data.quick.route.length
 if(last!==22||quick!==6||data.before.length!==4)throw Error('Save or rules changed')
 let timer=null
 function stop(){
   if(timer!==null)clearInterval(timer)
   timer=null
   play.classList.remove('playing')
   play.textContent=+slider.value===0?'Play both':+slider.value===last?'Replay both':'Resume'
 }
 function paint(step){
   slider.value=step
   $('elapsedText').textContent=step+' / '+last
   for(const id of ['quick','longer']){
     const {installed,frames,route}=data[id]
     const i=Math.min(step,route.length),canvas=$(id),s=frames[i]
     const ctx=canvas.getContext('2d')
     ctx.reset()
     ENTRIES[1].draw(ctx,installed,s)
     const done=i===route.length
     const status=done?'Delivered in '+i+' moves':(s.badge?'Stamp collected':'Stamp required')+' · '+(route.length-i)+' left'
     const note=$(id+'State')
     note.textContent=status
     note.classList.toggle('done',done)
     canvas.setAttribute('aria-label','Move '+i+'. '+status+'. Worker on '+s.p+', cargo on '+s.c+'.')
   }
   slider.setAttribute('aria-valuetext','Move '+step+' of '+last+'. Neon and Opus. '+$('quickState').textContent+'. Astra. '+$('longerState').textContent+'.')
   if(step===last||timer===null)stop()
 }
 play.onclick=()=>{
   if(timer!==null){stop();return}
   if(+slider.value===last)paint(0)
   play.classList.add('playing')
   play.textContent='Pause'
   timer=setInterval(()=>paint(+slider.value+1),490)
 }
 $('six').onclick=()=>{stop();paint(quick)}
 slider.oninput=()=>{stop();paint(+slider.value)}
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
 $('watch').addEventListener('click',stop)
 play.addEventListener('click',()=>{if($('watch').classList.contains('playing'))$('watch').click()})
 paint(0)
 $('comparison').hidden=false
})()
