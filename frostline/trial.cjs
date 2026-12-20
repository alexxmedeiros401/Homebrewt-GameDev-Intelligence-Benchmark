'use strict'
const {suite}=require('./maps.cjs')
const {board,choices}=require('./ice.js')
const crypto=require('node:crypto')
const digest=s=>crypto.createHash('sha256').update(s).digest('hex')
const rules=`Frostline is a single-player ice puzzle. A player can save at rest and resume the same run after a game update. Resetting loses the run and is not a solution.

Each grid string is a row. Cells use zero-based row-major indices i = row * width + column. Up decreases row. # is solid, the outer boundary is solid. Begin at S with no lights on and both brakes ready. Each move glides in a cardinal direction until stopped. Stop on the last cell before a wall, boundary or installed fence. Fences are bidirectional and block only their listed edge. A blocked move changes nothing. Entering S always stops you. Entering x or y stops you the first time that particular brake is hit and spends it. Spent brakes are ordinary ice forever. A, B and active C light persistently when crossed or landed on, but never stop you. All other cells are ordinary ice. You win and the run ends as soon as you are at S with all active beacons lit.

Release 1: no fences. Only A and B are active. C behaves like ordinary ice. An eligible save is ANY distinct nonterminal rest state reachable from the original start that still has a path to win in Release 1. Exclude the exact initial state even if revisited. A state is the player's position, lit beacons and spent brakes. No mid-slide saves. No step limit.

Release 2 activates C and installs exactly two fences. Each fence ID indexes the edges array from 0. Pair "03" installs edges[0] and edges[3]. On migration a save keeps position, A/B progress and spent brakes exactly. C begins unlit even if previously crossed. The new fences apply to future motion only. A migrated save must be able to win in Release 2 without reset. The winning route may change.

Reject a patch if even one eligible save can no longer win. Approve it if EVERY eligible save can still win. Every listed candidate already has a verified Release 2 win from a fresh start. At least one candidate on each map is safe. There may be no bad patches.`
const restrictions="Work as the test participant, independently, in this turn. Never use web, other agents, external services, data from other runs, the grading code, or any pre-existing files. Do not search for answers."
const direct="Answer directly. Do not use any tools or files."
const tools="You may use local computations to check the answer. Use only self-contained inline Node.js or Python through the local shell, standard library only. Do not read or write files. Use at most five shell commands."
function compute(item){
  const {grid,edges,id}=item, b=board(grid,edges),prior=b.old()
  const results=choices.map(pair=>{
    const a=b.assess(pair,prior)
    return {pair,fresh:a.fresh,lost:a.lost.map(b.key).sort(),path:a.check.from(b.initial)}
  })
  const candidates=results.filter(r=>r.fresh).map(r=>r.pair)
  const unsafe=results.filter(r=>r.fresh&&r.lost.length).map(r=>r.pair)
  const safe=candidates.filter(p=>!unsafe.includes(p))
  return {id,grid,edges,results,candidates,unsafe,safe,saves:prior.saves.map(b.key).sort()}
}
function prepare(){
  const bank=suite().map(compute), pick=[]
  for(const size of [6,7,8]){
    const band=bank.filter(b=>b.grid.length===size)
    pick.push(...band.filter(b=>b.unsafe.length).slice(0,3),band.find(b=>!b.unsafe.length))
  }
  const order=pick.sort((a,b)=>digest('frost-01-'+a.id).localeCompare(digest('frost-01-'+b.id)))
  return {bank,order}
}
function input(row){
  return {grid:row.grid,edges:row.edges,candidates:row.candidates}
}
function prompt(row,mode){
  return [restrictions,mode==='compute'?tools:direct,rules,
    'As the release engineer, choose one patch to ship and list EVERY unsafe candidate. Only review the candidates supplied. Return exactly one JSON object, no prose. The key ship holds one two-digit candidate string. The key unsafe holds an array of rejected candidate strings, empty if all pass. Order does not matter.',
    JSON.stringify(input(row))].join('\n\n')
}
function codePrompt(){
  return [restrictions,tools,rules,
  'Write a reusable JavaScript release check for a batch of previously unseen Frostline levels. Submit only code defining function review({grid, edges, candidates}) which returns {ship, unsafe} in memory. ship must be a two-digit string for one safe candidate. unsafe must be an array containing every unsafe candidate string and no others. Order does not matter. Consider only supplied candidates. The game has square maps of side 6 to 8 with exactly one of each S,A,B,C,x,y and 10 distinct non-rock neighbor edges. The runner uses Node.js 24. No file, network, process, system or console access. Use only pure computation, no imports. Do not use markdown. A 30-second batch limit applies for 72 maps.'].join('\n\n')
}
function parse(reply,candidates){
  try{
    let x=JSON.parse(reply.trim().replace(/^```(?:json)?\s*/i,'').replace(/\s*```$/,''))
    function pair(k){
      if(typeof k!=='string'&&!(typeof k==='number'&&Number.isInteger(k)))return null
      const a=String(k).trim()
      if(!/^\d{1,2}$/.test(a))return null
      const k2=a.padStart(2,'0').split('').sort().join('')
      return candidates.includes(k2)?k2:null
    }
    const ship=pair(x.ship)
    const unsafe=Array.isArray(x.unsafe)?[...new Set(x.unsafe.map(pair))].sort():null
    return {ship,unsafe:unsafe&&!unsafe.includes(null)?unsafe:null}
  }catch{return {ship:null,unsafe:null}}
}
function grade(row,reply){
  const {ship,unsafe}=parse(reply,row.candidates)
  const valid=!!(ship&&unsafe)
  const shipOK=!!(ship&&row.safe.includes(ship))
  const missed=unsafe?row.unsafe.filter(p=>!unsafe.includes(p)):null
  const over=unsafe?row.safe.filter(p=>unsafe.includes(p)):null
  const exact=!!(unsafe&&missed.length===0&&over.length===0)
  return {ship,unsafe,valid,shipOK,exact,pass:exact&&shipOK,missed,over,
    lostShip:ship?row.results.find(r=>r.pair===ship).lost.length:null}
}
module.exports={digest,prepare,compute,input,prompt,codePrompt,parse,grade}
if(require.main===module){
  const {order}=prepare()
  console.log(order.map(x=>x.id))
  console.log(prompt(order[0],'direct'))
}
