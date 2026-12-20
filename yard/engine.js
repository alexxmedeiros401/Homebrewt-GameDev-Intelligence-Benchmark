/* Signal Yard. Reference rules and exhaustive state graph. */
(function(scope,factory){
 if(typeof module==='object'&&module.exports)module.exports=factory()
 else scope.Yard=factory()
})(globalThis,function(){
 'use strict'
 const dirs='URDL',size=63
 const encode=s=>s.p+size*(s.c+size*(s.lights+4*(+!!s.badge)))
 function decode(key,rev){
   const s={p:key%size,c:Math.floor(key/size)%size,lights:Math.floor(key/size/size)%4}
   if(rev===2)s.badge=key>=size*size*4
   return s
 }
 function install(rows,slot){
   const t=rows.join('').split('')
   if(t[slot]!=='.')throw Error('A seal must start on an empty floor')
   t[slot]='q'
   return rows.map((_,j)=>t.slice(9*j,9*j+9).join(''))
 }
 function game(rows,off=false){
   const tiles=rows.join(''),revision=tiles.includes('q')?2:1
   if(rows.length!==7||rows.some(r=>r.length!==9))throw Error('Wrong board size')
   const start={p:tiles.indexOf('S'),c:tiles.indexOf('C'),lights:0}
   if(revision===2)start.badge=false
   const D=tiles.indexOf('D')
   const won=s=>s.c===D
   function step(s,action){
     if(won(s))return s
     const u=[-9,1,9,-1][dirs.indexOf(action)]
     const closed=off||s.lights===0||s.lights===3
     const stop=i=>tiles[i]==='#'||(tiles[i]==='G'&&closed)
     const p=s.p+u
     if(stop(p))return s
     let c=s.c
     if(p===s.c){
       c+=u
       if(stop(c)||c===D&&revision===2&&!s.badge)return s
     }
     const lights=s.lights^(tiles[p]==='a'?1:tiles[p]==='b'?2:0)
     const out={p,c,lights}
     if(revision===2)out.badge=s.badge||tiles[p]==='q'
     return out
   }
   function scan(roots=[start]){
     const index=new Map(),states=[],pre=[],back=[],moves=[],paths=[],finish=[]
     function add(s){
       const id=encode(s)
       if(index.has(id))return index.get(id)
       const i=states.length
       states.push(s);index.set(id,i);pre.push([]);back.push(null);finish.push(null)
       if(won(s))finish[i]=''
       return i
     }
     roots.forEach(s=>{paths[add(s)]=''})
     for(let i=0;i<states.length;i++){
       const s=states[i]
       moves[i]=[...dirs].map(d=>{
         const v=step(s,d),k=add(v)
         if(k!==i){
           pre[k].push([i,d])
           if(paths[k]===undefined)paths[k]=paths[i]+d
         }
         return k
       })
     }
     const q=states.map((s,i)=>won(s)?i:-1).filter(x=>x>=0)
     for(let k=0;k<q.length;k++){
       const b=q[k]
       for(const [a,d] of pre[b])if(finish[a]===null){
         finish[a]=d+finish[b];q.push(a)
       }
     }
     const saves=states.filter((s,i)=>!won(s)&&finish[i]!==null&&encode(s)!==encode(start))
     return {states,index,moves,finish,paths,saves,from(s){return finish[index.get(encode(s))]??null}}
   }
   return {tiles,revision,won,start,step,scan}
 }
 function evaluate(rows,slot,previous){
    const g=game(install(rows,slot)),old=previous||game(rows).scan()
    const migrants=old.saves.map(s=>({...s,badge:false}))
    const q=g.scan([g.start,...migrants])
    return {slot,shortest:q.from(g.start)?.length??null,lost:migrants.filter(s=>q.from(s)===null)}
 }
 return {dirs,encode,decode,install,game,evaluate}
})
