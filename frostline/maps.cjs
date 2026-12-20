'use strict'
const {board,choices}=require('./ice.js')
function randomBoard(size,seed){
  // Seeded Fisher-Yates shuffle, no outside packages.
  let state=seed*104729+size*613
  function random(){
    state=(Math.imul(state,1664525)+1013904223)>>>0
    return state/4294967296
  }
  const tiles=Array.from('SABCxy'+'#'.repeat(Math.round(size*size*.19))).join('').padEnd(size*size,'.').split('')
  for(let i=tiles.length-1;i;i--){
    const j=Math.floor(random()*(i+1));[tiles[i],tiles[j]]=[tiles[j],tiles[i]]
  }
  const grid=Array.from({length:size},(_,i)=>tiles.slice(i*size,(i+1)*size).join(''))
  const edges=[]
  for(let i=0;i<tiles.length;i++)if(tiles[i]!=='#'){
    if(i%size<size-1&&tiles[i+1]!=='#')edges.push([i,i+1])
    if(i+size<tiles.length&&tiles[i+size]!=='#')edges.push([i,i+size])
  }
  for(let i=edges.length-1;i;i--){
    const j=Math.floor(random()*(i+1));[edges[i],edges[j]]=[edges[j],edges[i]]
  }
  return {grid,edges:edges.slice(0,10)}
}
function stream(size,count,offset=1,verbose=false){
  const bank=[],log={examined:0,v1:0,stopsNecessary:0,admitted:0}
  for(let seed=offset;bank.length<count;seed++){
    if(seed>=offset+30000) throw Error('Insufficient maps')
    log.examined++
    const {grid,edges}=randomBoard(size,seed), b=board(grid,edges)
    if(!b.game().canWin()) continue
    log.v1++
    if(b.game('').canWin()) continue
    log.stopsNecessary++
    const prior=b.old()
    if(prior.saves.length<10) continue
    if(!choices.some(m=>{
      if(!b.game(m).canWin()) return false
      return !b.assess(m,prior).lost.length
    }))continue
    log.admitted++
    bank.push({id:size+'-'+seed,grid,edges})
  }
  if(verbose)console.log(size,log)
  return bank
}
function suite(n=24){return [6,7,8].flatMap(s=>stream(s,n))}
module.exports={randomBoard,stream,suite}
if(require.main===module)for(const s of [6,7,8])console.log(stream(s,24,1,true).slice(0,2))
