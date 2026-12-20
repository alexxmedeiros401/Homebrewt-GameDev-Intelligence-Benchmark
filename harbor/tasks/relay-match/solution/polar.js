/* Relay extension of the frozen Frostline engine. Reapply the brake firmware every time a lit tower is crossed. */
(function(host,make) {
  if (typeof module==='object' && module.exports) module.exports=make()
  else host.Polar=make()
})(globalThis,function(){
  'use strict'
  const dirs='URDL', choices=[]
  for(let a=0;a<9;a++) for(let b=a+1;b<=9;b++) choices.push(String(a)+b)
  const square=s=>s>>5, lit=s=>s&7, spent=s=>(s>>3)&3
  function board(grid,edges,program) {
    const W=grid[0].length, H=grid.length, cells=grid.join(''), slots='SABCxy'
    if(!W || grid.some(r=>r.length!==W) || /[^.SABCxy#]/.test(cells) ||
       [...slots].some(ch=>cells.split(ch).length!==2)) throw Error('Malformed map')
    const N=cells.length, initial=cells.indexOf('S')<<5
    if(!Array.isArray(edges)||edges.length!==10||edges.some(e=>{
      if(!Array.isArray(e)||e.length!==2)return true
      const [a,b]=e
      return !Number.isInteger(a)||!Number.isInteger(b)||a<0||a>=b||b>=N||cells[a]==='#'||cells[b]==='#'||
        (b-a!==W&&(b-a!==1||Math.floor(a/W)!==Math.floor(b/W)))
    }) || new Set(edges.map(e=>e.join(','))).size!==10) throw Error('Malformed edge list')
    const ray=Array.from(cells,(_,i)=>[-W,1,W,-1].map(step=>{
      const path=[]
      for(let j=i+step;j>=0&&j<N&&cells[j]!=='#';j+=step){
        if(Math.abs(step)===1&&Math.floor(j/W)!==Math.floor(i/W)) break
        path.push(j)
      }
      return path
    }))
    function key(s){return [Math.floor(square(s)/W),square(s)%W,lit(s),spent(s)].join(',')}
    function game(rails=null){
      if(rails!==null && rails!=='' && !choices.includes(rails)) throw Error('Invalid rails')
      const goal=rails===null?3:7
      const stop=new Uint8Array(N)
      stop[square(initial)]=1
      const blocked=new Set()
      for(const id of rails||''){
        const [a,b]=edges[Number(id)]
        blocked.add(a*N+b);blocked.add(b*N+a)
      }
      const light=Uint8Array.from(cells,c=>c==='A'?1:c==='B'?2:c==='C'&&goal===7?4:0)
      const wear=Uint8Array.from(cells,c=>c==='x'?8:c==='y'?16:0)
      const won=s=>square(s)===square(initial) && lit(s)===goal
      // One function drives gameplay, traces, and the primary grader.
      function slide(s,i,record){
        if(won(s)) return s
        let flags=s&31, p=square(s)
        for(const cell of ray[p][i]){
          if(blocked.has(p*N+cell)) break
          p=cell
          flags|=light[p]
          if(program && goal===7 && light[p]){
            const channel=light[p]===1?'red':light[p]===2?'blue':'gold'
            flags=(flags&7)|(program[channel][flags>>3]<<3)
          }
          const brake=wear[p] && !(flags&wear[p])
          if(brake) flags|=wear[p]
          if(record) record.push((p<<5)|flags)
          if(brake || stop[p]) break
        }
        return (p<<5)|flags
      }
      function move(s,d,trace){
        const i=dirs.indexOf(d)
        if(i<0||d.length!==1)throw Error('Unknown direction')
        return slide(s,i,trace)
      }
      function replay(s,path){
        for(const d of path) {
          const after=move(s,d)
          if(s===after) throw Error('Impossible trace '+d+' at '+key(s))
          s=after
        }
        return s
      }
      // Find every state reachable from any legitimate start, then mark
      // predecessors of a win. Cyclic paths need no arbitrary move limit.
      function solve(starts=[initial]){
        const states=[], back=new Map(), next=new Map(), prev=new Map()
        for(const s of starts) if(!back.has(s)){states.push(s);back.set(s,[])}
        for(let j=0;j<states.length;j++){
          const s=states[j]
          if(won(s)) continue
          for(let i=0;i<4;i++){
            const t=slide(s,i)
            if(t===s) continue
            if(!back.has(t)){
              states.push(t);back.set(t,[])
              prev.set(t,[s,dirs[i]])
            }
            back.get(t).push([s,dirs[i]])
          }
        }
        const live=states.filter(won)
        for(const t of live) next.set(t,null)
        for(let j=0;j<live.length;j++){
          const t=live[j]
          for(const [s,d] of back.get(t)) if(!next.has(s)){
            next.set(s,[t,d]);live.push(s)
          }
        }
        function path(s,edges,forward){
          const path=[]
          while(edges.get(s)){
            const [t,d]=edges.get(s);path.push(d);s=t
          }
          return (forward?path:path.reverse()).join('')
        }
        function from(s){return next.has(s)?path(s,next,true):null}
        function to(s){return back.has(s)?path(s,prev,false):null}
        return {states,can:s=>next.has(s),from,to}
      }
      function canWin(s=initial){
        const seen=new Uint8Array(N*32), stack=[s]
        seen[s]=1
        while(stack.length){
          const f=stack.pop()
          if(won(f))return true
          for(let i=0;i<4;i++){
            const t=slide(f,i)
            if(!seen[t]){seen[t]=1;stack.push(t)}
          }
        }
        return false
      }
      return {rails,goal,won,move,replay,solve,canWin}
    }
    function old(){
      const v1=game(), graph=v1.solve()
      const saves=graph.states.filter(t=>t!==initial&&!v1.won(t)&&graph.can(t))
      return {v1,graph,saves}
    }
    function assess(rails,prior){
      const g=game(rails), check=g.solve([initial,...prior.saves])
      return {fresh:check.can(initial), lost:prior.saves.filter(s=>!check.can(s)),check}
    }
    return {grid,edges,W,H,cells,initial,key,game,old,assess}
  }
  return {dirs,choices,square,lit,spent,board}
})
