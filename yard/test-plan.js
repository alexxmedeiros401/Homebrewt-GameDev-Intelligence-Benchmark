(function(root,factory){
 if(typeof module==='object'&&module.exports)module.exports=factory(require('./engine.js'))
 else root.TestPlan=factory(root.Yard)
})(globalThis,function(Y){
 const palette=['70E7FF','FFA63C','E769FF','8777FF','D8FF67','FF465D','38F2A6','4C607C','FFF2A6']
 function targets(rows,s){
   const t=rows.join('')
   const expected=palette.map(()=>[])
   expected[0]=[s.p];expected[1]=[s.c];expected[2]=[t.indexOf('D')]
   expected[s.lights&1?4:3].push(t.indexOf('a'))
   expected[s.lights&2?4:3].push(t.indexOf('b'))
   expected[s.lights===1||s.lights===2?6:5].push(t.indexOf('G'))
   for(let i=0;i<63;i++)if(t[i]==='#')expected[7].push(i)
   if(t.includes('q')&&!s.badge)expected[8].push(t.indexOf('q'))
   return expected
 }
 function flags(rows,s,matrix){
   const wanted=targets(rows,s),miss=[]
   for(let r=0;r<palette.length;r++)for(let i=0;i<63;i++){
     const present=wanted[r].includes(i),count=matrix[r][i]
     if(present?count<48:count>4)miss.push([palette[r],i,+present,count])
   }
   return miss
 }
 function measure(bytes){
   const table=new Map(palette.map((p,i)=>[parseInt(p,16),i]))
   const counts=palette.map(()=>Array(63).fill(0))
   for(let i=0;i<bytes.length;i+=4){
     if(bytes[i+3]!==255)continue
     const code=table.get(bytes[i]*65536+bytes[i+1]*256+bytes[i+2])
     if(code===undefined)continue
     const x=(i>>2)%576,y=Math.floor(i/2304)
     counts[code][(y>>6)*9+(x>>6)]++
   }
   return counts
 }
 function task(level,slot){
   const old=Y.game(level.rows),q=old.scan()
   const rows=slot===null?level.rows:Y.install(level.rows,slot)
   const game=Y.game(rows),rev=game.revision
   const migrants=rev===1?[]:q.saves.map(s=>({...s,badge:false}))
   const scan=rev===1?q:game.scan([game.start,...migrants])
   const frames=new Set()
   const add=s=>frames.add(Y.encode(s))
   let state=game.start
   add(state)
   for(const d of scan.from(state)||''){state=game.step(state,d);add(state)}
   // Cover reachable combinations of actors occupying features, light
   // values and badge status. Include the first state of each kind.
   const seen=new Set()
   for(const s of scan.states){
     const tile=i=>'abGDq'.includes(game.tiles[i])?game.tiles[i]:'.'
     const tag=[tile(s.p),tile(s.c),s.lights,!!s.badge].join('|')
     if(!seen.has(tag)){add(s);seen.add(tag)}
   }
   return {rows,game,old:q,scan,migrants,frames:[...frames]}
 }
 function validate(code,rev){
   if(!code||typeof code!=='object'||Array.isArray(code))return -1
   if(Object.keys(code).sort().join()!==(rev===1?'c,lights,p':'badge,c,lights,p'))return -1
   const {p,c,lights,badge}=code
   if(![p,c,lights].every(Number.isInteger)||p<0||p>62||c<0||c>62||lights<0||lights>3||rev===2&&typeof badge!=='boolean')return -1
   return Y.encode(code)
 }
 return {palette,flags,measure,task,validate,targets}
})
