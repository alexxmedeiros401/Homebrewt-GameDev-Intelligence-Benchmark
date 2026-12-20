'use strict'
;(()=>{
const $=id=>document.getElementById(id),{board,dirs}=Frost
const faults=[
 ['ok','Recorded update','Each object must contribute visible pixels where the game says it is. Both fences must match the collision boundaries.'],
 ['hide','Hide one fence','The invisible fence still blocks the player. Only a rendered check can catch the missing cue.'],
 ['rotate','Rotate a fence','The barrier is visible, but its long axis now crosses the wrong boundary.'],
 ['shift','Move a fence','The visible barrier has moved halfway toward a cell center. The underlying collision edge stayed put.'],
 ['brake','Hide a brake','A first crossing will still stop the player on a tile that appears to be spent.'],
 ['tower','Freeze a light','The tower looks the same before and after activation. Its mesh alone cannot signal the change.'],
 ['physics','Disable collisions','Both barriers are visible in the correct place, but the player passes through them.']
]
function checkEdges(b,wanted,actual){
  let tested=0,errors=0
  const game=b.game(actual)
  const closed=new Set([...wanted].map(i=>b.edges[i].join('-')))
  for(let pos=0;pos<b.cells.length;pos++){
    if(b.cells[pos]==='#')continue
    for(const [d,j] of [pos-b.W,pos+1,pos+b.W,pos-1].entries()){
      if(j<0||j>=b.cells.length||b.cells[j]==='#'||Math.abs(pos%b.W-j%b.W)>1)continue
      const trace=[]
      game.move(pos*32,dirs[d],trace)
      const blocked=closed.has([Math.min(pos,j),Math.max(pos,j)].join('-'))
      if(blocked?trace.length>0:!trace.length||Frost.square(trace[0])!==j)errors++
      tested++
    }
  }
  return {tested,errors}
}
function reader(host){
 let refs
 const stage=frostStage(host,r=>{refs=r})
 function check(i,fault='ok'){
   const map=STUDY.maps[i],b=board(map.grid,map.edges),code=RELEASES[i]
   stage.render({board:b,rails:code,s:b.initial})
   if(!refs)throw Error('This check needs WebGL 2. The 2D game remains available.')
   const {camera,scene,gl,rails,posts,brakes}=refs
   const ctx=gl.getContext(),w=ctx.drawingBufferWidth,h=ctx.drawingBufferHeight
   const draw=()=>gl.render(scene,camera),v=new IceLib.Vector3()
   const first=rails.children[0]
   if(fault==='hide')first.visible=false
   if(fault==='rotate')first.rotation.y+=Math.PI/2
   if(fault==='shift')first.position.x+=.5
   if(fault==='brake')brakes.x.visible=false
   draw()
   const px=h/(camera.top-camera.bottom)
   const near=(x,y,z)=>{
     v.set(x,y,z).project(camera)
     const a=Math.floor((v.x+1)*w/2),d=Math.floor((v.y+1)*h/2),r=Math.ceil(px*.71)
     const x0=Math.max(0,a-r),y0=Math.max(0,d-r)
     const width=Math.min(a+r,w)-x0,height=Math.min(d+r,h)-y0
     if(width<=0||height<=0)return ()=>new Uint8Array(0)
     return ()=>{
       const bytes=new Uint8Array(4*width*height)
       ctx.readPixels(x0,y0,width,height,ctx.RGBA,ctx.UNSIGNED_BYTE,bytes)
       return bytes
     }
   }
   const delta=(read,change,restore)=>{
     const base=read();change();draw();const altered=read()
     restore();draw()
     let count=0
     for(let k=0;k<base.length;k+=4){
       if(Math.max(...[0,1,2].map(q=>Math.abs(base[k+q]-altered[k+q])))>=32)count++
     }
     return count
   }
   const visible=(obj,read)=>{
     const was=obj.visible
     return delta(read,()=>{obj.visible=false},()=>{obj.visible=was})
   }
   const signal={},shape=[]
   for(const [j,c] of [...code].entries()){
     const [a,z]=b.edges[c],obj=rails.children[j]
     const x=(a%b.W+z%b.W-b.W+1)/2,y=(Math.floor(a/b.W)+Math.floor(z/b.W)-b.H+1)/2
     signal['fence'+j]=visible(obj,near(x,.23,y))
     let xmin=Infinity,xmax=-Infinity,zmin=Infinity,zmax=-Infinity
     obj.traverse(g=>{
       if(!g.isMesh)return
       const pos=g.geometry.getAttribute('position')
       for(let q=0;q<pos.count;q++){
         v.fromBufferAttribute(pos,q).applyMatrix4(g.matrixWorld)
         xmin=Math.min(xmin,v.x);xmax=Math.max(xmax,v.x)
         zmin=Math.min(zmin,v.z);zmax=Math.max(zmax,v.z)
       }
     })
     const dx=xmax-xmin,dz=zmax-zmin,horiz=z-a===b.W
     const long=horiz?dx:dz,short=horiz?dz:dx
     shape.push(Math.abs((xmax+xmin)/2-x)<.02&&Math.abs((zmax+zmin)/2-y)<.02&&long>.88&&long<=1.01&&short<.18)
   }
   for(const k of 'xy'){
     const [x,z]=stage.at(b.cells.indexOf(k))
     signal[k]=visible(brakes[k],near(x,.1,z))
   }
   const [x,z]=stage.at(b.cells.indexOf('C')),off=posts.C[0],on=posts.C[1]
   const cue=onOff=>{off.visible=!onOff;on.visible=onOff}
   signal.tower=delta(near(x,.53,z),()=>cue(fault!=='tower'),()=>cue(false))
   const {tested,errors}=checkEdges(b,code,fault==='physics'?'':code)
   const min=Math.max(6,Math.ceil(.008*px*px))
   const failed=Object.keys(signal).filter(k=>signal[k]<min)
   return {map:map.id,code,fault,w,h,signal,min,failed,shape,tested,errors,pass:!failed.length&&shape.every(Boolean)&&errors===0}
 }
 return {check}
}
const maps=$('map'),select=$('fault')
STUDY.maps.forEach(({id},i)=>maps.add(new Option(id,i)))
faults.forEach(([id,text])=>select.add(new Option(text,id)))
maps.value=STUDY.maps.findIndex(x=>x.id==='8-193')
const live=reader($('mount'))
function display(){
 try{
  const result=live.check(+maps.value,select.value),{pass,signal,min,shape,tested,errors}=result
  $('status').textContent=pass?'All checks pass':'Defect detected'
  $('status').classList.toggle('bad',!pass)
  const data=[['Visible fence pixels',[signal.fence0,signal.fence1].join(' / ')],['Visible brake pixels',[signal.x,signal.y].join(' / ')],['Tower change',signal.tower+' px'],['Required per cue','≥ '+min+' px'],['Fence alignment',shape.filter(Boolean).length+' / 2'],['Correct crossings',(tested-errors)+' / '+tested]]
  $('facts').innerHTML=data.map(([k,t])=>'<div><dt>'+k+'</dt><dd>'+t+'</dd></div>').join('')
  $('why').textContent=faults.find(r=>r[0]===select.value)[2]
  document.body.dataset.check=pass?'pass':'fail'
  window.lastCheck=result
 }catch(e){window.lastCheck=null;$('facts').textContent='';$('why').textContent='';$('status').textContent=e.message;$('run').disabled=true;document.body.dataset.check='unavailable'}
}
maps.onchange=select.onchange=display
$('clear').onclick=()=>{select.value='ok';display()}
new ResizeObserver(display).observe($('mount'))
window.testAll=async function testAll(width=640,height=480){
 const el=document.createElement('div')
 el.id='batch';el.style.width=width+'px';el.style.height=height+'px';el.innerHTML='<canvas></canvas>';document.body.appendChild(el)
 const batch=reader(el),rows=[]
 try{
   for(let i=0;i<STUDY.maps.length;i++){
     rows.push(batch.check(i))
     if(i%3===0){$('summary').textContent='Checking '+(i+1)+' of 72…';await new Promise(r=>setTimeout(r,0))}
   }
   for(const [fault] of faults.slice(1))rows.push(batch.check(STUDY.maps.findIndex(x=>x.id==='8-193'),fault))
   const ok=rows.filter(r=>r.fault==='ok'&&r.pass).length, caught=rows.filter(r=>r.fault!=='ok'&&!r.pass).length
   $('summary').textContent=ok+' of 72 reference scenes passed. '+caught+' of 6 injected defects detected.'
   return rows
 }finally{
   const gl=el.querySelector('canvas').getContext('webgl2')
   if(gl)gl.getExtension('WEBGL_lose_context')?.loseContext()
   el.remove()
 }
}
$('run').onclick=async()=>{
 $('run').disabled=true
 try{await window.testAll()}catch(e){$('summary').textContent=e.message}finally{$('run').disabled=false}
}
})()
