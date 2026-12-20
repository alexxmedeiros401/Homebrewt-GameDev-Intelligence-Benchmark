'use strict'
globalThis.Frost=Polar
;(()=>{
const $=id=>document.getElementById(id),pad=(n,k=2)=>String(n).padStart(k,'0')
const key=RELAY.keys, worlds=key.map(k=>k.split('/').map(s=>[...s].map(Number)))
const best=['ABxyAxy','xAxyBxy','BxBxBxy']
const attempt=()=>RELAY.demo[+$('attempt').value]
function trace(id,word){
 let x=1,y=1,out=''
 for(const ch of word){
   if(ch==='x'){out+=x;x=0}
   else if(ch==='y'){out+=y;y=0}
   else{
     const t=worlds[id][ch==='A'?0:1][x+2*y]
     x=t%2;y=t>>1
   }
 }
 return out
}
const groups=new Map()
const matchedGroup=document.createElement('optgroup'),original=document.createElement('optgroup')
matchedGroup.label='Matched levels';original.label='Original set'
$('world').append(matchedGroup,original)
for(const [j,t] of MATCHED.levels.entries()){
  t.ids.forEach((i,d)=>matchedGroup.append(new Option('#'+pad(i,3),'m'+(2*j+d))))
}
worlds.forEach((w,i)=>{
 const k=best.map(s=>trace(i,s)).join('/')
 if(!groups.has(k))groups.set(k,[])
 groups.get(k).push(i)
 original.append(new Option('#'+pad(i,3)+' · original',i))
})
const pairs=[...groups.values()].filter(g=>g.length>1)
if(groups.size!==544||pairs.length!==32||pairs.some(g=>g.length!==2))throw Error('Inconsistent transcript groups')
pairs.forEach((g,i)=>$('pair').add(new Option(pad(i+1),i)))
let adaptive=false
function transcript(id){
 return adaptive?attempt().stream[id][0]:best.map(s=>[s,trace(id,s)])
}
function cabinet(a,b,side){
 const rec=transcript(a),other=transcript(b)
 let ids=key.map((_,i)=>i)
 const html=['<div class="machine"><i></i>Machine '+side.toUpperCase()+'<span>Wiring #'+pad(a,3)+'</span></div>',
 '<div class="row head"><span>No.</span><span>Actions</span><span>Readout</span><span>Possible</span></div>']
 rec.forEach(([s,obs],i)=>{
   const [t,otherBits]=other[i]
   ids=ids.filter(id=>trace(id,s)===obs)
   const lights=[...obs].map((bit,j)=>'<i class="'+(bit==='1'?'on ':'')+(s===t&&bit!==otherBits[j]?'diff':'')+'"></i>').join('')
   html.push('<div class="row"><span class="n">'+pad(i+1)+'</span><code class="'+(s===t?'':'changed')+'">'+s+'</code><span class="lights" role="img" aria-label="Readout '+[...obs].join(' ')+'" title="'+obs+'">'+lights+'</span><span class="n '+(i===2?'answer':'')+'">'+ids.length+'</span></div>')
 })
 $(side).innerHTML=html.join('')
 if(!ids.includes(a)||ids.length!==(adaptive?1:2))throw Error('Replay disagrees with the submitted program')
}
function pair(){return pairs[+$('pair').value]}
function compare(){
 const [a,b]=pair()
 cabinet(a,b,'a');cabinet(b,a,'b')
 document.body.classList.toggle('resolved',adaptive)
 $('adaptive').setAttribute('aria-pressed',String(adaptive))
 $('fixed').setAttribute('aria-pressed',String(!adaptive))
 const moment=transcript(a).findIndex((row,i)=>row[1]!==transcript(b)[i][1])+1
 $('verdict').textContent=adaptive?'Different readings on visit '+moment+'.':'Three visits. Still a tie.'
 $('why').textContent=adaptive?'By the final visit each machine has just one possible wiring. The program identifies both.':'This script is optimal overall. It still leaves these two machines indistinguishable.'
 $('swap').textContent=adaptive?'Compare fixed script':'Let it adapt →'
}
$('adaptive').onclick=()=>{adaptive=true;compare()}
$('fixed').onclick=()=>{adaptive=false;compare()}
$('swap').onclick=()=>{adaptive=!adaptive;compare()}
$('next').onclick=()=>{$('pair').value=(+$('pair').value+1)%pairs.length;select()}
$('attempt').onchange=()=>{compare();target()}
$('pair').onchange=select
function select(){
 $('world').value='m'+(2*+$('pair').value);compare();target()
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const stage=frostStage($('game'))
let board,game,path,rails,state,index=0,raf=0,active=false,view,stranded=false,example=null
function draw(frame){
 view=frame;stage.render({board,rails,s:state,...frame})
}
function stats(){
 $('progress').textContent=game.won(state)?'Home • all lit':pad(index)+' / '+pad(path.length)+' moves'
 $('step').disabled=!!raf||game.won(state)
 $('play').textContent=active?'Pause':game.won(state)?'Play again':index?'Continue':'Play win'
 $('finish').textContent=game.won(state)?'All three towers lit. The snowcat is home.':('Verifier route  ·  '+[...path].map(d=>'↑→↓←'['URDL'.indexOf(d)]).join(' '))
}
function stop(){
 cancelAnimationFrame(raf);raf=0;active=false
}
function reset(){
 stop();stranded=false;index=0;state=board.initial;draw({dir:'U'});stats()
}
function move(){
 if(game.won(state)){active=false;stats();return}
 const dir=path[index],trace=[state],end=game.move(state,dir,trace)
 if(end===state)throw Error('Blocked route')
 const start=performance.now(),n=trace.length-1,dur=180+85*n
 function animate(now){
   const frac=Math.max(0,Math.min(1,(now-start)/dur))
   if(frac===1||(reduced&&!active)){
     state=end;index++;raf=0
     if(game.won(state))active=false
     draw({dir});stats()
     if(active)move()
     return
   }
   if(!reduced){
     const x=frac*frac*(3-2*frac)*n,i=Math.min(n-1,Math.floor(x))
     const a=stage.at(Polar.square(trace[i])),b=stage.at(Polar.square(trace[i+1]))
     const xy=a.map((v,k)=>v+(b[k]-v)*(x-i))
     draw({s:trace[Math.round(x)],xy,dir})
   }
   raf=requestAnimationFrame(animate)
 }
 raf=requestAnimationFrame(animate);stats()
}
$('step').onclick=()=>{if(!raf)move()}
$('play').onclick=()=>{
 if(active){stop();draw({dir:path[index]});stats();return}
 if(raf)return
 if(stranded||game.won(state))reset()
 active=true;move()
}
$('reset').onclick=reset
function target(exchange=false){
 stop()
 const choice=$('world').value
 const match=choice.startsWith('m'),n=match?+choice.slice(1):-1
 const id=match?MATCHED.levels[n>>1].ids[n%2]:+choice
 const entry=attempt().stream[id],map=match?MATCHED.levels[n>>1]:STUDY.maps.find(m=>m.id===RELAY.levels[id])
 const [,guess,p,table,passed]=entry,[red,blue,gold]=table.split('-').map(w=>[...w].map(Number))
 if(guess!==key[id]||!passed)throw Error('Unverified wiring')
 board=Polar.board(map.grid,map.edges,{red,blue,gold})
 rails=match?MATCHED.picks[+$('attempt').value][exchange?(n^1):n]:p
 game=board.game(rails)
 const old=board.old(),out=board.assess(rails,old)
 path=game.solve().from(board.initial)
 if(!out.fresh||!!out.lost.length!==exchange||!game.won(game.replay(board.initial,path)))throw Error('Failed release')
 $('level').textContent=(match?'Pair '+pad(1+(n>>1))+'  /  '+(n%2?'B':'A'):'Original  /  '+map.id)
 $('twin').textContent=match?'Other machine':'Use pair '+pad(1+(+$('pair').value))
 $('twin').onclick=()=>{$('world').value='m'+(match?(n^1):2*+$('pair').value);target()}
 $('exchange').hidden=!match
 $('exchange').textContent=exchange?'Restore fences':'Swap fences'
 $('exchange').setAttribute('aria-pressed',String(exchange))
 $('exchange').onclick=()=>target(!exchange)
 $('stuck').hidden=!exchange
 $('effect').textContent=exchange?'Deliberate swap. A new game still works, but '+out.lost.length+' old '+(out.lost.length===1?'save is':'saves are')+' trapped.':''
 $('facts').classList.toggle('bad',exchange)
 const data=[['Discovered A / B',guess],['Tower code',table],['Installed fences',rails[0]+' + '+rails[1]],['Old saves still winnable',(map.saves-out.lost.length)+' / '+map.saves]]
 $('facts').innerHTML=data.map(([label,v])=>'<div><dt>'+label+'</dt><dd>'+v+'</dd></div>').join('')
 example=out.lost.length?{s:out.lost[0],prefix:old.graph.to(out.lost[0])}:null
 reset()
 if(exchange)loadSave()
}
function loadSave(){
 if(!example)return
 stop();stranded=true;index=0;state=example.s
 const zone=[...new Set(game.solve([state]).states.map(Polar.square))]
 draw({dir:example.prefix.at(-1),zone})
 $('step').disabled=true;$('play').textContent='Play fresh'
 $('progress').textContent='Old save • trapped'
 $('finish').textContent='Saved after '+example.prefix.length+' moves. Orange marks every reachable square.'
}
$('stuck').onclick=loadSave
$('world').onchange=()=>{if($('world').value.startsWith('m')){$('pair').value=(+$('world').value.slice(1))>>1;compare()}target()}
select()
new ResizeObserver(()=>{stage.resize();draw(view)}).observe($('game'))
})()
