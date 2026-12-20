'use strict'
const {build}=require('./cases.cjs')
function plan(){
 const cases=build()
 const order=[['kit2','ACE'],['flat','BDF'],['kit1','BDF'],['text','ACE'],['kit3','ACE'],['kit1','ACE'],['text','BDF'],['kit3','BDF'],['flat','ACE'],['kit2','BDF']]
 return order.map(([mode,id])=>{
  const visual=mode!=='text'
  const intro='Work as a test participant in this turn. Use only this message'+(visual?' and its three named PNGs':'')+'. Do not read other files or prior conversations, look up answers, use the internet, start agents, or write files. You may use up to twelve shell commands in total for inline Node or Python calculations.'+(visual?' Use view_image on each supplied PNG. Image views do not count as commands. You can also use in-memory pixel calculations on the named files.':'')+' No other tools.'
  const main=`You are helping three players in a turn-based freight game. For each position recover the CURRENT game state, decide if the player can still deliver without resetting, and provide one working route if possible. Positions can be dead ends. There is no timer or shortest-path requirement.

The board is seven rows of nine cells. Cell index = 9*row + column, both zero-based. U decreases row, D increases row, L decreases column, R increases column. In the seven row strings use # for walls (the outside perimeter is all walls) and . for ordinary floor. Include one pink delivery bay D, one gate G and two switches. Use lowercase o for each unlit (violet) switch and x for each lit (lime) switch. Ignore switch names or letters. If the pale yellow stamp is on the board, mark it q. If already collected, no q remains and the underlying ordinary tile is a dot. No two terrain features occupy the same cell. Report the turquoise worker index as p and the orange crate index as c separately. Keep the floor or feature under each actor in the strings. A switch, gate or stamp can be partly covered. No other floor decoration has meaning.

Every move attempts one step. If the worker steps into the crate they push it one cell in the same direction. If either destination is a wall or a closed gate, the entire move does nothing. Exactly one lit switch opens the gate (green). Otherwise it is shut (red). A gate can close around the crate. The crate stays there and the worker cannot enter a shut gate to push it. A switch toggles when the worker moves onto it, after the step. A crate never triggers switches or collects a stamp. Only worker entry collects q. A stamp may initially be underneath the worker and then must be left and reentered. Before collection, a push that would put the crate in D is blocked. The worker can enter D freely. Deliver by pushing the crate onto D after collection.

Return just one JSON object keyed by the case letters. Each value must have exactly map (seven strings of length nine), p and c (integers), win (true or false) and route (only U,R,D,L as one string of at most 300 letters for a win, or null if impossible). Do not include explanations.`
  const guide=mode==='flat'?'This is a top-down board, row zero at the top and column zero at the left. The continuous grid fills the image. Wall blocks are steel blue. The switch letters are decorative.':mode==='text'?'For each exact state below retain every map string and both actor indices.':'The entire board is shown. Raised blue-grey blocks are walls. View A has index 0 at the highest corner. Columns increase down-right along the long edge and rows down-left along the short edge. View B is rotated 180 degrees from A. Index 0 is at the lowest corner. Columns increase up-left and rows up-right. Always give indices and controls in board coordinates. The framing is the same size for every scene.'
  const lines=[...id].map(name=>{
    const c=cases.find(x=>x.label===name)
    if(!visual)return name+' '+JSON.stringify(c.expected)
    return name+(mode==='flat'?'':' (view '+(c.view?'B':'A')+')')+' is at yard-pics/'+mode+'/'+name+'.png'
  })
  return {mode,id,prompt:[intro,main,guide+(visual?' Files are relative to your working directory.':''),lines.join('\n')].join('\n\n')}
 })
}
module.exports={plan}
if(require.main===module)process.stdout.write(JSON.stringify(plan()))
