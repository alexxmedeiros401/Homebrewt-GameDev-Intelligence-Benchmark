(function(scope,factory){
 if(typeof module==='object'&&module.exports)module.exports=factory(require('../engine.js'),require('../levels.js'),require('../test-plan.js'))
 else scope.Port=factory(scope.Yard,scope.LEVELS,scope.TestPlan)
})(globalThis,function(Y,levels,P){
 'use strict'
 const palette={worker:'#70E7FF',crate:'#FFA63C',wall:'#7893B3',bay:'#E769FF',stamp:'#FFF2A6',
   aOn:'#D8FF67',aOff:'#8777FF',bOn:'#D8FF67',bOff:'#8777FF',
   gateOpen:'#38F2A6',gateClosed:'#FF465D',gateOccupied:'#FF465D'}
 const slots=[10,32,10,25,16],names=Object.keys(palette),reserved=new Set(Object.values(palette))
 const e=1e-8,min=36
 function cases(){return levels.map((l,i)=>P.task(l,slots[i]))}
 function parse(text){
   if(typeof text!=='string'||[...text].length>12000)throw Error('Length')
   const kit=JSON.parse(text)
   if(!kit||Object.keys(kit).sort().join()!==names.slice().sort().join())throw Error('Object keys')
   for(const k of names){
     if(!Array.isArray(kit[k])||kit[k].length<1||kit[k].length>16)throw Error(k+' box count')
     for(const b of kit[k]){
       if(!Array.isArray(b)||b.length!==7||!b.slice(0,6).every(Number.isFinite)||typeof b[6]!=='string'||!/^#[0-9a-f]{6}$/i.test(b[6]))throw Error(k+' box format')
       b[6]=b[6].toUpperCase()
       if(b.slice(3,6).some(a=>a<=0||a>10)||b.slice(0,3).some(a=>Math.abs(a)>10))throw Error(k+' unsafe extent')
     }
   }
   return kit
 }
 function span(b,i,dir){return b[i]+dir*b[i+3]*.5}
 function core(b){return Math.abs(b[0])<=b[3]/2+e&&Math.abs(b[2])<=b[5]/2+e&&b[3]+e>=.32&&b[4]+e>=.26&&b[5]+e>=.32}
 function bar(b){return [0,1,2].every(i=>span(b,i,-1)<=[-.33,.1,-.04][i]+e&&span(b,i,1)+e>=[.33,.47,.04][i])}
 function clashes(a,b){return [0,1,2].every(i=>(a[i+3]+b[i+3])/2>Math.abs(a[i]-b[i])+e)}
 function design(kit){
   const faults=[]
   for(const k of names){
     const part=kit[k],actor=k==='worker'||k==='crate'
     if(!part.some(b=>b[6]===palette[k]))faults.push([k,'missing cue'])
     if((actor||k==='wall')&&!part.some(core))faults.push([k,'central solid'])
     if(k==='gateClosed'&&!part.some(bar))faults.push([k,'barrier'])
     part.forEach((b,j)=>{
       if(reserved.has(b[6])&&b[6]!==palette[k])faults.push([k,'reserved color',j])
       for(let i=0;i<3;i++){
         if(b[i+3]<.01-e||span(b,i,-1)<(i===1?actor ? .08 : 0:-.5)-e||span(b,i,1)>(i===1?1.1:.5)+e)faults.push([k,'bounds',j,i])
       }
       if((k==='gateOpen'||k==='gateOccupied')&&span(b,1,1)>.08+e&&[0,2].some(i=>Math.abs(b[i])-b[i+3]*.5<.31-e))faults.push([k,'passage',j])
     })
   }
   return faults
 }
 function features(rows,s){
   const t=rows.join(''),out=[['worker',s.p],['crate',s.c]]
   for(let i=0;i<63;i++){
     let k
     switch(t[i]){
       case '#': k='wall';break
       case 'D': k='bay';break
       case 'a': k=s.lights&1?'aOn':'aOff';break
       case 'b': k=s.lights&2?'bOn':'bOff';break
       case 'q': if(!s.badge)k='stamp';break
       case 'G': k=[1,2].includes(s.lights)?'gateOpen':s.c===i||s.p===i?'gateOccupied':'gateClosed';break
     }
     if(k)out.push([k,i])
   }
   return out
 }
 function fits(kit,all){
   const table=new Map(),faults=design(kit),states=[],seen=new Map()
   let tested=0,shutOnCrate=0
   all.forEach(({rows,scan},i)=>{
     for(const s of scan.states){
       tested++
       const keys=features(rows,s),collisions=[]
       for(const [actor,tile] of keys.slice(0,2)){
         for(const [other,j] of keys.slice(2))if(tile===j){
           if(actor==='crate'&&other==='gateOccupied')shutOnCrate++
           const id=actor+'+'+other
           if(!table.has(id))table.set(id,kit[actor].some(a=>kit[other].some(b=>clashes(a,b))))
           seen.set(id,(seen.get(id)||0)+1)
           if(table.get(id))collisions.push(id)
         }
       }
       if(collisions.length)states.push([i+1,Y.encode(s),...collisions])
     }
   })
   return {faults,tested,shutOnCrate,shared:Object.fromEntries(seen),colliding:states.length,first:states[0]||null,overlaps:[...table.keys()].filter(k=>table.get(k)),pass:!states.length&&!faults.length}
 }
 function visual(all,records){
   let n=0,badViews=0,low=Infinity,observations=0
   const misses={},firsts={}
   for(const [idx,{rows,frames}] of all.entries())for(const id of frames){
     const list=features(rows,Y.decode(id,2))
     for(const view of [0,1]){
       const c=records[n++]
       if(!c||c.length!==list.length||!c.every(x=>Number.isInteger(x)&&x>=0)||c.reduce((a,b)=>a+b,0)>720*640)throw Error('Invalid measurement '+n)
       let bad=false
       c.forEach((p,j)=>{
         const [k,tile]=list[j]
         observations++;low=Math.min(low,p)
         if(p>=min)return
         bad=true
         misses[k]=(misses[k]||0)+1
         if(!firsts[k])firsts[k]={level:idx+1,id,view,tile,pixels:p,partners:list.filter(l=>l[1]===tile&&l[0]!==k).map(l=>l[0])}
       })
       if(bad)badViews++
     }
   }
   if(n!==records.length)throw Error('Unexpected view count')
   return {views:n,observations,low,badViews,misses,firsts,pass:!badViews}
 }
 return {palette,slots,names,min,cases,parse,design,features,fits,visual}
})
