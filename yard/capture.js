'use strict'
// Run only in the offline browser after reviewing the source.
// This script never participates in the default grader or CI.
function capture(player,levelIndex,revision){
 const P=TestPlan,Y=Yard, level=LEVELS[levelIndex]
 const {slots}=level
 const original=Object.freeze([...level.rows])
 const trial={level:levelIndex+1,revision}
 let slot=null,chosen=null
 if(revision===2){
   try{const n=player.choose(original,Object.freeze([...slots]));chosen=Number.isInteger(n)?n:null}catch{}
   if(slots.includes(chosen))slot=chosen
   else{
     const old=Y.game(original).scan()
     slot=slots.find(x=>{
       const q=Y.evaluate(original,x,old)
       return q.shortest>=old.finish[0].length+4&&!q.lost.length
     })
   }
 }
 trial.chosen=chosen;trial.tested=slot
 const {rows,game,scan,migrants,frames}=P.task(level,slot)
 Object.freeze(rows)
 const safe=f=>{try{return P.validate(f(),revision)}catch{return -1}}
 trial.start=safe(()=>player.initial(rows))
 trial.migrations=migrants.map(({p,c,lights})=>safe(()=>player.migrate(rows,Object.freeze({p,c,lights}))))
 trial.actions=scan.states.map(s=>{
   const before=Object.freeze({...s})
   return [...Y.dirs].map(d=>safe(()=>player.move(rows,before,d)))
 })
 const canvas=document.createElement('canvas')
 canvas.width=576;canvas.height=448
 const ctx=canvas.getContext('2d',{willReadFrequently:true})
 trial.frames=frames.map(id=>{
   try{
     ctx.reset()
     player.draw(ctx,rows,Object.freeze(Y.decode(id,revision)))
     const t=P.measure(ctx.getImageData(0,0,576,448).data)
     const nonzero=[]
     for(const [j,a] of t.entries())for(const [i,n] of a.entries())if(n>0)nonzero.push(j*1000000+i*10000+n)
     return [id,nonzero]
   }catch{return [id,[]]}
 })
 return trial
}
